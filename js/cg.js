/* Console dell'istruttore / Guardia Costiera per la radio online.
   Entra nella stessa stanza degli allievi, vede tutte le barche e tutto il traffico,
   risponde ai DISTRESS, chiama le barche e parla sul canale scelto. */
window.CG = (() => {
const KEY = "src-cg-v1";
const CHS = [16, 6, 8, 67, 69, 72, 73, 77];
const pad = n => String(n).padStart(2, "0");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const now = () => new Date().toTimeString().slice(0, 5);
const $ = s => document.querySelector(s);

let root, cfg, st, actx = null, queue = [], busy = false;
const fresh = () => ({ sel: {}, on: false, peers: [], log: [], alerts: [], ch: 16, all: true, vol: 8, tx: false, seen: {} });

/* ---- audio ---- */
function ctx() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) { actx = null; }
  return actx;
}
function tones(seq, type = "square", vol = .09) {
  const c = ctx(); if (!c) return; let t = c.currentTime + .02;
  seq.forEach(([f, d, gap = 0]) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + d - .02); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .02); t += d + gap; });
}
const rep = (p, n) => Array.from({ length: n }, () => p).flat();
const SND = { alarm: () => tones(rep([[2100, .25], [1300, .25]], 6)), call: () => tones([[880, .12, .08], [880, .12]], "sine", .1), ack: () => tones([[660, .1, .04], [880, .1, .04], [1100, .18]], "sine", .1), all: () => tones(rep([[1300, .2], [900, .2]], 3)) };

/* ---- traffico in arrivo ---- */
const nameOf = mmsi => (st.peers.find(p => p[1] === mmsi) || [])[0] || mmsi;
function add(e) { e.t = now(); st.log.unshift(e); if (st.log.length > 80) st.log.pop(); }
function netIn(m) {
  const from = m.name || m.from;
  st.seen[m.from] = { t: now(), ch: m.ch, pw: m.pw };
  if (m.type === "voice") {
    add({ k: "voice", from, ch: m.ch, dur: m.dur, msg: m });
    if (st.all || m.ch === st.ch) { queue.push(m); next(); }
    return draw();
  }
  if (m.type !== "dsc") return;
  const to = m.to ? (m.to === Online.api.me().mmsi ? "TE" : nameOf(m.to)) : "TUTTI";
  switch (m.kind) {
    case "distress": {
      const open = st.alerts.find(a => a.from === m.from && !a.acked);
      if (open) Object.assign(open, { nature: m.nature, pos: m.pos, t: now(), n: (open.n || 1) + 1 });   // allerta ripetuta: aggiorno quella aperta
      else st.alerts.unshift({ from: m.from, name: from, nature: m.nature, pos: m.pos, t: now(), acked: false });
      SND.alarm(); }
      add({ k: "distress", from, txt: `DISTRESS · ${m.nature} · ${m.pos}` }); break;
    case "ind":
      if (m.to === Online.api.me().mmsi) SND.call();
      add({ k: "dsc", from, to, txt: `chiamata individuale ${m.cat} · lavoro CH ${pad(m.wch)}`, ackable: m.to === Online.api.me().mmsi ? { to: m.from, wch: m.wch } : null }); break;
    case "ack": add({ k: "dsc", from, to, txt: `ACK · CH ${pad(m.wch)}` }); if (m.to === Online.api.me().mmsi) SND.ack(); break;
    case "all": add({ k: "all", from, to: "TUTTI", txt: `${m.cat} a tutte le navi · CH 16` }); SND.all(); break;
    case "posreq": add({ k: "dsc", from, to, txt: "richiesta posizione" }); break;
    case "pos": add({ k: "dsc", from, to, txt: "posizione " + m.pos }); if (m.to === Online.api.me().mmsi) SND.ack(); break;
    case "grp": add({ k: "dsc", from, to: m.groupName || m.group, txt: `${T("chiamata di gruppo","group call")} ${m.cat} · CH ${pad(m.wch)}` }); break;
    case "dack": add({ k: "dsc", from, to: "ALL", txt: "DISTRESS ACK FOR " + (m.aboutName || m.about) }); break;
    default: return;
  }
  draw();
}
/* potenza di chi trasmette: 25 W sui canali di porto e nave-nave in evidenza, per correggere l'allievo */
const LOWCH = [6, 8, 72, 77, 80, 37, 12, 14, 67, 69, 73];
const pwTag = (pw, ch) => !pw ? "" : pw === 25 && LOWCH.includes(+ch) ? `<b class="fail" title="${T("Su questo canale di solito basta 1 W","1 W is usually enough on this channel")}">25 W ⚠</b>` : pw + " W";
/* una voce alla volta, come in radio */
function next() {
  if (busy || !queue.length) return;
  const m = queue.shift(); busy = true; st.rx = m.name || m.from; draw();
  Online.api.play(m, st.vol / 10, () => { busy = false; st.rx = null; draw(); setTimeout(next, 250); });
}

