/* Console dell'istruttore: posizione operatore di una stazione costiera (Guardia Costiera e Marina).
   Entra nella stessa stanza degli allievi: elenco barche, carta con le posizioni simulate, radio di
   stazione costiera (più canali in ascolto, duplex, DSC completo), gestione del DISTRESS passo per passo
   e giornale radio GMDSS da salvare o stampare. La pagina si costruisce una volta sola; ogni pannello si
   aggiorna per conto suo, così i menu aperti e lo scorrimento del giornale non saltano. */
window.CG = (() => {
const KEY = "src-cg-v1";
const pad = n => String(n).padStart(2, "0");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const utc = (d = new Date()) => d.toISOString().slice(11, 19);
const hhmm = (d = new Date()) => d.toISOString().slice(11, 16).replace(":", "");
const $ = s => root && root.querySelector(s);

/* canali: tutti quelli usati dagli allievi più quelli delle stazioni costiere */
const CHS = [16, 6, 8, 9, 10, 12, 13, 14, 37, 67, 69, 72, 73, 74, 77, 80];
const chName = c => c === 37 ? "M" : pad(c);
/* ITU Appendice 18: canali duplex (nave ↔ costa). Tra due navi non funzionano. */
const DUPLEX = new Set([1,2,3,4,5,7,18,19,20,21,22,23,24,25,26,27,28,60,61,62,63,64,65,66,78,79,80,81,82,83,84,85,86,87,88]);
const LOWCH = [6, 8, 72, 77, 80, 37, 12, 14, 67, 69, 73];
const CATS = ["ROUTINE", "SAFETY", "URGENCY"];

let root, cfg, st = null, actx = null, queue = [], busy = false, tick = null, saveT = null;
const fresh = () => ({ on: false, peers: [], boats: {}, log: [], alerts: [], as: "cg", txch: 16, mon: new Set(CHS), vol: 8, tx: false, act: {},
  sel: null, cat: "ROUTINE", wch: 72, note: "", link: "on", rx: null, timer: { run: false, t0: 0, acc: 0 } });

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

/* ---- identità: Guardia Costiera o Marina ---- */
const ID = () => st.as === "marina" ? { name: cfg.mname, mmsi: cfg.mmmsi } : { name: cfg.name, mmsi: cfg.mmsi };
const idExtra = () => st.as === "marina" ? { from: cfg.mmmsi, name: cfg.mname } : {};
const mine = mmsi => mmsi === cfg.mmsi || mmsi === cfg.mmmsi;
const idName = mmsi => mmsi === cfg.mmmsi ? cfg.mname : cfg.name;
const isCoast = mmsi => /^00/.test(String(mmsi || ""));
const nameOf = mmsi => mine(mmsi) ? idName(mmsi) : (st.boats[mmsi] || {}).name || (st.peers.find(p => p[1] === mmsi) || [])[0] || mmsi;

/* ---- posizioni ---- */
function deg(p) { const m = String(p || "").match(/(\d+)°(\d+(?:\.\d+)?)([NS])\s+(\d+)°(\d+(?:\.\d+)?)([EW])/); if (!m) return null;
  return [(+m[1] + m[2] / 60) * (m[3] === "S" ? -1 : 1), (+m[4] + m[5] / 60) * (m[6] === "W" ? -1 : 1)]; }
const simPos = name => { try { return Radio.fakePos ? Radio.fakePos(name).join(" ") : ""; } catch (e) { return ""; } };

/* ---- barche ---- */
function boat(mmsi, name) {
  if (!mmsi || mine(mmsi)) return null;
  const b = st.boats[mmsi] || (st.boats[mmsi] = { mmsi, name: name || mmsi, ch: null, pw: null, pos: "", heard: "", status: "OK", online: true, flags: [] });
  if (name) b.name = name;
  if (!b.pos) b.pos = simPos(b.name);
  return b;
}
function syncPeers(peers) {
  st.peers = peers;
  const here = new Set();
  peers.filter(p => p[2] !== "cg").forEach(p => { const b = boat(p[1], p[0]); if (b) { here.add(p[1]); if (!b.online) { b.online = true; logE({ type: "NET", from: b.name, txt: T("rientrata nella stanza", "back in the room") }); } } });
  Object.values(st.boats).forEach(b => { if (b.online && !here.has(b.mmsi)) { b.online = false; logE({ type: "NET", from: b.name, txt: T("uscita dalla stanza o connessione persa", "left the room or lost the connection") }); } });
}
function flag(b, txt) { if (b && !b.flags.includes(txt)) b.flags.push(txt); }

/* ---- giornale radio (GMDSS log) ---- */
const logKey = () => `src-cg-log-${cfg.room}-${new Date().toISOString().slice(0, 10)}`;
function logE(e) {
  e.utc = utc(); e.id = (st.seq = (st.seq || 0) + 1);
  st.log.unshift(e); if (st.log.length > 400) st.log.pop();
  /* l'audio resta solo in memoria, per gli ultimi 60 messaggi */
  let n = 0; st.log.forEach(x => { if (x.msg && ++n > 60) delete x.msg; });
  clearTimeout(saveT); saveT = setTimeout(saveLog, 800);
  up("log");
  return e;
}
function saveLog() { if (!st) return; try { localStorage.setItem(logKey(), JSON.stringify(st.log.slice(0, 400).map(({ msg, ackable, ...r }) => r))); } catch (e) {} }
function loadLog() { try { return JSON.parse(localStorage.getItem(logKey()) || "[]"); } catch (e) { return []; } }

/* ---- traffico in arrivo ---- */
function netIn(m) {
  if (!st) return;
  const b = isCoast(m.from) ? null : boat(m.from, m.name);
  if (b) { b.heard = utc().slice(0, 5); if (m.ch) b.ch = m.ch; if (m.pw) b.pw = m.pw; if (m.pos) b.pos = m.pos; }
  const from = m.name || m.from;
  if (m.type === "ctl") {
    if (m.k === "st" && b) { Object.assign(b, { ch: m.ch, pw: m.pw, dw: !!m.dw, on: m.on !== false, ver: m.ver || 1, heard: utc().slice(0, 5) }); up("boats"); up("chart"); }
    return;
  }
  if (m.type === "voice") {
    st.act[m.ch] = Date.now(); up("radio");
    const e = logE({ type: "VOICE", ch: m.ch, from, txt: `${m.dur || "?"} s${m.pw ? " · " + m.pw + " W" : ""}`, msg: m });
    if (b && m.pw === 25 && LOWCH.includes(+m.ch)) { e.warn = T("25 W su un canale dove basta 1 W", "25 W on a channel where 1 W is enough"); flag(b, "25 W CH " + chName(+m.ch)); }
    if (b && DUPLEX.has(+m.ch)) { e.warn = T(`CH ${chName(+m.ch)} è duplex: tra navi non funziona (solo nave ↔ costa)`, `CH ${chName(+m.ch)} is duplex: ship to ship does not work (ship ↔ shore only)`); flag(b, "SHIP-SHIP DUPLEX CH " + chName(+m.ch)); }
    if (b && +m.ch === 16 && st.sil && st.sil.about !== m.from) { e.warn = T("traffico durante SEELONCE MAYDAY", "traffic during SEELONCE MAYDAY"); flag(b, "TX DURING SEELONCE"); }
    if (b && b.muted) { e.txt += " · MUTED"; up("boats"); return; }
    if (st.tx && !DUPLEX.has(st.txch) && +m.ch === st.txch) { e.txt += " · MISSED (TX)"; up("boats"); return; }   // simplex: chi trasmette non riceve
    if (st.mon.has(+m.ch)) enqueue(m);
    up("boats"); up("chart"); return;
  }
  if (m.type !== "dsc") return;
  const toMe = m.to && mine(m.to);
  const to = m.to ? nameOf(m.to) : "ALL";
  switch (m.kind) {
    case "distress": {
      const open = st.alerts.find(a => a.from === m.from && !a.closed);
      if (open) Object.assign(open, { nature: m.nature, pos: m.pos, n: (open.n || 1) + 1 });
      else st.alerts.unshift({ from: m.from, name: from, nature: m.nature, pos: m.pos, n: 1, steps: { rx: utc() }, t0: Date.now() });
      if (b) { b.status = "DISTRESS"; b.dpos = m.pos; }
      SND.alarm(); logE({ type: "DSC DISTRESS", ch: 70, from, to: "ALL", txt: `${m.nature} · ${m.pos}${open ? " · REPEAT " + open.n : ""}`, hot: true });
      up("alerts"); break; }
    case "ind":
      if (toMe) SND.call();
      if (b && m.cat === "URGENCY" && b.status !== "DISTRESS") b.status = "URGENCY";
      logE({ type: "DSC IND", ch: 70, from, to, txt: `${m.cat} · WORK CH ${chName(+m.wch)}`, ackable: toMe ? { to: m.from, wch: m.wch, as: m.to } : null }); break;
    case "ack": if (toMe) SND.ack(); logE({ type: "DSC ACK", ch: 70, from, to, txt: `ABLE · CH ${chName(+m.wch)}` }); break;
    case "all":
      SND.all(); if (b && m.cat === "URGENCY" && b.status !== "DISTRESS") b.status = "URGENCY";
      logE({ type: "DSC ALL", ch: 70, from, to: "ALL SHIPS", txt: `${m.cat} · CH 16` }); break;
    case "posreq": logE({ type: "DSC POSREQ", ch: 70, from, to, txt: T("richiesta posizione", "position request") }); break;
    case "pos": if (toMe) SND.ack(); logE({ type: "DSC POS", ch: 70, from, to, txt: m.pos }); break;
    case "test": if (toMe) { Online.api.dsc(Object.assign(m.to === cfg.mmmsi ? { from: cfg.mmmsi, name: cfg.mname } : {}, { kind: "testack", to: m.from })); } logE({ type: "DSC TEST", ch: 70, from, to, txt: toMe ? T("risposta automatica inviata", "automatic reply sent") : "" }); break;
    case "testack": if (toMe) { SND.ack(); const w = st.tests && st.tests[m.from]; if (w) { clearTimeout(w); delete st.tests[m.from]; } } logE({ type: "DSC TEST ACK", ch: 70, from, to, txt: "DSC OK" }); break;
    case "grp": logE({ type: "DSC GROUP", ch: 70, from, to: m.groupName || m.group, txt: `${m.cat} · CH ${chName(+m.wch)}` }); break;
    case "dack": logE({ type: "DSC DACK", ch: 70, from, to: "ALL", txt: "DISTRESS ACK → " + (m.aboutName || m.about), hot: true }); break;
    default: return;
  }
  up("boats"); up("chart");
}

/* una voce alla volta; il canale 16 passa avanti. In duplex la stazione costiera sente anche mentre trasmette. */
function enqueue(m) { if (+m.ch === 16) { const i = queue.findIndex(q => +q.ch !== 16); queue.splice(i < 0 ? queue.length : i, 0, m); } else queue.push(m); next(); }
function next() {
  if (!st || busy || !queue.length) return;
  if (st.tx && !DUPLEX.has(st.txch)) return;            // in simplex aspetto la fine della trasmissione
  const m = queue.shift(); busy = true; st.rx = { name: m.name || m.from, ch: m.ch }; up("radio");
  Online.api.play(m, st.vol / 10, () => { busy = false; if (st) st.rx = null; up("radio"); setTimeout(next, 250); });
}

/* ---- comandi DSC ---- */
const dsc = o => Online.api.dsc(Object.assign(idExtra(), o));
const selBoat = () => st.sel && st.boats[st.sel];
const needBoat = () => { note(T("Scegli prima una barca dall'elenco o sulla carta.", "Choose a boat in the list or on the chart first.")); };
function cmdCall() { const b = selBoat(); if (!b) return needBoat(); dsc({ kind: "ind", to: b.mmsi, cat: st.cat, wch: st.wch }); SND.call(); logE({ type: "TX DSC IND", ch: 70, from: ID().name, to: b.name, txt: `${st.cat} · WORK CH ${chName(st.wch)}`, tx: true }); }
function cmdPos() { const b = selBoat(); if (!b) return needBoat(); dsc({ kind: "posreq", to: b.mmsi }); logE({ type: "TX DSC POSREQ", ch: 70, from: ID().name, to: b.name, txt: T("richiesta posizione", "position request"), tx: true }); }
function cmdTest() { const b = selBoat(); if (!b) return needBoat(); dsc({ kind: "test", to: b.mmsi }); logE({ type: "TX DSC TEST", ch: 70, from: ID().name, to: b.name, txt: "TEST CALL", tx: true });
  st.tests = st.tests || {}; clearTimeout(st.tests[b.mmsi]); st.tests[b.mmsi] = setTimeout(() => { if (!st) return; delete st.tests[b.mmsi]; logE({ type: "DSC TEST", ch: 70, from: b.name, txt: T("nessuna risposta al test: radio spenta, fuori portata o app vecchia", "no reply to the test: radio off, out of range or old app") }); }, 8000); }
function cmdMute() { const b = selBoat(); if (!b) return needBoat(); b.muted = !b.muted; Online.api.ctl({ k: "mute", to: b.mmsi, on: b.muted });
  logE({ type: "CTL", from: cfg.name, to: b.name, txt: b.muted ? T("trasmettitore bloccato", "transmitter muted") : T("trasmettitore sbloccato", "transmitter unmuted") }); up("boats"); }
function cmdKick() { const b = selBoat(); if (!b) return needBoat(); if (!confirm(T(`Togliere ${b.name} dalla stanza?`, `Remove ${b.name} from the room?`))) return; Online.api.ctl({ k: "kick", to: b.mmsi });
  logE({ type: "CTL", from: cfg.name, to: b.name, txt: T("tolta dalla stanza", "removed from the room") }); st.sel = null; up("radio"); }
function cmdGroup() { dsc({ kind: "grp", group: "024712345", groupName: "FLOTILLA", cat: st.cat, wch: st.wch }); SND.call(); logE({ type: "TX DSC GROUP", ch: 70, from: ID().name, to: "FLOTILLA 024712345", txt: `${st.cat} · CH ${chName(st.wch)}`, tx: true }); }
function cmdAll(cat) { dsc({ kind: "all", cat }); SND.all(); setTx(16); logE({ type: "TX DSC ALL", ch: 70, from: ID().name, to: "ALL SHIPS", txt: `${cat} · ${T("ora il messaggio a voce sul 16", "now the voice message on 16")}`, tx: true }); }
function cmdAck(e) {
  const { to, wch, as } = e.ackable, marina = as === cfg.mmmsi;
  Online.api.dsc(Object.assign(marina ? { from: cfg.mmmsi, name: cfg.mname } : {}, { kind: "ack", to, wch })); SND.ack();
  e.ackable = null;
  logE({ type: "TX DSC ACK", ch: 70, from: idName(as), to: nameOf(to), txt: `ABLE · CH ${chName(+wch)}`, tx: true });
  setRole(marina ? "marina" : "cg"); setTx(+wch);
}

/* ---- DISTRESS passo per passo ---- */
const x3 = s => `${s} ${s} ${s}`;
const SCRIPT = {
  voice: a => `MAYDAY, ${x3(a.name)}, THIS IS ${x3(cfg.name)}, RECEIVED MAYDAY.`,
  silence: () => `MAYDAY, ALL STATIONS ALL STATIONS ALL STATIONS, THIS IS ${cfg.name}, SEELONCE MAYDAY.`,
  relay: a => `MAYDAY RELAY ×3, ALL STATIONS ×3, THIS IS ${x3(cfg.name)}. MAYDAY ${a.name}, MMSI ${a.from}, POSITION ${a.pos}, ${a.nature}. ALL VESSELS IN THE AREA KEEP A SHARP LOOKOUT AND REPORT TO ${cfg.name}. OVER.`,
  feenee: a => `MAYDAY, ALL STATIONS ×3, THIS IS ${x3(cfg.name)}, ${hhmm()} UTC, ${a.name}, SEELONCE FEENEE.`
};
const STEPS = [["rx", "DSC RX"], ["dack", "DSC ACK"], ["voice", "RECEIVED MAYDAY"], ["silence", "SEELONCE MAYDAY"], ["relay", "MAYDAY RELAY"], ["feenee", "SEELONCE FEENEE"]];
function step(i, k) {
  const a = st.alerts[i]; if (!a || a.steps[k]) return;
  setRole("cg");
  if (k === "dack") { dsc({ kind: "dack", about: a.from, aboutName: a.name }); SND.ack(); setTx(16);
    logE({ type: "TX DSC DACK", ch: 70, from: cfg.name, to: a.name, txt: T("Distress acknowledgement via DSC. Ora a voce sul 16: «RECEIVED MAYDAY»", "Distress acknowledgement by DSC. Now by voice on 16: «RECEIVED MAYDAY»"), tx: true, hot: true }); }
  if (k === "relay") { dsc({ kind: "all", cat: "DISTRESS RELAY", about: a.from, aboutName: a.name, nature: a.nature, pos: a.pos }); SND.all(); setTx(16);
    logE({ type: "TX DSC RELAY", ch: 70, from: cfg.name, to: "ALL SHIPS", txt: `DISTRESS RELAY · ${a.name} · ${a.nature} · ${a.pos}`, tx: true, hot: true }); }
  if (k === "silence") { st.sil = { about: a.from }; Online.api.ctl({ k: "seelonce", on: true, word: "MAYDAY", about: a.from, aboutName: a.name }); }
  if (k === "feenee") { st.sil = null; Online.api.ctl({ k: "seelonce", on: false, word: "FEENEE", about: a.from, aboutName: a.name }); }
  if (SCRIPT[k]) { setTx(16); logE({ type: "VOICE SCRIPT", ch: 16, from: cfg.name, to: k === "voice" ? a.name : "ALL STATIONS", txt: SCRIPT[k](a), tx: true, hot: true }); }
  a.steps[k] = utc();
  if (k === "feenee") { a.closed = true; a.closedAt = Date.now(); const b = st.boats[a.from]; if (b) { b.status = "OK"; b.dpos = ""; } }
  up("alerts"); up("boats"); up("chart");
}

/* ---- ruolo, canale, avvisi, timer ---- */
function setRole(r) { if ((r !== "cg" && r !== "marina") || st.as === r) return; st.as = r; setTx(r === "marina" ? 80 : 16); up("top"); up("radio"); }
function setTx(c) { if (!c || st.tx) return; st.txch = +c; up("radio"); }
function note(t) { st.note = t; up("top"); clearTimeout(st.noteT); st.noteT = setTimeout(() => { if (st) { st.note = ""; up("top"); } }, 6000); }
const tmr = () => { const t = st.timer, s = Math.floor((t.acc + (t.run ? Date.now() - t.t0 : 0)) / 1000); return pad(Math.floor(s / 60)) + ":" + pad(s % 60); };

/* ---- PTT ---- */
let cgHeld = false, cgGlobal = false;
async function pttDown() {
  cgHeld = true; if (!st || st.tx) return; ctx(); st.tx = true; st.txAt = Date.now();
  const duplex = DUPLEX.has(st.txch);
  if (!duplex) Online.api.stopPlay();
  up("radio");
  const ok = await Online.api.startRec({ keepPlaying: duplex, echo: duplex });
  if (!ok && st) { st.tx = false; up("radio"); }
}
function pttUp() {
  cgHeld = false; if (!st || !st.tx) return; st.tx = false;
  Online.api.stopRec(false, st.txch, Object.assign(idExtra(), { role: st.as }));
  up("radio"); setTimeout(next, 300);
}
function sent(v) { if (!st) return; logE({ type: "TX VOICE", ch: v.ch, from: v.name || ID().name, txt: `${v.dur} s${v.ok ? "" : " · NOT SENT"}`, msg: v.ok ? { audio: v.audio, mime: v.mime, name: v.name || ID().name, ch: v.ch } : null, tx: true }); }

/* ---- salva / stampa il giornale ---- */
function csv() {
  const rows = [["UTC", "CH", "FROM", "TO", "TYPE", "TEXT", "NOTE"]].concat(st.log.slice().reverse().map(e => [e.utc, e.ch ? chName(+e.ch) : "", e.from || "", e.to || "", e.type, e.txt || "", e.warn || ""]));
  return rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
}
async function exportLog() {
  const name = `radio-log-${cfg.room}-${new Date().toISOString().slice(0, 10)}.csv`, file = new Blob(["\ufeff" + csv()], { type: "text/csv" });
  try {
    if (/Android|iPhone|iPad/.test(navigator.userAgent) && navigator.canShare && window.File) { const f = new File([file], name, { type: "text/csv" }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } }
  } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  note(T("Giornale salvato: ", "Log saved: ") + name);
}
function printLog() {
  let p = document.getElementById("cgprint"); if (!p) { p = document.createElement("div"); p.id = "cgprint"; document.body.appendChild(p); }
  const boats = Object.values(st.boats);
  p.innerHTML = `<h1>RADIO LOG · ${esc(cfg.name)} ${esc(cfg.mmsi)} · ${esc(cfg.mname)} ${esc(cfg.mmmsi)}</h1>
    <p>${T("Stanza", "Room")} ${esc(cfg.room)} · ${new Date().toISOString().slice(0, 10)} · ${T("tempo esercitazione", "exercise time")} ${tmr()}</p>
    <table><thead><tr><th>UTC</th><th>CH</th><th>FROM</th><th>TO</th><th>TYPE</th><th>TEXT</th></tr></thead><tbody>
    ${st.log.slice().reverse().map(e => `<tr class="${e.hot ? "hot" : ""}"><td>${esc(e.utc)}</td><td>${e.ch ? chName(+e.ch) : ""}</td><td>${esc(e.from)}</td><td>${esc(e.to || "")}</td><td>${esc(e.type)}</td><td>${esc(e.txt)}${e.warn ? " ⚠ " + esc(e.warn) : ""}</td></tr>`).join("")}</tbody></table>
    ${boats.length ? `<h2>${T("Note per il debriefing", "Debrief notes")}</h2><ul>${boats.map(b => `<li><b>${esc(b.name)}</b> ${esc(b.mmsi)}: ${b.flags.length ? esc(b.flags.join(" · ")) : T("nessuna segnalazione automatica", "no automatic flags")}</li>`).join("")}</ul>` : ""}`;
  document.body.classList.add("cgprinting"); window.print(); setTimeout(() => document.body.classList.remove("cgprinting"), 500);
}

/* ---- modulo d'ingresso ---- */
function form(err = "") {
  document.body.classList.remove("cgc-on");
  root.innerHTML = `<section class="band cg"><div class="mission">
    <h2>${T("Console istruttore · Stazione costiera", "Instructor console · Coast station")}</h2>
    <p class="small">${T("Entra nella stanza dei tuoi allievi come Guardia Costiera e come Marina. Vedi tutte le barche sulla carta, ascolti più canali insieme, gestisci i DISTRESS passo per passo e alla fine salvi il giornale radio.", "Join your students' room as Coastguard and as Marina. You see every boat on the chart, listen to several channels at once, handle DISTRESS alerts step by step and save the radio log at the end.")}</p>
    <label class="fl">${T("Codice stanza", "Room code")}<input id="croom" type="text" maxlength="20" autocomplete="off" value="${esc(cfg.room)}" placeholder="${T("es. SRC-GENNAIO", "e.g. SRC-JANUARY")}"></label>
    <div class="cgf2"><label class="fl">${T("Guardia Costiera: nome", "Coastguard: name")}<input id="cname" type="text" maxlength="14" autocomplete="off" value="${esc(cfg.name)}"></label>
    <label class="fl">MMSI (00…)<input id="cmmsi" type="text" inputmode="numeric" maxlength="9" autocomplete="off" value="${esc(cfg.mmsi)}"></label></div>
    <div class="cgf2"><label class="fl">${T("Marina: nome", "Marina: name")}<input id="mname" type="text" maxlength="14" autocomplete="off" value="${esc(cfg.mname)}"></label>
    <label class="fl">MMSI (00…)<input id="mmmsi" type="text" inputmode="numeric" maxlength="9" autocomplete="off" value="${esc(cfg.mmmsi)}"></label></div>
    ${err ? `<p class="fail small">${esc(err)}</p>` : ""}
    <button class="btn" id="cjoin">${T("Apri la console", "Open the console")}</button>
    <p class="small mute">${T("Gli allievi entrano dalla pagina Radio → 🌐 Online, con lo stesso codice stanza. Consigliate le cuffie: sui canali duplex la console ascolta anche mentre trasmetti.", "Students join from the Radio page → 🌐 Online, with the same room code. Headphones recommended: on duplex channels the console keeps listening while you transmit.")}</p></div></section>`;
  root.querySelector("#cjoin").onclick = join;
}
async function join() {
  ctx();
  const v = id => root.querySelector(id).value.trim(), nm = t => t.toUpperCase().replace(/[^A-Z0-9 -]/g, "").replace(/\s+/g, " ").trim();
  const room = v("#croom").toUpperCase().replace(/[^A-Z0-9-]/g, ""), name = nm(v("#cname")), mmsi = v("#cmmsi"), mname = nm(v("#mname")), mmmsi = v("#mmmsi");
  if (room.length < 4) return form(T("Il codice stanza deve avere almeno 4 caratteri.", "The room code needs at least 4 characters."));
  if (!name || !mname) return form(T("Scrivi il nome della Guardia Costiera e della Marina.", "Type the Coastguard and the Marina name."));
  if (!/^00\d{7}$/.test(mmsi) || !/^00\d{7}$/.test(mmmsi)) return form(T("L'MMSI di una stazione costiera ha 9 cifre e inizia con 00.", "A coast station MMSI has 9 digits and starts with 00."));
  if (mmsi === mmmsi) return form(T("Guardia Costiera e Marina devono avere MMSI diversi.", "Coastguard and Marina need different MMSIs."));
  cfg = { room, name, mmsi, mname, mmmsi }; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
  root.innerHTML = `<section class="band"><p>${T("Connessione alla stanza", "Connecting to room")} ${esc(room)}…</p></section>`;
  st = fresh(); st.log = loadLog(); st.seq = st.log.reduce((m, e) => Math.max(m, e.id || 0), 0);
  const mySt = st;
  try {
    await Online.join(room, name, mmsi, s => {
      if (!st || st !== mySt) return;
      if (s.status === "on" || s.status === "reconnecting") { st.link = s.status; syncPeers(s.peers); up("top"); up("boats"); up("chart"); }
      else if (s.status === "off") stop();
      else if (s.status === "err") { stop(); if (root.isConnected) form(s.msg || T("Connessione persa. Riprova.", "Connection lost. Try again.")); }
    }, { netIn, setNet: () => {}, toast: t => note(t), lcd: t => logE({ type: "ERR", from: "RX", txt: t }), release: pttUp, held: () => cgHeld, pos: () => "", pw: () => 25, audioCtx: ctx, sent }, "cg", { stations: [[mname, mmmsi, "marina"]], ver: 2 });
    st.on = true; mount();
    setTimeout(() => st && Online.api.ctl({ k: "ping" }), 1500);
    logE({ type: "NET", from: cfg.name, txt: T(`console aperta nella stanza ${room}`, `console opened in room ${room}`) });
  } catch (e) { st = null; form(e.message); }
}
function stop() { clearInterval(tick); tick = null; if (st) saveLog(); st = null; queue = []; busy = false; document.body.classList.remove("cgc-on"); }

/* ---- la console ---- */
function mount() {
  document.body.classList.add("cgc-on");
  root.innerHTML = `<section class="cgc">
    <header class="cgc-top" id="p-top"></header>
    <div class="cgc-alerts" id="p-alerts"></div>
    <div class="cgc-grid">
      <section class="cgc-pan cgc-boats"><h3>VESSELS <span class="mute" id="nboats"></span></h3><div id="p-boats"></div></section>
      <section class="cgc-pan cgc-chart"><h3>CHART <span class="mute small">${T("posizioni simulate · cerchi = portata voce (1 W ≈ 8 NM, 25 W ≈ 25 NM)", "simulated positions · rings = voice range (1 W ≈ 8 NM, 25 W ≈ 25 NM)")}</span></h3><div id="p-chart"></div></section>
      <section class="cgc-pan cgc-radio" id="p-radio"></section>
      <section class="cgc-pan cgc-log"><h3>RADIO LOG
        <span class="cgc-lf"><button class="cgc-chip on" data-lf="all">ALL</button><button class="cgc-chip" data-lf="dsc">DSC</button><button class="cgc-chip" data-lf="voice">VOICE</button><button class="cgc-chip" data-lf="hot">DISTRESS</button></span></h3>
        <ol class="cgc-loglist" id="p-log"></ol></section>
    </div></section>`;
  buildRadio();
  root.querySelectorAll("[data-lf]").forEach(bn => bn.onclick = () => { st.lf = bn.dataset.lf; root.querySelectorAll("[data-lf]").forEach(x => x.classList.toggle("on", x === bn)); up("log"); });
  ["top", "alerts", "boats", "chart", "radio", "log"].forEach(up);
  clearInterval(tick);
  tick = setInterval(() => {
    if (!st) return;
    if (!root.isConnected || !$("#p-top")) return;          // su un'altra pagina: la console resta collegata in sottofondo
    const c = $("#clk"); if (c) c.textContent = utc() + " UTC";
    const t = $("#tmr"); if (t) t.textContent = tmr();
    up("radio"); if (st.alerts.some(a => !a.closed)) up("alertsClock");
  }, 1000);
}

/* aggiornamenti a pannelli, raggruppati in un fotogramma */
const dirty = new Set(); let raf = 0;
function up(k) { if (!st || !st.on) return; dirty.add(k); if (!raf) raf = requestAnimationFrame(flush); }
function flush() {
  raf = 0; if (!st || !root || !root.isConnected || !$("#p-top")) { dirty.clear(); return; }
  const d = new Set(dirty); dirty.clear();
  if (d.has("top")) drawTop();
  if (d.has("alerts")) drawAlerts(); else if (d.has("alertsClock")) root.querySelectorAll("[data-age]").forEach(x => { const a = st.alerts[+x.dataset.age]; if (a) x.textContent = age(a); });
  if (d.has("boats")) drawBoats();
  if (d.has("chart")) drawChart();
  if (d.has("radio")) drawRadio();
  if (d.has("log")) drawLog();
  document.title = st.alerts.some(a => !a.closed && !a.steps.dack) ? "🚨 DISTRESS · " + cfg.name : T("Console stazione costiera", "Coast station console");
}

function drawTop() {
  const boats = Object.values(st.boats).filter(b => b.online).length;
  $("#p-top").innerHTML = `
    <div class="cgc-id">
      <div class="cgc-roles" role="tablist" aria-label="${T("Trasmetti come", "Transmit as")}">
        <button class="cgc-role ${st.as === "cg" ? "on" : ""}" data-role="cg" role="tab" aria-selected="${st.as === "cg"}"><b>${esc(cfg.name)}</b><small>COASTGUARD · ${esc(cfg.mmsi)}</small></button>
        <button class="cgc-role m ${st.as === "marina" ? "on" : ""}" data-role="marina" role="tab" aria-selected="${st.as === "marina"}"><b>${esc(cfg.mname)}</b><small>MARINA · ${esc(cfg.mmmsi)}</small></button>
      </div>
      <div class="cgc-meta"><span class="led ${st.link === "on" ? "g" : "r"}"></span> ${T("Stanza", "Room")} <b>${esc(cfg.room)}</b> · ${boats} ${boats === 1 ? T("barca", "boat") : T("barche", "boats")} · <b id="clk">${utc()} UTC</b></div>
    </div>
    <div class="cgc-tools">
      <span class="cgc-timer">⏱ <b id="tmr">${tmr()}</b> <button class="cgc-chip" id="tgo" aria-label="timer">${st.timer.run ? "■" : "▶"}</button><button class="cgc-chip" id="tz" aria-label="reset timer">↺</button></span>
      <button class="cgc-btn" id="cexp">⬇ ${T("Salva giornale", "Save log")}</button>
      <button class="cgc-btn" id="cprn">🖨 ${T("Stampa", "Print")}</button>
      <button class="cgc-btn" id="cclr">${T("Nuova lezione", "New lesson")}</button>
      <button class="cgc-btn ghost" id="cexit">${T("Esci", "Exit")}</button>
    </div>
    ${st.link === "reconnecting" ? `<p class="cgc-note bad">⚠ ${T("Connessione persa: mi ricollego…", "Connection lost: reconnecting…")}</p>` : ""}
    ${st.note ? `<p class="cgc-note">${esc(st.note)}</p>` : ""}`;
  root.querySelectorAll("[data-role]").forEach(b => b.onclick = () => setRole(b.dataset.role));
  $("#tgo").onclick = () => { const t = st.timer; if (t.run) { t.acc += Date.now() - t.t0; t.run = false; } else { t.t0 = Date.now(); t.run = true; } up("top"); };
  $("#tz").onclick = () => { st.timer = { run: false, t0: 0, acc: 0 }; up("top"); };
  $("#cexp").onclick = exportLog; $("#cprn").onclick = printLog;
  $("#cclr").onclick = () => {
    if (!confirm(T("Cancellare giornale, allarmi e note delle barche e riportare tutte le radio degli allievi al canale 16 (allarmi spenti) per iniziare una nuova lezione? Se ti serve, salva prima il giornale.", "Clear the log, alerts and boat notes and reset every student radio (channel 16, alarms off) to start a new lesson? Save the log first if you need it."))) return;
    Online.api.ctl({ k: "reset" }); st.sil = null;
    st.log = []; st.alerts = []; Object.keys(st.boats).forEach(k => { const b = st.boats[k]; if (!b.online) delete st.boats[k]; else { b.flags = []; b.status = "OK"; b.dpos = ""; } });
    saveLog(); ["alerts", "boats", "chart", "log"].forEach(up);
  };
  $("#cexit").onclick = () => { Online.leave(); stop(); form(); };
}

const age = a => { const s = Math.floor(((a.closed ? a.closedAt : Date.now()) - a.t0) / 1000); return `+${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
function drawAlerts() {
  const el = $("#p-alerts");
  const list = st.alerts.filter(a => !a.closed || Date.now() - a.closedAt < 600000);
  el.innerHTML = list.map(a => {
    const i = st.alerts.indexOf(a), nextK = (STEPS.find(([k]) => !a.steps[k] && k !== "relay") || [])[0];
    return `<article class="cgc-al ${a.closed ? "closed" : a.steps.dack ? "acked" : "hot"}">
      <div class="cgc-alh"><b>${a.closed ? "✓ " : "🚨 "}DISTRESS · ${esc(a.name)}</b> <span>${esc(a.from)} · ${esc(a.nature)} · ${esc(a.pos)}${a.n > 1 ? ` · ×${a.n}` : ""}</span> <span class="cgc-age mono" data-age="${i}">${age(a)}</span></div>
      <ol class="cgc-steps">${STEPS.map(([k, l]) => `<li class="${a.steps[k] ? "ok" : k === nextK ? "now" : ""}">${a.steps[k] ? `<span>✓ ${l}</span><small>${a.steps[k]}</small>`
        : a.closed || k === "rx" ? `<span>${l}</span>` : `<button data-step="${i}:${k}">${l}</button>`}</li>`).join("")}</ol>
      ${!a.closed && nextK && SCRIPT[nextK] ? `<p class="cgc-script"><small>${nextK === "voice" ? T("Dopo il DSC ACK, a voce sul 16 (PTT):", "After the DSC ACK, by voice on 16 (PTT):") : T("Poi a voce sul 16 (PTT):", "Then by voice on 16 (PTT):")}</small> ${esc(SCRIPT[nextK](a))}</p>` : ""}
      ${!a.closed && nextK === "dack" ? `<p class="cgc-script"><small>${T("Prossimo passo: premi DSC ACK, poi rispondi a voce sul 16:", "Next step: press DSC ACK, then reply by voice on 16:")}</small> ${esc(SCRIPT.voice(a))}</p>` : ""}
    </article>`; }).join("");
  el.querySelectorAll("[data-step]").forEach(b => b.onclick = () => { const [i, k] = b.dataset.step.split(":"); step(+i, k); });
}

const pwTag = (pw, ch) => !pw ? "" : pw === 25 && LOWCH.includes(+ch) ? `<b class="bad" title="${T("Su questo canale di solito basta 1 W", "1 W is usually enough on this channel")}">25 W ⚠</b>` : pw + " W";
function drawBoats() {
  const list = Object.values(st.boats).sort((a, b) => (b.status === "DISTRESS") - (a.status === "DISTRESS") || (b.online - a.online) || a.name.localeCompare(b.name));
  const nb = $("#nboats"); if (nb) nb.textContent = `(${list.filter(b => b.online).length})`;
  $("#p-boats").innerHTML = list.length ? `<div class="tscroll"><table class="cgc-tb"><thead><tr><th></th><th>VESSEL</th><th>MMSI</th><th>CH</th><th>PWR</th><th>POSITION</th><th>LAST</th><th>APP</th></tr></thead><tbody>
    ${list.map(b => { const s = !b.online ? "LOST" : b.status; return `<tr class="${st.sel === b.mmsi ? "sel" : ""} ${s.toLowerCase()}" data-sel="${esc(b.mmsi)}" tabindex="0">
      <td><span class="cgc-st ${s.toLowerCase()}">${s === "OK" ? "●" : s}</span></td><td><b>${esc(b.name)}</b>${b.muted ? ` <span class="cgc-st urgency">MUTED</span>` : ""}${b.dw ? ` <span class="mute small">DW</span>` : ""}${b.flags.length ? ` <span class="bad" title="${esc(b.flags.join(" · "))}">⚑${b.flags.length}</span>` : ""}</td><td class="mono">${esc(b.mmsi)}</td>
      <td class="mono">${b.ch ? chName(+b.ch) : "–"}</td><td>${pwTag(b.pw, b.ch) || "–"}</td><td class="mono small">${esc(b.dpos || b.pos)}</td><td class="mono">${esc(b.heard || "–")}</td><td class="small">${b.ver ? "v" + b.ver + (b.on === false ? " · OFF" : "") : `<span class="mute" title="${T("App vecchia: duplex, SEELONCE e blocchi non arrivano", "Old app: duplex, SEELONCE and mute do not reach it")}">${T("vecchia?", "old?")}</span>`}</td></tr>`; }).join("")}
    </tbody></table></div>${selBoat() ? `<div class="cgc-row"><span class="small mute">${esc(selBoat().name)}:</span><button class="cgc-btn" id="btest">TEST CALL</button><button class="cgc-btn" id="bmute">${selBoat().muted ? "UNMUTE TX" : "MUTE TX"}</button><button class="cgc-btn ghost" id="bkick">${T("Togli dalla stanza", "Remove from room")}</button></div>` : ""}${list.some(b => b.flags.length) ? `<p class="small mute">⚑ = ${T("segnalazioni per il debriefing (passa sopra per leggerle, sono anche nella stampa)", "debrief flags (hover to read them; they are also in the printout)")}</p>` : ""}`
    : `<p class="mute small">${T("Nessuna barca ancora. Gli allievi entrano da Radio → 🌐 Online con il codice", "No boats yet. Students join from Radio → 🌐 Online with the code")} <b>${esc(cfg.room)}</b>.</p>`;
  const bt = $("#btest"); if (bt) { bt.onclick = cmdTest; $("#bmute").onclick = cmdMute; $("#bkick").onclick = cmdKick; }
  root.querySelectorAll("[data-sel]").forEach(r => { r.onclick = () => { st.sel = st.sel === r.dataset.sel ? null : r.dataset.sel; up("boats"); up("chart"); up("radio"); }; r.onkeydown = e => { if (e.key === "Enter") r.onclick(); }; });
}

function drawChart() {
  const pts = Object.values(st.boats).map(b => ({ b, p: deg(b.dpos || b.pos) })).filter(x => x.p);
  let la0 = 50.62, la1 = 50.86, lo0 = -1.40, lo1 = -0.95;
  pts.forEach(({ p }) => { la0 = Math.min(la0, p[0] - .05); la1 = Math.max(la1, p[0] + .05); lo0 = Math.min(lo0, p[1] - .07); lo1 = Math.max(lo1, p[1] + .07); });
  const W = 600, H = 380, k = Math.cos((la0 + la1) / 2 * Math.PI / 180);
  const s = Math.min(W / ((lo1 - lo0) * k), H / (la1 - la0));
  const X = lo => (lo - lo0) * k * s + (W - (lo1 - lo0) * k * s) / 2, Y = la => H - ((la - la0) * s + (H - (la1 - la0) * s) / 2);
  const nm = s / 60;   // pixel per miglio
  let grid = "";
  for (let la = Math.ceil(la0 * 12) / 12; la < la1; la += 1 / 12) grid += `<line x1="0" x2="${W}" y1="${Y(la)}" y2="${Y(la)}"/><text x="4" y="${Y(la) - 3}">${Math.floor(la)}°${pad(Math.round((la % 1) * 60) % 60)}'N</text>`;
  for (let lo = Math.ceil(lo0 * 12) / 12; lo < lo1; lo += 1 / 12) { const a = -lo; grid += `<line y1="0" y2="${H}" x1="${X(lo)}" x2="${X(lo)}"/><text x="${X(lo) + 3}" y="${H - 4}">${String(Math.floor(a + 1e-9)).padStart(3, "0")}°${pad(Math.round((a % 1) * 60) % 60)}'W</text>`; }
  const cx = W / 2, cy = 18;
  $("#p-chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="cgc-svg" role="img" aria-label="${T("Carta con le barche", "Chart with the boats")}">
    <rect width="${W}" height="${H}" class="sea"/><g class="grid">${grid}</g>
    ${pts.map(({ b, p }) => `<circle class="ring ${b.status.toLowerCase()}" cx="${X(p[1])}" cy="${Y(p[0])}" r="${(b.pw === 25 ? 25 : 8) * nm}"/>`).join("")}
    <g class="tower"><path d="M${cx - 7} ${cy + 12} L${cx} ${cy - 8} L${cx + 7} ${cy + 12} Z"/><text x="${cx + 12}" y="${cy + 6}">${esc(cfg.name)} · ${esc(cfg.mname)}</text></g>
    ${pts.map(({ b, p }) => `<g class="boat ${!b.online ? "lost" : b.status.toLowerCase()} ${st.sel === b.mmsi ? "sel" : ""}" data-csel="${esc(b.mmsi)}"><circle cx="${X(p[1])}" cy="${Y(p[0])}" r="${st.sel === b.mmsi ? 8 : 6}"/><text x="${X(p[1]) + 10}" y="${Y(p[0]) + 4}">${esc(b.name)}${b.ch ? " · " + chName(+b.ch) : ""}</text></g>`).join("")}
    <g class="scale"><line x1="${W - 20 - 5 * nm}" x2="${W - 20}" y1="${H - 22}" y2="${H - 22}"/><text x="${W - 20 - 5 * nm}" y="${H - 28}">5 NM</text></g>
  </svg>`;
  root.querySelectorAll("[data-csel]").forEach(g => g.onclick = () => { st.sel = g.dataset.csel; up("boats"); up("chart"); up("radio"); });
}

/* la radio si costruisce una volta; poi si aggiornano solo stati, luci e testi */
function buildRadio() {
  const opts = (sel, arr) => arr.map(c => `<option value="${c}" ${c === sel ? "selected" : ""}>${chName(c)}${DUPLEX.has(c) ? " (duplex)" : ""}</option>`).join("");
  $("#p-radio").innerHTML = `<h3>COAST STATION RADIO <span class="mute small">VHF-DSC · Class A</span></h3>
    <div class="cgc-rxbank">${CHS.map(c => `<button class="cgc-rx" data-mon="${c}" title="${T("tocca per ascoltare o escludere", "tap to monitor or mute")}"><i class="led"></i>${chName(c)}${DUPLEX.has(c) ? "<sup>D</sup>" : ""}</button>`).join("")}</div>
    <div class="cgc-row small"><button class="cgc-chip" id="monall">${T("Ascolta tutti", "Monitor all")}</button><button class="cgc-chip" id="mon16">${T("Solo 16", "16 only")}</button>
      <label>VOL <input type="range" id="cvol" min="1" max="10" value="${st.vol}"></label></div>
    <div class="cgc-lcd" id="clcd" aria-live="polite"></div>
    <div class="cgc-row"><label>TX CH <select id="ctx">${opts(st.txch, CHS)}</select></label>
      <span class="cgc-quick">${[16, 67, 80, 72].map(c => `<button class="cgc-chip" data-q="${c}">${chName(c)}</button>`).join("")}</span></div>
    <button class="cgc-ptt" id="cptt"></button>
    <p class="small mute" id="dxhint"></p>
    <h4>DSC</h4>
    <div class="cgc-dsc">
      <div class="cgc-target" id="ctarget"></div>
      <div class="cgc-row"><label>CAT <select id="ccat">${CATS.map(c => `<option ${c === st.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label>WORK CH <select id="cwch">${opts(st.wch, CHS.filter(c => c !== 16))}</select></label></div>
      <div class="cgc-row"><button class="cgc-btn" id="dind">INDIVIDUAL</button><button class="cgc-btn" id="dpos">POS REQUEST</button><button class="cgc-btn" id="dgrp">GROUP · FLOTILLA</button><button class="cgc-btn" id="dtest">TEST</button></div>
      <div class="cgc-row"><button class="cgc-btn y" data-all="SAFETY">ALL SHIPS · SAFETY</button><button class="cgc-btn o" data-all="URGENCY">ALL SHIPS · URGENCY</button></div>
    </div>`;
  root.querySelectorAll("[data-mon]").forEach(b => b.onclick = () => { const c = +b.dataset.mon; if (c === 16) return note(T("Il 16 resta sempre in ascolto.", "Channel 16 is always monitored.")); st.mon.has(c) ? st.mon.delete(c) : st.mon.add(c); up("radio"); });
  $("#monall").onclick = () => { st.mon = new Set(CHS); up("radio"); };
  $("#mon16").onclick = () => { st.mon = new Set([16]); up("radio"); };
  $("#cvol").oninput = e => { st.vol = +e.target.value; };
  $("#ctx").onchange = e => setTx(+e.target.value);
  root.querySelectorAll("[data-q]").forEach(b => b.onclick = () => setTx(+b.dataset.q));
  $("#ccat").onchange = e => { st.cat = e.target.value; };
  $("#cwch").onchange = e => { st.wch = +e.target.value; };
  $("#dind").onclick = cmdCall; $("#dpos").onclick = cmdPos; $("#dgrp").onclick = cmdGroup; $("#dtest").onclick = cmdTest;
  root.querySelectorAll("[data-all]").forEach(b => b.onclick = () => cmdAll(b.dataset.all));
  const p = $("#cptt");
  p.addEventListener("pointerdown", e => { e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (x) {} pttDown(); });
  p.addEventListener("contextmenu", e => e.preventDefault());
  p.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pttDown(); } });
  p.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") pttUp(); });
  /* come sulla radio: solo il rilascio vero chiude la trasmissione */
  if (!cgGlobal) {
    cgGlobal = true;
    const upF = () => { if (cgHeld) pttUp(); };
    document.addEventListener("pointerup", upF, true); document.addEventListener("mouseup", upF, true);
    document.addEventListener("touchend", e => { if (!e.touches.length) upF(); }, true);
    window.addEventListener("blur", upF); document.addEventListener("visibilitychange", () => { if (document.hidden) upF(); });
  }
}
function drawRadio() {
  if (!$("#cptt")) return;
  const now = Date.now(), id = ID(), dx = DUPLEX.has(st.txch);
  root.querySelectorAll("[data-mon]").forEach(b => { const c = +b.dataset.mon; b.classList.toggle("on", st.mon.has(c)); b.classList.toggle("act", now - (st.act[c] || 0) < 4000 || !!(st.rx && +st.rx.ch === c)); b.classList.toggle("tx", st.tx && st.txch === c); });
  const sel = $("#ctx"); if (sel && +sel.value !== st.txch) sel.value = st.txch;
  root.querySelectorAll("[data-q]").forEach(b => b.classList.toggle("on", +b.dataset.q === st.txch));
  const p = $("#cptt");
  p.className = "cgc-ptt" + (st.tx ? " tx" : "") + (st.as === "marina" ? " m" : "");
  p.innerHTML = st.tx ? `● TRANSMITTING · CH ${chName(st.txch)} · ${esc(id.name)} <small>${Math.floor((now - st.txAt) / 1000)} s</small>` : `🎙 PTT · CH ${chName(st.txch)} · ${esc(id.name)} <small>${T("tieni premuto per parlare", "hold to talk")}</small>`;
  $("#dxhint").textContent = dx ? T(`CH ${chName(st.txch)} duplex: la console continua ad ascoltare mentre trasmetti; tra barche questo canale non funziona.`, `CH ${chName(st.txch)} duplex: the console keeps listening while you transmit; between boats this channel does not work.`)
    : T(`CH ${chName(st.txch)} simplex: mentre trasmetti non ricevi su questo canale.`, `CH ${chName(st.txch)} simplex: while you transmit you do not receive on this channel.`);
  $("#clcd").innerHTML = st.rx ? `🔊 RX <b>${esc(st.rx.name)}</b> · CH ${chName(+st.rx.ch)}${queue.length ? ` · +${queue.length} ${T("in coda", "queued")}` : ""}` : `<span>${esc(id.name)} · ${esc(id.mmsi)}</span> <span class="mute">· ${T("in ascolto", "monitoring")}: ${[...st.mon].sort((a, b) => a - b).map(chName).join(" ")}</span>`;
  const b = selBoat();
  $("#ctarget").innerHTML = b ? `→ <b>${esc(b.name)}</b> <span class="mono">${esc(b.mmsi)}</span> · ${T("da", "from")} ${esc(id.name)}` : `<span class="mute">${T("Tocca una barca nell'elenco o sulla carta per chiamarla.", "Tap a boat in the list or on the chart to call it.")}</span>`;
}

function drawLog() {
  const el = $("#p-log"); if (!el) return;
  const f = st.lf || "all";
  const show = st.log.filter(e => f === "all" || (f === "dsc" && /DSC/.test(e.type)) || (f === "voice" && /VOICE/.test(e.type)) || (f === "hot" && e.hot)).slice(0, 200);
  const top = el.scrollTop;
  el.innerHTML = show.map(e => `<li class="${e.tx ? "tx" : ""} ${e.hot ? "hot" : ""} ${/DSC/.test(e.type) ? "dsc" : ""} ${/VOICE/.test(e.type) ? "voice" : ""}">
    <span class="mono t">${esc(e.utc)}</span><span class="mono c">${e.ch ? chName(+e.ch) : ""}</span><span class="ty">${esc(e.type)}</span>
    <span class="tt"><b>${esc(e.from || "")}</b>${e.to ? " → " + esc(e.to) : ""} · ${esc(e.txt || "")}${e.warn ? ` <span class="bad">⚠ ${esc(e.warn)}</span>` : ""}${e.msg ? ` <button class="lk" data-play="${e.id}">▶ ${T("ascolta", "play")}</button>` : ""}${e.ackable ? ` <button class="cgc-chip on" data-ack="${e.id}">ACK · CH ${chName(+e.ackable.wch)}</button>` : ""}</span></li>`).join("") || `<li class="mute">${T("Ancora nessun traffico.", "No traffic yet.")}</li>`;
  el.scrollTop = top;
  el.querySelectorAll("[data-play]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.play); if (e && e.msg) { queue.unshift(e.msg); next(); } });
  el.querySelectorAll("[data-ack]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.ack); if (e && e.ackable) cmdAck(e); });
}

function render(main) {
  root = main;
  const def = { room: "", name: "COASTGUARD", mmsi: "002470001", mname: "MARINA", mmmsi: "002470002" };
  try { cfg = Object.assign(def, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { cfg = def; }
  if (!Online.ready()) { root.innerHTML = `<section class="band"><p>${T("La radio online non è configurata.", "The online radio is not set up.")}</p></section>`; return; }
  if (st && st.on) mount(); else form();
}
return { render };
})();
