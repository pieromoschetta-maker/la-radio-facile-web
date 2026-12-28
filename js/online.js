/* Radio online: due o più simulatori nella stessa «stanza» si parlano con messaggi vocali registrati
   e chiamate DSC, tramite Supabase Realtime Broadcast. Niente viene salvato sul server. */
window.Online = (() => {
const SUPA_URL = window.SRC_SUPA_URL || "https://xmwkvrllbgstejyxvayy.supabase.co";   // es. "https://abcdefghijk.supabase.co" (Project Settings → API)
const SUPA_KEY = "sb_publishable_WMMAtFzVRK_qPKpQUH5bPQ_JBDqHK5h"; // chiave pubblica, fatta per stare nell'app
const MAX_SEC = 20, MAX_BYTES = 200000;

let sb = null, ch = null, me = null, peers = [], onState = () => {}, stream = null, rec = null, chunks = [], recT = 0, playing = null;

const ready = () => !!(SUPA_URL && window.supabase);

async function join(room, name, mmsi, stateCb) {
  if (!ready()) throw new Error("Radio online non ancora configurata.");
  onState = stateCb || onState;
  if (!sb) sb = window.supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: false }, realtime: { params: { eventsPerSecond: 10 } } });
  await leave();
  me = { name, mmsi, room };
  ch = sb.channel("radio-" + room, { config: { broadcast: { self: false, ack: true }, presence: { key: mmsi } } });
  ch.on("broadcast", { event: "msg" }, ({ payload }) => { if (payload && payload.from !== mmsi) Radio.netIn(payload); });
  ch.on("presence", { event: "sync" }, () => {
    const st = ch.presenceState();
    peers = Object.values(st).map(a => a[0]).filter(p => p && p.mmsi !== mmsi).map(p => [p.name, p.mmsi]);
    onState({ status: "on", peers });
  });
  return new Promise((ok, ko) => {
    let done = false;
    const fail = msg => { if (done) return; done = true; leave(); ko(new Error(msg)); };
    const tmo = setTimeout(() => fail(window.top !== window
      ? "Il server non risponde. In questa anteprima i collegamenti esterni e il microfono sono bloccati: usa l'app sul telefono (APK) o la versione web sul suo indirizzo."
      : "Il server non risponde. Controlla la connessione a internet e riprova."), 10000);
    ch.subscribe(async status => {
      if (done) return;
      if (status === "SUBSCRIBED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") clearTimeout(tmo);
      if (status === "SUBSCRIBED") done = true;
      if (status === "SUBSCRIBED") { await ch.track({ name, mmsi, at: Date.now() }); onState({ status: "on", peers }); Radio.setNet(api); ok(); }
      else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") fail("Connessione non riuscita. Controlla internet e riprova.");
      else if (status === "CLOSED") onState({ status: "off", peers: [] });
    });
  });
}
async function leave() {
  Radio.setNet(null); stopRec(true);
  if (ch) { try { await ch.untrack(); await sb.removeChannel(ch); } catch (e) {} }
  ch = null; peers = []; me = null; onState({ status: "off", peers: [] });
}
const send = payload => ch && ch.send({ type: "broadcast", event: "msg", payload: Object.assign({ from: me.mmsi, name: me.name, t: Date.now() }, payload) });

/* ---- registrazione dal PTT ---- */
const mime = () => ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
/* il microfono si apre solo mentre si tiene premuto il PTT e si chiude subito dopo:
   su Android un microfono lasciato aperto mette il telefono in «modalità chiamata» (audio basso, registrazioni vuote) */