/* ---- comandi ---- */
const dsc = o => Online.api.dsc(o);
function ackDistress(i) {
  const a = st.alerts[i]; if (!a) return; a.acked = true;
  dsc({ kind: "dack", about: a.from, aboutName: a.name }); SND.ack();
  add({ k: "tx", from: "TE", txt: `DISTRESS ACK → ${a.name}. ${T("Ora rispondi a voce sul 16","Now reply by voice on 16")}: «${a.name} ×3, this is ${cfg.name} ×3, received Mayday».` }); draw();
}
function call(mmsi, cat, wch) { dsc({ kind: "ind", to: mmsi, cat, wch }); SND.call(); add({ k: "tx", from: "TE", to: nameOf(mmsi), txt: `chiamata individuale ${cat} · lavoro CH ${pad(wch)}` }); draw(); }
function posreq(mmsi) { dsc({ kind: "posreq", to: mmsi }); add({ k: "tx", from: "TE", to: nameOf(mmsi), txt: "richiesta posizione" }); draw(); }
function allShips(cat) { dsc({ kind: "all", cat }); SND.all(); add({ k: "tx", from: "TE", to: "ALL", txt: `${cat} ALL SHIPS · ${T("poi messaggio a voce sul 16","then the voice message on 16")}` }); draw(); }
function ack(to, wch) { dsc({ kind: "ack", to, wch }); SND.ack(); add({ k: "tx", from: "TE", to: nameOf(to), txt: `ACK · CH ${pad(wch)}` }); st.ch = wch; draw(); }

/* ---- PTT ---- */
let cgHeld = false, cgGlobal = false;
async function pttDown() { cgHeld = true; if (st.tx) return; ctx(); st.tx = true; Online.api.stopPlay(); draw(); const ok = await Online.api.startRec(); if (!ok) { st.tx = false; draw(); } }
function pttUp() { cgHeld = false; if (!st || !st.tx) return; st.tx = false; Online.api.stopRec(false, st.ch); add({ k: "tx", from: "TE", txt: `voce su CH ${pad(st.ch)}` }); draw(); }

/* ---- schermate ---- */
function form(err = "") {
  root.innerHTML = `<section class="band cg"><div class="mission">
    <h2>${T("Console istruttore · Guardia Costiera","Instructor console · Coastguard")}</h2>
    <p class="small">${T("Entra nella stanza dei tuoi allievi. Vedi tutte le barche collegate e tutto il traffico radio, rispondi ai DISTRESS, chiami le barche e parli sul canale che scegli.","Join your students' room. You see every boat connected and all the radio traffic, answer DISTRESS alerts, call the boats and talk on the channel you choose.")}</p>
    <label class="fl">${T("Codice stanza","Room code")}<input id="croom" type="text" maxlength="20" autocomplete="off" value="${esc(cfg.room)}" placeholder="${T("es. SRC-GENNAIO","e.g. SRC-JANUARY")}"></label>
    <label class="fl">${T("Nome della stazione","Station name")}<input id="cname" type="text" maxlength="12" autocomplete="off" value="${esc(cfg.name)}"></label>
    <label class="fl">${T("MMSI stazione costiera (9 cifre, inizia con 00)","Coast station MMSI (9 digits, starts with 00)")}<input id="cmmsi" type="text" inputmode="numeric" maxlength="9" autocomplete="off" value="${esc(cfg.mmsi)}"></label>
    ${err ? `<p class="fail small">${esc(err)}</p>` : ""}
    <button class="btn" id="cjoin">${T("Apri la console","Open the console")}</button>
    <p class="small mute">${T("Gli allievi entrano dalla pagina Radio → 🌐 Online, con lo stesso codice stanza.","Students join from the Radio page → 🌐 Online, with the same room code.")}</p></div></section>`;
  $("#cjoin").onclick = async () => {
    ctx();
    const room = $("#croom").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), name = $("#cname").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), mmsi = $("#cmmsi").value.trim();
    if (room.length < 4) return form(T("Il codice stanza deve avere almeno 4 caratteri.","The room code needs at least 4 characters."));
    if (!name) return form(T("Scrivi il nome della stazione.","Type the station name."));
    if (!/^00\d{7}$/.test(mmsi)) return form(T("L'MMSI di una stazione costiera ha 9 cifre e inizia con 00.","A coast station MMSI has 9 digits and starts with 00."));
    cfg = { room, name, mmsi }; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
    root.innerHTML = `<section class="band"><p>${T("Connessione alla stanza","Connecting to room")} ${esc(room)}…</p></section>`;
    st = fresh();
    try {
      await Online.join(room, name, mmsi, s => { if (!st) return; if (s.status === "on" || s.status === "reconnecting") { st.peers = s.peers; st.link = s.status; draw(); } else if (s.status === "err") { st = null; form(s.msg || T("Connessione persa. Riprova.","Connection lost. Try again.")); } },
        { netIn, setNet: () => {}, toast: t => { st.note = t; draw(); }, lcd: t => { st.note = t; add({ k: "err", from: "RX", txt: t }); draw(); }, release: pttUp, held: () => cgHeld, pos: () => "", pw: () => 25, audioCtx: ctx }, "cg");
      st.on = true; draw();
    } catch (e) { form(e.message); }
  };
}

