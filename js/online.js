/* Radio online: due o più simulatori nella stessa «stanza» si parlano con messaggi vocali registrati
   e chiamate DSC, tramite Supabase Realtime Broadcast. Niente viene salvato sul server. */
window.Online = (() => {
const SUPA_URL = window.SRC_SUPA_URL || "https://xmwkvrllbgstejyxvayy.supabase.co";   // es. "https://abcdefghijk.supabase.co" (Project Settings → API)
const SUPA_KEY = "sb_publishable_WMMAtFzVRK_qPKpQUH5bPQ_JBDqHK5h"; // chiave pubblica, fatta per stare nell'app
const MAX_SEC = 20, MAX_BYTES = 200000;

let sb = null, ch = null, me = null, peers = [], onState = () => {}, stream = null, rec = null, chunks = [], recT = 0, playing = null;

/* chi usa il collegamento: la radio dell'allievo (predefinito) o la console dell'istruttore */
const RADIO_HOOKS = { netIn: m => Radio.netIn(m), setNet: n => Radio.setNet(n), toast: t => Radio.toast(t), release: () => Radio.pttRelease(), held: () => Radio.pttHeld(), pos: () => Radio.myPos ? Radio.myPos().join(" ") : "", pw: () => Radio.power ? Radio.power() : 25, lcd: t => Radio.lcdMsg(t), audioCtx: () => Radio.audioCtx && Radio.audioCtx() };
const TT = (it, en) => window.T ? window.T(it, en) : en;
let H = RADIO_HOOKS;
const ready = () => !!(SUPA_URL && window.supabase);

/* Collegamento alla stanza. Se la connessione cade, avvisa e riprova da solo (1, 2, 4, 8, 15 s…);
   dopo circa 2 minuti senza successo si arrende e chiede di rientrare. */
let rejoinT = null, tries = 0, leaving = false, myId = "", joinedAt = 0;
const GIVE_UP = 12;
const same = (a, b) => String(a || "").trim().toUpperCase() === String(b || "").trim().toUpperCase();
function allMetas() { const st = ch ? ch.presenceState() : {}; return Object.values(st).flat().filter(Boolean); }
/* chi è entrato prima resta; chi arriva dopo con lo stesso MMSI o lo stesso nome viene fermato */
function conflict() {
  if (!me) return "";
  const older = allMetas().filter(p => p.id !== myId && (p.at < me.at || (p.at === me.at && p.id < myId)));
  if (older.some(p => p.mmsi === me.mmsi)) return TT(`Nella stanza c'è già una radio con l'MMSI ${me.mmsi}. Usa un altro MMSI.`, `There is already a radio with MMSI ${me.mmsi} in this room. Use another MMSI.`);
  if (older.some(p => same(p.name, me.name))) return TT(`Nella stanza c'è già una barca di nome ${me.name}. Scegli un altro nome.`, `There is already a boat called ${me.name} in this room. Choose another name.`);
  return "";
}
function makeChannel(onSub) {
  const c = sb.channel("radio-" + me.room, { config: { broadcast: { self: false, ack: true }, presence: { key: me.mmsi + "-" + myId } } });
  c.on("broadcast", { event: "msg" }, ({ payload }) => { if (c === ch && payload && payload.from !== me.mmsi) H.netIn(payload); });
  c.on("presence", { event: "sync" }, () => {
    if (c !== ch || !me) return;
    const bad = conflict();
    if (bad && joinedAt) { const cb = onState; leave().then(() => cb({ status: "err", msg: bad })); return; }
    const seen = new Set();
    const others = allMetas().filter(p => p.id !== myId);
    peers = others.filter(p => !seen.has(p.mmsi) && seen.add(p.mmsi)).map(p => [p.name, p.mmsi, p.role || "boat"]);
    /* una console può presentare più stazioni costiere (Guardia Costiera e Marina) */
    others.forEach(p => (Array.isArray(p.stations) ? p.stations : []).forEach(x => { if (x && x[1] && !seen.has(x[1]) && seen.add(x[1])) peers.push([String(x[0]), String(x[1]), x[2] || "marina"]); }));
    onState({ status: rejoinT ? "reconnecting" : "on", peers });
    if (c._synced) c._synced();
  });
  c.subscribe(st => { if (c === ch) onSub(st); });
  return c;
}
async function join(room, name, mmsi, stateCb, hooks, role, extra) {
  if (!ready()) throw new Error("The online radio is not set up yet.");
  if (!sb) sb = window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 10 } } });
  await leave();
  onState = stateCb || onState;
  leaving = false; tries = 0; joinedAt = 0;
  H = Object.assign({}, RADIO_HOOKS, hooks || {});
  myId = Math.random().toString(36).slice(2, 10);
  me = { name, mmsi, room, role: role || "boat", at: Date.now(), extra: extra || {} };
  return new Promise((ok, ko) => {
    let done = false;
    const fail = msg => { if (done) return; done = true; leave(); ko(new Error(msg)); };
    const tmo = setTimeout(() => fail(window.top !== window
      ? "The server does not answer. In this preview external connections and the microphone are blocked: use the phone app or the web version at its own address."
      : TT("Il server non risponde. Controlla la connessione a internet e riprova.", "The server does not answer. Check your internet connection and try again.")), 10000);
    ch = makeChannel(async status => {
      if (status === "SUBSCRIBED" && !done) {
        clearTimeout(tmo);
        /* entro nella presenza, aspetto di vedere chi c'è già, poi controllo nome e MMSI */
        await new Promise(r => { ch._synced = r; ch.track(Object.assign({}, me.extra, { name, mmsi, role: me.role, at: me.at, id: myId })); setTimeout(r, 2000); });
        ch._synced = null;
        const bad = conflict(); if (bad) return fail(bad);
        done = true; joinedAt = Date.now();
        onState({ status: "on", peers }); H.setNet(api); ok();
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        if (!done) { clearTimeout(tmo); fail(TT("Connessione non riuscita. Controlla internet e riprova.", "Connection failed. Check your internet connection and try again.")); }
        else lost();
      } else if (status === "CLOSED" && done && !leaving) lost();
    });
  });
}
/* connessione persa: avviso e nuovo tentativo */
function lost() {
  if (leaving || !me || rejoinT) return;
  H.toast(TT("Connessione persa: mi ricollego…", "Connection lost: reconnecting…")); H.lcd && H.lcd("LINK LOST · RECONNECTING…");
  onState({ status: "reconnecting", peers });
  retry();
}
function retry() {
  if (leaving || !me) return;
  if (tries >= GIVE_UP) { const cb = onState; rejoinT = null; leave().then(() => cb({ status: "err", msg: TT("Connessione persa. Rientra nella stanza quando internet torna.", "Connection lost. Join the room again when the internet is back.") })); return; }
  const wait = [1, 2, 4, 8, 15][Math.min(tries, 4)] * 1000; tries++;
  rejoinT = setTimeout(() => {
    if (leaving || !me) return;
    const old = ch; ch = null; try { old && sb.removeChannel(old); } catch (e) {}
    const c = makeChannel(async status => {
      if (status === "SUBSCRIBED") {
        await c.track(Object.assign({}, me.extra, { name: me.name, mmsi: me.mmsi, role: me.role, at: me.at, id: myId }));
        rejoinT = null; tries = 0;
        H.toast(TT("Ricollegato alla stanza", "Reconnected to the room")); H.lcd && H.lcd("LINK OK · ROOM " + me.room);
        onState({ status: "on", peers });
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") { if (c === ch) { rejoinT = null; retry(); } }
    });
    ch = c;
  }, wait);
}
/* il telefono dice subito quando la rete cade o torna */
addEventListener("offline", () => { if (me && ch && !leaving) lost(); });
addEventListener("online", () => { if (me && rejoinT && !leaving) { clearTimeout(rejoinT); rejoinT = null; tries = 0; retry(); } });
async function leave() {
  leaving = true; clearTimeout(rejoinT); rejoinT = null;
  H.setNet(null); stopRec(true); H = RADIO_HOOKS;
  const c = ch; ch = null;
  if (c) { try { await c.untrack(); await sb.removeChannel(c); } catch (e) {} }
  peers = []; me = null; joinedAt = 0; onState({ status: "off", peers: [] });
}
/* ogni messaggio porta posizione e potenza di chi trasmette: chi riceve calcola la forza del segnale */
const send = payload => ch && ch.send({ type: "broadcast", event: "msg", payload: Object.assign({ from: me.mmsi, name: me.name, t: Date.now(), pos: H.pos ? H.pos() : "", pw: H.pw ? H.pw() : 25 }, payload) });

/* ---- registrazione dal PTT ---- */
/* 6. formato della voce: prima AAC in MP4, che iPhone e Android riproducono entrambi;
   se il telefono non lo sa registrare, WebM/Opus (Android) o MP4 generico (iPhone) */
const mime = () => ["audio/webm;codecs=opus", "audio/mp4;codecs=mp4a.40.2", "audio/mp4;codecs=aac", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
/* il microfono si apre solo mentre si tiene premuto il PTT e si chiude subito dopo:
   su Android un microfono lasciato aperto mette il telefono in «modalità chiamata» (audio basso, registrazioni vuote) */
let want = false, pendingStop = null;
const closeMic = st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} };
async function startRec(opt) {
  opt = opt || {}; if (!opt.keepPlaying) stopPlay(); want = true; pendingStop = null;
  let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!opt.echo, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
  catch (e) { want = false; H.toast("Microphone not available: allow access to the microphone (" + e.name + ")."); return false; }
  /* il PTT è stato rilasciato mentre il microfono si apriva (o il rilascio si è perso): non si registra */
  if (!want || (H.held && !H.held())) { want = false; closeMic(st); H.toast(TT("Messaggio troppo breve: tieni premuto il PTT mentre parli", "Message too short: hold the PTT while you talk")); if (H.held && !H.held()) H.release(); return false; }
  stream = st; chunks = []; const m = mime();
  try { rec = new MediaRecorder(st, m ? { mimeType: m, audioBitsPerSecond: 32000 } : {}); }
  catch (e) { closeMic(st); stream = null; H.toast("Recording is not supported on this device."); return false; }
  const mine = chunks;
  rec.ondataavailable = e => e.data && e.data.size && mine.push(e.data);
  rec._st = st; rec._chunks = mine;
  rec._raw = rawTap(st);
  rec.start(250); recT = Date.now();
  rec._cut = setTimeout(() => H.release(), MAX_SEC * 1000);
  return true;
}
function stopRec(discard, channel, extra) {
  want = false;
  if (!rec) { pendingStop = channel; return; }
  const r = rec; rec = null; stream = null; clearTimeout(r._cut);
  if (discard) { try { r.stop(); } catch (e) {} r._raw && r._raw.stop(); closeMic(r._st); return; }
  r.onstop = async () => {
    const raw = r._raw && r._raw.stop(); closeMic(r._st); const chunks = r._chunks;
    const dur = (Date.now() - recT) / 1000;
    if (dur < 0.4) { H.toast(TT("Messaggio troppo breve: tieni premuto il PTT mentre parli", "Message too short: hold the PTT while you talk")); return; }
    const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
    if (!blob.size) { H.toast("No audio recorded: check the microphone permission"); return; }
    if (blob.size > MAX_BYTES) { H.toast("Message too long: talk for less than " + MAX_SEC + " seconds."); return; }
    const b64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
    /* la voce parte anche in PCM μ-law 7 kHz: ogni telefono e computer la riproduce, qualunque formato abbia registrato chi parla */
    const pcm = (raw && raw.n > PCM_RATE * 0.3 && rawPcm(raw)) || await toPcm(blob);   // prima il suono preso direttamente dal microfono, poi la registrazione decodificata
    const v = { ch: channel, dur: Math.round(dur * 10) / 10 };
    /* microfono muto (dispositivo sbagliato, microfono spento o bloccato): lo dico subito a chi trasmette */
    if (raw && raw.n && raw.peak < 0.01) { v.silent = true; H.toast(TT("⚠ Il microfono non ha registrato la voce: controlla che sia acceso e che sia quello giusto (impostazioni del browser o del computer).", "⚠ The microphone recorded no voice: check it is on and is the right one (browser or computer settings).")); }
    if (pcm) { v.pcm = pcm; v.rate = PCM_RATE; }
    if (!pcm || pcm.length + b64.length < 190000) { v.mime = blob.type; v.audio = b64; }   // formato originale per le app vecchie, se c'è posto
    else { v.mime = blob.type; v.audio = ""; }   // le app vecchie mostrano «non riproducibile» invece di bloccarsi
    const res = await send(Object.assign({ type: "voice" }, v, extra || {}));
    if (H.sent) H.sent(Object.assign({ ok: res === "ok" }, v, extra || {}));
    H.toast(res === "ok" ? `Voice sent · ${dur.toFixed(1)} s · CH ${String(channel).padStart(2, "0")}` : "Voice NOT sent (" + res + "): try again");
  };
  try { r.requestData && r.requestData(); } catch (e) {}
  setTimeout(() => { try { r.stop(); } catch (e) {} }, 120);   // l'ultimo pezzo di voce non viene tagliato
}
/* ---- PCM μ-law 7 kHz: codificato e decodificato qui, senza dipendere dai codec del telefono ---- */
const PCM_RATE = 7000;   // 7 kHz: tutta la banda della voce VHF (fino a 3,5 kHz), e 20 s stanno sotto il limite di Supabase (circa 250 KB)
let tmpCtx = null;
const ulawEnc = x => { let s = Math.round(Math.max(-1, Math.min(1, x)) * 32635); const sign = s < 0 ? 0x80 : 0; if (sign) s = -s; s += 132; let e = 7; for (let m = 0x4000; (s & m) === 0 && e > 0; m >>= 1) e--; return ~(sign | (e << 4) | ((s >> (e + 3)) & 0x0f)) & 0xff; };
const ULAW = new Float32Array(256).map((_, i) => { const u = ~i & 0xff, e = (u >> 4) & 7; const t = ((((u & 0x0f) << 3) + 132) << e) - 132; return (u & 0x80 ? -t : t) / 32768; });
/* presa diretta dal microfono mentre si tiene premuto il PTT: non dipende dal formato che il telefono o il computer sa registrare */
function rawTap(st) {
  try {
    const ctx = (H.audioCtx && H.audioCtx()) || tmpCtx || (tmpCtx = new (window.AudioContext || window.webkitAudioContext)());
    if (ctx.state === "suspended") ctx.resume();
    const src = ctx.createMediaStreamSource(st), proc = ctx.createScriptProcessor(4096, 1, 1), mute = ctx.createGain(); mute.gain.value = 0;
    const parts = []; let n = 0, on = true;
    let peak = 0;
    proc.onaudioprocess = e => { if (!on) return; const d = e.inputBuffer.getChannelData(0); parts.push(new Float32Array(d)); n += d.length;
      let m = 0; for (let i = 0; i < d.length; i += 4) { const v = Math.abs(d[i]); if (v > m) m = v; } if (m > peak) peak = m; H.level && H.level(m); };
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    return { stop() { if (!on) return this.res; on = false; try { src.disconnect(); proc.disconnect(); mute.disconnect(); } catch (e) {} this.res = { parts, n, rate: ctx.sampleRate, peak }; return this.res; } };
  } catch (e) { return null; }
}
function rawPcm(raw) {
  const d = new Float32Array(raw.n); let o = 0; raw.parts.forEach(p => { d.set(p, o); o += p.length; });
  return encPcm(d, raw.rate);
}
function encPcm(d, rate) {
  const r = rate / PCM_RATE, n = Math.floor(d.length / r);
  if (n < PCM_RATE * 0.2) return null;
  let peak = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
  if (peak < 0.0005) return null;   // silenzio assoluto: microfono non arrivato, provo con la registrazione
  const g = peak > 0.02 ? Math.min(6, 0.9 / peak) : 1;   // volume uniforme tra telefoni e computer
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const a = Math.floor(i * r), b = Math.max(a + 1, Math.floor((i + 1) * r)); let t = 0; for (let j = a; j < b; j++) t += d[j]; out[i] = ulawEnc(t / (b - a) * g); }
  let bin = ""; for (let i = 0; i < n; i += 8192) bin += String.fromCharCode.apply(null, out.subarray(i, i + 8192));
  return btoa(bin);
}
async function toPcm(blob) {
  try {
    const ctx = (H.audioCtx && H.audioCtx()) || tmpCtx || (tmpCtx = new (window.AudioContext || window.webkitAudioContext)());
    const data = await blob.arrayBuffer();
    const buf = await new Promise((ok, ko) => { const pr = ctx.decodeAudioData(data, ok, ko); if (pr && pr.catch) pr.catch(ko); });
    return encPcm(buf.getChannelData(0), buf.sampleRate);
  } catch (e) { return null; }
}
/* dal PCM a un AudioBuffer alla frequenza del contesto (interpolazione lineare), oppure a un WAV per <audio> */
function pcmSamples(p) { const u = Uint8Array.from(atob(p.pcm), c => c.charCodeAt(0)), f = new Float32Array(u.length); for (let i = 0; i < u.length; i++) f[i] = ULAW[u[i]]; return f; }
function pcmBuffer(ctx, p) {
  const f = pcmSamples(p), r = ctx.sampleRate / (p.rate || PCM_RATE), n = Math.floor(f.length * r);
  const b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) { const x = i / r, a = Math.floor(x), t = x - a; d[i] = (f[a] || 0) * (1 - t) + (f[a + 1] || 0) * t; }
  return b;
}
function pcmWav(p) {
  const f = pcmSamples(p), rate = p.rate || PCM_RATE, ab = new ArrayBuffer(44 + f.length * 2), v = new DataView(ab);
  const w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + f.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, f.length * 2, true);
  for (let i = 0; i < f.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i])) * 32767, true);
  return new Uint8Array(ab);
}
/* riproduzione: prima con WebAudio (contesto riattivato e controllato), poi con <audio>;
   se il telefono blocca tutto, il messaggio resta in attesa e parte al primo tocco */