let want = false, pendingStop = null;
const closeMic = st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) {} };
async function startRec() {
  stopPlay(); want = true; pendingStop = null;
  let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
  catch (e) { want = false; Radio.toast("Microfono non disponibile: consenti l'accesso al microfono (" + e.name + ")."); return false; }
  if (!want) { closeMic(st); if (pendingStop) Radio.toast("Tieni premuto il microfono mentre parli"); return false; }   // già rilasciato
  stream = st; chunks = []; const m = mime();
  try { rec = new MediaRecorder(st, m ? { mimeType: m, audioBitsPerSecond: 32000 } : {}); }
  catch (e) { closeMic(st); stream = null; Radio.toast("Registrazione non supportata su questo dispositivo."); return false; }
  const mine = chunks;
  rec.ondataavailable = e => e.data && e.data.size && mine.push(e.data);
  rec._st = st; rec._chunks = mine;
  rec.start(250); recT = Date.now();
  rec._cut = setTimeout(() => Radio.pttRelease(), MAX_SEC * 1000);
  return true;
}
function stopRec(discard, channel) {
  want = false;
  if (!rec) { pendingStop = channel; return; }
  const r = rec; rec = null; stream = null; clearTimeout(r._cut);
  if (discard) { try { r.stop(); } catch (e) {} closeMic(r._st); return; }
  r.onstop = async () => {
    closeMic(r._st); const chunks = r._chunks;
    const dur = (Date.now() - recT) / 1000;
    if (dur < 0.4) { Radio.toast("Tieni premuto il microfono mentre parli"); return; }
    const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" });
    if (!blob.size) { Radio.toast("Nessun audio registrato: controlla il permesso del microfono"); return; }
    if (blob.size > MAX_BYTES) { Radio.toast("Messaggio troppo lungo: parla per meno di " + MAX_SEC + " secondi."); return; }
    const b64 = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
    const res = await send({ type: "voice", ch: channel, mime: blob.type, audio: b64, dur: Math.round(dur * 10) / 10 });
    Radio.toast(res === "ok" ? `Voce inviata · ${dur.toFixed(1)} s · CH ${String(channel).padStart(2, "0")}` : "Voce NON inviata (" + res + "): riprova");
  };
  try { r.requestData && r.requestData(); } catch (e) {}
  setTimeout(() => { try { r.stop(); } catch (e) {} }, 120);   // l'ultimo pezzo di voce non viene tagliato
}
/* riproduzione: prima con WebAudio (non bloccata dall'autoplay), poi con <audio> */
let srcNode = null;
async function play(p, vol, done) {
  stopPlay();
  let finished = false; const end = () => { if (finished) return; finished = true; srcNode = null; playing = null; done && done(); };
  const bin = Uint8Array.from(atob(p.audio), c => c.charCodeAt(0));
  const ctx = Radio.audioCtx && Radio.audioCtx();
  if (ctx) {
    try {
      const buf = await ctx.decodeAudioData(bin.buffer.slice(0));
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf; g.gain.value = Math.max(0.05, Math.min(1.5, vol * 1.5));
      src.connect(g); g.connect(ctx.destination); src.onended = end; src.start(); srcNode = src; playing = src; return;
    } catch (e) { /* formato non decodificabile qui: provo con <audio> */ }
  }
  const a = new Audio(URL.createObjectURL(new Blob([bin], { type: p.mime || "audio/webm" })));
  a.volume = Math.max(0.05, Math.min(1, vol));
  a.onended = end;
  a.onerror = () => { Radio.toast("Voce ricevuta ma questo dispositivo non riesce a riprodurla (" + (p.mime || "?") + ")"); end(); };
  playing = a;
  a.play().catch(err => { Radio.toast("Voce ricevuta: tocca un tasto della radio e riprova (" + err.name + ")"); end(); });
}
function stopPlay() {
  if (srcNode) { try { srcNode.stop(); } catch (e) {} srcNode = null; }
  if (playing && playing.pause) { try { playing.pause(); } catch (e) {} }
  playing = null;
}

const api = {
  me: () => me, peers: () => peers, startRec, stopRec, play, stopPlay, isPlaying: () => !!playing,
  dsc: obj => send(Object.assign({ type: "dsc" }, obj))
};
return { ready, join, leave, api };
})();