const chOpts = sel => CHS.filter(c => c !== 16 && c !== 70).map(c => `<option ${c === sel ? "selected" : ""}>${pad(c)}</option>`).join("");
function draw() {
  if (!st || !st.on || !root.isConnected) return;
  const pb = $("#cptt");
  if (st.tx && pb) { pb.className = "cgptt tx"; pb.textContent = "● TRANSMITTING · CH " + pad(st.ch); return; }   // non ridisegno mentre si parla
  if (!st.tx && pb && pb.classList.contains("tx")) { pb.classList.remove("tx"); }
  const boats = st.peers.filter(p => p[2] !== "cg");
  const open = st.alerts.filter(a => !a.acked);
  root.innerHTML = `<section class="band cg">
    <div class="cgtop"><div><h2>${esc(cfg.name)} · ${esc(cfg.mmsi)}</h2><p class="small">${T("Stanza","Room")} <b>${esc(cfg.room)}</b> · ${boats.length} ${boats.length === 1 ? T("barca collegata","boat connected") : T("barche collegate","boats connected")}</p></div>
      <button class="btn ghost" id="cexit">${T("Esci","Exit")}</button></div>
    ${st.link === "reconnecting" ? `<p class="cgnote fail"><b>⚠ ${T("Connessione persa: mi ricollego…","Connection lost: reconnecting…")}</b></p>` : ""}
    ${st.note ? `<p class="cgnote">${esc(st.note)}</p>` : ""}
    ${st.alerts.length ? `<div class="cgal">${st.alerts.map((a, i) => `<div class="cga ${a.acked ? "ok" : ""}">
      <div><b>${a.acked ? "✓ DISTRESS ACK" : "🚨 DISTRESS"}</b> · ${esc(a.t)}<br>${esc(a.name)} · ${esc(a.from)}<br>${esc(a.nature)} · ${esc(a.pos)}</div>
      ${a.acked ? "" : `<button class="btn" data-dack="${i}">${T("Conferma (DSC ACK)","Acknowledge (DSC ACK)")}</button>`}</div>`).join("")}</div>` : ""}
    <div class="cggrid">
      <div class="cgcol">
        <h3>${T("Voce","Voice")}</h3>
        <div class="cgvoice">
          <label>${T("Canale","Channel")} <select id="cch">${[16].concat(CHS.filter(c => c !== 16)).map(c => `<option value="${c}" ${c === st.ch ? "selected" : ""}>${pad(c)}</option>`).join("")}</select></label>
          <label class="ck"><input type="checkbox" id="call" ${st.all ? "checked" : ""}> ${T("Ascolta tutti i canali","Listen to all channels")}</label>
          <label>Volume <input type="range" id="cvol" min="1" max="10" value="${st.vol}"></label>
        </div>
        <button class="cgptt ${st.tx ? "tx" : ""}" id="cptt">${st.tx ? "● TRANSMITTING · CH " + pad(st.ch) : T("🎙 Tieni premuto per parlare · CH ","🎙 Hold to talk · CH ") + pad(st.ch)}</button>
        ${st.rx ? `<p class="cgrx">🔊 RX: ${esc(st.rx)}</p>` : ""}
        <h3>${T("A tutte le navi","All ships")}</h3>
        <div class="cgrow"><button class="btn ghost" data-all="SAFETY">SÉCURITÉ (Safety)</button><button class="btn ghost" data-all="URGENCY">PAN-PAN (Urgency)</button></div>
        <h3>${T("Barche collegate","Boats connected")}</h3>
        ${boats.length ? boats.map(b => `<div class="cgb"><div><b>${esc(b[0])}</b> · ${esc(b[1])}${st.seen[b[1]] ? `<br><span class="small mute">${T("ultimo segnale","last heard")} ${esc(st.seen[b[1]].t)}${st.seen[b[1]].ch ? " · CH " + pad(st.seen[b[1]].ch) : ""}${st.seen[b[1]].pw ? " · " + pwTag(st.seen[b[1]].pw, st.seen[b[1]].ch) : ""}</span>` : ""}</div>
          <div class="cgrow"><select data-cat="${esc(b[1])}">${["ROUTINE","SAFETY","URGENCY"].map(c => `<option ${(st.sel[b[1]] || {}).cat === c ? "selected" : ""}>${c}</option>`).join("")}</select><select data-wch="${esc(b[1])}">${chOpts((st.sel[b[1]] || {}).wch || 72)}</select>
          <button class="btn ghost" data-call="${esc(b[1])}">${T("Chiama","Call")}</button><button class="btn ghost" data-pos="${esc(b[1])}">${T("Posizione","Position")}</button></div></div>`).join("")
        : `<p class="mute small">${T("Nessuna barca ancora. Gli allievi entrano da Radio → 🌐 Online con il codice","No boats yet. Students join from Radio → 🌐 Online with the code")} <b>${esc(cfg.room)}</b>.</p>`}
      </div>
      <div class="cgcol">
        <h3>${T("Traffico radio","Radio traffic")}</h3>
        <ol class="cglog">${st.log.map((e, i) => `<li class="${e.k}"><span class="t">${esc(e.t)}</span>
          ${e.k === "voice" ? `🎙 <b>${esc(e.from)}</b> · CH ${pad(e.ch)} · ${pwTag(e.msg && e.msg.pw, e.ch)} · ${esc(e.dur)} s <button class="lk" data-play="${i}">▶ ${T("ascolta","play")}</button>`
          : `<b>${esc(e.from)}</b>${e.to ? " → " + esc(e.to) : ""} · ${esc(e.txt)}`}
          ${e.ackable ? `<button class="lk" data-ack="${i}">${T("Rispondi ACK","Reply ACK")}</button>` : ""}</li>`).join("") || `<li class="mute">${T("Ancora nessun traffico.","No traffic yet.")}</li>`}</ol>
      </div>
    </div></section>`;
  if (open.length) document.title = "🚨 DISTRESS"; else document.title = T("Console Guardia Costiera","Coastguard console");
  bind();
}
function bind() {
  $("#cexit").onclick = () => { Online.leave(); st = null; form(); };
  root.querySelectorAll("[data-dack]").forEach(b => b.onclick = () => ackDistress(+b.dataset.dack));
  root.querySelectorAll("[data-all]").forEach(b => b.onclick = () => allShips(b.dataset.all));
  root.querySelectorAll("[data-call]").forEach(b => b.onclick = () => { const m = b.dataset.call; call(m, root.querySelector(`[data-cat="${m}"]`).value, +root.querySelector(`[data-wch="${m}"]`).value); });
  root.querySelectorAll("[data-pos]").forEach(b => b.onclick = () => posreq(b.dataset.pos));
  root.querySelectorAll("[data-play]").forEach(b => b.onclick = () => { const e = st.log[+b.dataset.play]; if (e && e.msg) { queue.push(e.msg); next(); } });
  root.querySelectorAll("[data-ack]").forEach(b => b.onclick = () => { const e = st.log[+b.dataset.ack]; if (e && e.ackable) { ack(e.ackable.to, e.ackable.wch); e.ackable = null; draw(); } });
  root.querySelectorAll("[data-cat],[data-wch]").forEach(x => x.onchange = () => { const m = x.dataset.cat || x.dataset.wch; st.sel[m] = Object.assign(st.sel[m] || {}, x.dataset.cat ? { cat: x.value } : { wch: +x.value }); });
  $("#cch").onchange = e => { st.ch = +e.target.value; draw(); };
  $("#call").onchange = e => { st.all = e.target.checked; };
  $("#cvol").oninput = e => { st.vol = +e.target.value; };
  const p = $("#cptt");
  p.addEventListener("pointerdown", e => { e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (x) {} pttDown(); });
  /* come sulla radio: pointercancel (pressione lunga) non chiude la trasmissione, solo il rilascio vero */
  if (!cgGlobal) {
    cgGlobal = true;
    const up = () => { if (cgHeld) pttUp(); };
    document.addEventListener("pointerup", up, true); document.addEventListener("mouseup", up, true);
    document.addEventListener("touchend", e => { if (!e.touches.length) up(); }, true);
    window.addEventListener("blur", up); document.addEventListener("visibilitychange", () => { if (document.hidden) up(); });
  }
  p.addEventListener("contextmenu", e => e.preventDefault());
  p.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pttDown(); } });
  p.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") pttUp(); });
}

function render(main) {
  root = main;
  try { cfg = Object.assign({ room: "", name: "COASTGUARD", mmsi: "002470001" }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { cfg = { room: "", name: "COASTGUARD", mmsi: "002470001" }; }
  if (!Online.ready()) { root.innerHTML = `<section class="band"><p>${T("La radio online non è configurata.","The online radio is not set up.")}</p></section>`; return; }
  if (st && st.on) draw(); else form();
}
return { render };
})();