let srcNode = null, waiting = null;
function retryOnTap() {
  if (!waiting) return;
  const go = () => { document.removeEventListener("pointerdown", go, true); const w = waiting; waiting = null; if (w) play(w.p, w.vol, w.done, true, w.fx); };
  document.addEventListener("pointerdown", go, true);
}
async function play(p, vol, done, fromTap, fx) {
  fx = fx || {};
  stopPlay();
  let finished = false; const end = () => { if (finished) return; finished = true; if (curEnd === end) curEnd = null; srcNode = null; playing = null; done && done(); };
  curEnd = end;
  const ctx = H.audioCtx && H.audioCtx(); let why = "";
  const from = p.name || p.from || "?", kind = p.pcm ? "PCM" : (p.mime || "?").split(";")[0];
  if (!p.pcm && !p.audio) { end(); return; }
  let bin = null; const raw = () => bin || (bin = p.pcm ? pcmWav(p) : Uint8Array.from(atob(p.audio), c => c.charCodeAt(0)));
  if (ctx) {
    try {
      if (ctx.state !== "running") { await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]); }
      if (ctx.state === "running") {
        const buf = p.pcm ? pcmBuffer(ctx, p) : await ctx.decodeAudioData(raw().buffer.slice(0));
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf; g.gain.value = Math.max(0.1, Math.min(2, vol * 2));
        /* segnale debole: la voce va e viene, a pezzi */
        if (fx.weak) { const t0 = ctx.currentTime, base = g.gain.value; for (let t = 0.15; t < buf.duration; t += 0.18) if (Math.random() < 0.18 * (4 - fx.weak)) { g.gain.setValueAtTime(base * 0.05, t0 + t); g.gain.setValueAtTime(base, t0 + t + 0.08 + Math.random() * 0.12); } }
        src.connect(g); g.connect(ctx.destination); src.onended = end; src.start(); srcNode = src; playing = src; return;
      }
      else why = "AUDIO " + ctx.state.toUpperCase();
    } catch (e) { why = "DECODE " + (e.name || "ERROR"); /* provo con <audio> */ }
  }
  const url = URL.createObjectURL(new Blob([raw()], { type: p.pcm ? "audio/wav" : (p.mime || "audio/webm").split(";")[0] }));
  const a = new Audio(); a.src = url; a.volume = 1; a.preload = "auto";
  a.onended = () => { URL.revokeObjectURL(url); end(); };
  a.onerror = () => { const c = a.error ? a.error.code : "?"; H.lcd && H.lcd(`RX ERROR ${from}: CANNOT PLAY ${kind} (${why ? why + ", " : ""}MEDIA ${c})`); H.toast("Voice received but this device cannot play it (" + kind + ")"); end(); };
  playing = a;
  try { await a.play(); }
  catch (err) {
    playing = null;
    if (fromTap) { H.lcd && H.lcd(`RX ERROR ${from}: AUDIO BLOCKED (${err.name}${why ? ", " + why : ""})`); H.toast("Audio blocked by the device (" + err.name + ")"); end(); return; }
    if (err.name !== "NotAllowedError") { H.lcd && H.lcd(`RX ERROR ${from}: ${err.name} ${kind}${why ? " · " + why : ""}`); }
    waiting = { p, vol, done, fx }; H.toast("📢 Voice received: tap the screen to listen"); retryOnTap();
  }
}
let curEnd = null;
/* fermare una voce chiude sempre il suo turno: chi aspetta (coda della console, display della radio) non resta bloccato */
function stopPlay() {
  const e = curEnd; curEnd = null;
  if (srcNode) { try { srcNode.onended = null; srcNode.stop(); } catch (x) {} srcNode = null; }
  if (playing && playing.pause) { try { playing.onended = null; playing.pause(); } catch (x) {} }
  playing = null;
  if (e) e();
}

const api = {
  me: () => me, peers: () => peers, startRec, stopRec, play, stopPlay, isPlaying: () => !!playing,
  dsc: obj => send(Object.assign({ type: "dsc" }, obj)),
  ctl: obj => send(Object.assign({ type: "ctl" }, obj)),
  voice: obj => send(Object.assign({ type: "voice" }, obj)),
  /* i comandi di classe (silenzio, muto, reset…) valgono solo se arrivano dalla console della stazione costiera */
  isCoast: mmsi => /^00/.test(String(mmsi || "")) && allMetas().some(p => p.role === "cg" && (p.mmsi === mmsi || (Array.isArray(p.stations) && p.stations.some(x => x && x[1] === mmsi))))
};
return { ready, join, leave, api };
})();
