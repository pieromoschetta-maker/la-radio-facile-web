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

let root, cfg, st = null, actx = null, queue = [], busy = false, busyT = 0, tick = null, saveT = null;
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
/* le navi di scenario (finte) parlano dalla loro posizione e a 25 W: gli allievi le sentono secondo la portata */
const fakeOf = () => st.as.startsWith("fake:") && st.boats[st.as.slice(5)];
const ID = () => { const f = fakeOf(); return f ? { name: f.name, mmsi: f.mmsi } : st.as === "marina" ? { name: cfg.mname, mmsi: cfg.mmmsi } : { name: cfg.name, mmsi: cfg.mmsi }; };
const idExtra = () => { const f = fakeOf(); return f ? { from: f.mmsi, name: f.name, pos: f.pos, pw: 25 } : st.as === "marina" ? { from: cfg.mmmsi, name: cfg.mname } : {}; };
const CG_VER = 38;   // da aggiornare insieme a sw.js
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
  Object.values(st.boats).forEach(b => { if (b.online && !b.fake && !here.has(b.mmsi)) { b.online = false; logE({ type: "NET", from: b.name, txt: T("uscita dalla stanza o connessione persa", "left the room or lost the connection") }); } });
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
      if (b && toMe && (m.cat === "URGENCY" || m.cat === "SAFETY")) priAlert(m, b, m.cat);
      else if (b && m.cat === "URGENCY" && b.status !== "DISTRESS") b.status = "URGENCY";
      { const e = logE({ type: "DSC IND", ch: 70, from, to, txt: `${m.cat} · WORK CH ${chName(+m.wch)}`, ackable: toMe ? { to: m.from, wch: m.wch, as: m.to } : null });
        if (toMe) { st.calls = (st.calls || []).filter(c => c.from !== m.from); st.calls.unshift({ id: e.id, from: m.from, name: from, to, cat: m.cat, wch: m.wch, t: utc().slice(0, 5) }); up("alerts"); } }
      break;
    case "ack": if (toMe) SND.ack(); logE({ type: "DSC ACK", ch: 70, from, to, txt: `ABLE · CH ${chName(+m.wch)}` }); break;
    case "all":
      SND.all(); if (b && (m.cat === "URGENCY" || m.cat === "SAFETY")) priAlert(m, b, m.cat);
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
  const m = queue.shift(); busy = true; busyT = Date.now() + ((+m.dur || 20) + 8) * 1000; st.rx = { name: m.name || m.from, ch: m.ch }; up("radio");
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
  st.calls = (st.calls || []).filter(c => c.id !== e.id); up("alerts");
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
  uvoice: a => `PAN PAN, ${x3(a.name)}, THIS IS ${x3(cfg.name)}, RECEIVED PAN PAN. OVER.`,
  silence: () => `MAYDAY, ALL STATIONS ALL STATIONS ALL STATIONS, THIS IS ${cfg.name}, SEELONCE MAYDAY.`,
  relay: a => `MAYDAY RELAY ×3, ALL STATIONS ×3, THIS IS ${x3(cfg.name)}. MAYDAY ${a.name}, MMSI ${a.from}, POSITION ${a.pos}, ${a.nature}. ALL VESSELS IN THE AREA KEEP A SHARP LOOKOUT AND REPORT TO ${cfg.name}. OVER.`,
  feenee: a => `MAYDAY, ALL STATIONS ×3, THIS IS ${x3(cfg.name)}, ${hhmm()} UTC, ${a.name}, SEELONCE FEENEE.`
};
const STEPS = [["rx", "DSC RX"], ["dack", "DSC ACK"], ["voice", "RECEIVED MAYDAY"], ["silence", "SEELONCE MAYDAY"], ["relay", "MAYDAY RELAY"], ["feenee", "SEELONCE FEENEE"]];
/* URGENCY (PAN PAN) e SAFETY (SÉCURITÉ): scheda come il distress, con i loro passi */
const USTEPS = [["rx", "DSC RX"], ["listen", "LISTEN CH 16"], ["uvoice", "RECEIVED PAN PAN"], ["uclose", "CLOSE"]];
const SSTEPS = [["rx", "DSC RX"], ["listen", "LISTEN CH 16"], ["uclose", "CLOSE"]];
const stepsOf = a => a.kind === "urgency" ? USTEPS : a.kind === "safety" ? SSTEPS : STEPS;
function priAlert(m, b, cat) {
  const kind = cat === "URGENCY" ? "urgency" : "safety", from = m.name || m.from;
  const open = st.alerts.find(a => a.from === m.from && a.kind === kind && !a.closed);
  if (open) { open.n = (open.n || 1) + 1; open.wch = m.wch || open.wch; }
  else st.alerts.unshift({ kind, from: m.from, name: from, nature: cat, pos: m.pos || "", wch: m.wch, n: 1, steps: { rx: utc() }, t0: Date.now() });
  if (b && b.status !== "DISTRESS" && (kind === "urgency" || b.status !== "URGENCY")) b.status = kind.toUpperCase();
  up("alerts"); up("boats");
}
function step(i, k) {
  const a = st.alerts[i]; if (!a || a.steps[k]) return;
  setRole("cg");
  if (k === "dack") { dsc({ kind: "dack", about: a.from, aboutName: a.name }); SND.ack(); setTx(16);
    logE({ type: "TX DSC DACK", ch: 70, from: cfg.name, to: a.name, txt: T("Distress acknowledgement via DSC. Ora a voce sul 16: «RECEIVED MAYDAY»", "Distress acknowledgement by DSC. Now by voice on 16: «RECEIVED MAYDAY»"), tx: true, hot: true }); }
  if (k === "relay") { dsc({ kind: "all", cat: "DISTRESS RELAY", about: a.from, aboutName: a.name, nature: a.nature, pos: a.pos }); SND.all(); setTx(16);
    logE({ type: "TX DSC RELAY", ch: 70, from: cfg.name, to: "ALL SHIPS", txt: `DISTRESS RELAY · ${a.name} · ${a.nature} · ${a.pos}`, tx: true, hot: true }); }
  if (k === "silence") { st.sil = { about: a.from }; Online.api.ctl({ k: "seelonce", on: true, word: "MAYDAY", about: a.from, aboutName: a.name }); }
  if (k === "feenee") { st.sil = null; Online.api.ctl({ k: "seelonce", on: false, word: "FEENEE", about: a.from, aboutName: a.name }); }
  if (SCRIPT[k]) { setTx(16); st.say = { text: SCRIPT[k](a), until: Date.now() + 90000 }; note(T("Ora tieni premuto il PTT sul 16 e leggi la frase sopra il PTT.", "Now hold the PTT on 16 and read the words above the PTT.")); logE({ type: "VOICE SCRIPT", ch: 16, from: cfg.name, to: k === "voice" || k === "uvoice" ? a.name : "ALL STATIONS", txt: SCRIPT[k](a), tx: true, hot: true }); }
  a.steps[k] = utc();
  if (k === "listen") { setTx(16); st.mon.add(16); }
  if (k === "feenee" || k === "uclose") { a.closed = true; a.closedAt = Date.now(); const b = st.boats[a.from]; if (b && (k === "feenee" || b.status !== "DISTRESS")) { b.status = "OK"; b.dpos = ""; } }
  up("alerts"); up("boats"); up("chart"); up("radio");
}

/* ---- ruolo, canale, avvisi, timer ---- */
function setRole(r) { if (!(r === "cg" || r === "marina" || (r.startsWith("fake:") && st.boats[r.slice(5)])) || st.as === r) return; st.as = r; setTx(r === "marina" ? 80 : 16); up("top"); up("radio"); }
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
  cgHeld = false; if (!st || !st.tx) return; st.tx = false; if (st.say && Date.now() - st.txAt > 1500) st.say = null;
  Online.api.stopRec(false, st.txch, Object.assign(idExtra(), { role: st.as }));
  up("radio"); setTimeout(next, 300);
}
function sent(v) { if (!st) return; logE({ type: "TX VOICE", ch: v.ch, from: v.name || ID().name, txt: `${v.dur} s${v.ok ? "" : " · NOT SENT"}`, warn: v.silent ? T("microfono muto: le barche non sentono niente", "microphone silent: the boats hear nothing") : "", msg: v.ok ? { audio: v.audio, mime: v.mime, pcm: v.pcm, rate: v.rate, name: v.name || ID().name, ch: v.ch, dur: v.dur, from: v.from || cfg.mmsi, pos: v.pos || "", pw: v.pw || 25 } : null, tx: true }); }

/* ---- salva / stampa il giornale ---- */
function csv() {
  const rows = [["UTC", "CH", "FROM", "TO", "TYPE", "TEXT", "NOTE"]].concat(st.log.slice().reverse().map(e => [e.utc, e.ch ? chName(+e.ch) : "", e.from || "", e.to || "", e.type, e.txt || "", e.warn || ""]),
    Object.values(st.boats).filter(b => !b.fake).map(b => ["", "", b.name, "", "EVALUATION", evalText(b.mmsi), b.flags.join(" · ")]));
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
    ${boats.length ? `<h2>${T("Note per il debriefing", "Debrief notes")}</h2><ul>${boats.filter(b => !b.fake).map(b => `<li><b>${esc(b.name)}</b> ${esc(b.mmsi)}: ${b.flags.length ? esc(b.flags.join(" · ")) : T("nessuna segnalazione automatica", "no automatic flags")}</li>`).join("")}</ul><p>${T("Le valutazioni si stampano a parte, una scheda per barca (scheda EVALUATION).", "Evaluations print separately, one sheet per vessel (EVALUATION tab).")}</p>` : ""}`;
  document.body.classList.add("cgprinting"); window.print(); setTimeout(() => document.body.classList.remove("cgprinting"), 500);
}

/* ---- PDF semplice (A4, Helvetica) fatto qui, senza librerie: una pagina per barca ---- */
const W1252 = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "™": 153 };
const pdfTxt = t => String(t == null ? "" : t).replace(/[✓✔]/g, "OK").replace(/[✗✘]/g, "NO").replace(/×/g, "x").replace(/[⚠⚑]/g, "!")
  .split("").map(c => { const k = c.charCodeAt(0); if (W1252[c]) return String.fromCharCode(W1252[c]); if (k < 32) return " "; return k < 256 ? c : "?"; }).join("")
  .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
function pdfWrap(t, size, width) {   // a capo secondo la larghezza (stima per Helvetica)
  const max = Math.max(8, Math.floor(width / (size * 0.5))), out = [];
  String(t || "").split(/\n/).forEach(par => { let line = ""; par.split(/\s+/).forEach(w => { if ((line + " " + w).trim().length > max) { if (line) out.push(line); line = w; } else line = (line + " " + w).trim(); }); out.push(line); });
  return out;
}
function makePdf(pages) {   // pages: array di liste di comandi {t, x, y, size, bold} o {line:[x1,y1,x2,y2]} o {rect:[x,y,w,h], fill}
  const objs = [], add = o => { objs.push(o); return objs.length; };
  const cat = add(""), pagesId = add(""), f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"), f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const kids = pages.map(cmds => {
    const body = cmds.map(c => c.line ? `0.6 G 0.6 w ${c.line[0]} ${c.line[1]} m ${c.line[2]} ${c.line[3]} l S` : c.rect ? `${c.fill || "0.93"} g ${c.rect.join(" ")} re f 0 g`
      : `BT /${c.bold ? "F2" : "F1"} ${c.size || 10} Tf ${c.x} ${c.y} Td (${pdfTxt(c.t)}) Tj ET`).join("\n");
    const cs = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cs} 0 R >>`);
  });
  objs[cat - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + " 0 R").join(" ")}] /Count ${kids.length} >>`;
  let out = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R >>\nstartxref\n${x}\n%%EOF`;
  const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return new Blob([bytes], { type: "application/pdf" });
}
function evalPage(b) {
  const e = (st.ev && st.ev[b.mmsi]) || { c: {}, note: "" }, c = [], L = 50, R = 545; let y = 790;
  const txt = (t, x, size, bold) => c.push({ t, x, y, size, bold });
  txt(T("SCHEDA DI VALUTAZIONE SRC", "SRC EVALUATION SHEET"), L, 16, true); y -= 20;
  txt(`${b.name} · MMSI ${b.mmsi}`, L, 13, true); y -= 16;
  txt(`${T("Stanza", "Room")} ${cfg.room} · ${new Date().toISOString().slice(0, 10)} · ${T("Stazione costiera", "Coast station")} ${cfg.name} ${cfg.mmsi} · ${T("tempo", "time")} ${tmr()}`, L, 9); y -= 22;
  c.push({ rect: [L, y - 4, R - L, 16] }); txt(T("Voce", "Item"), L + 4, 9, true); txt(T("Che cosa si guarda", "What is checked"), L + 130, 9, true); txt(T("Esito", "Result"), R - 44, 9, true); y -= 18;
  const M = { 1: "OK", 2: "NO", 0: "-" };
  EVAL().forEach(([k, l, d]) => { const lines = pdfWrap(d, 9, 300); const h = Math.max(1, lines.length) * 12 + 6;
    txt(l, L + 4, 9, true); lines.forEach((ln, i) => c.push({ t: ln, x: L + 130, y: y - i * 12, size: 9 })); txt(M[e.c[k] || 0], R - 40, 10, true);
    y -= h; c.push({ line: [L, y + 8, R, y + 8] }); });
  const n = v => EVAL().filter(([k]) => (e.c[k] || 0) === v).length;
  y -= 10; txt(`OK ${n(1)} · NO ${n(2)} · - ${n(0)}`, L, 11, true); y -= 22;
  txt(T("Segnalazioni automatiche", "Automatic flags") + ":", L, 10, true); y -= 14;
  pdfWrap(b.flags.length ? b.flags.join(" · ") : T("nessuna", "none"), 9, R - L).forEach(ln => { txt(ln, L, 9); y -= 12; }); y -= 10;
  txt(T("Note per il debriefing", "Debrief notes") + ":", L, 10, true); y -= 14;
  pdfWrap(e.note || "", 10, R - L).slice(0, 18).forEach(ln => { txt(ln, L, 10); y -= 13; });
  y = Math.min(y - 30, 130); c.push({ line: [L, y, L + 200, y] }); c.push({ line: [R - 200, y, R, y] }); y -= 12;
  txt(T("Istruttore", "Instructor"), L, 9); txt(T("Allievo", "Student"), R - 200, 9);
  y = 40; txt("Marine Radio Made Easy", L, 8);
  return c;
}
function savePdfs(which) {
  const boats = Object.values(st.boats).filter(b => !b.fake && (which === "all" || b.mmsi === which));
  const day = new Date().toISOString().slice(0, 10);
  boats.forEach((b, i) => setTimeout(() => {
    const name = `evaluation-${cfg.room}-${day}-${b.name.replace(/\W+/g, "_")}.pdf`, blob = makePdf([evalPage(b)]);
    try { const f = new File([blob], name, { type: "application/pdf" }); if (boats.length === 1 && navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: name }).catch(() => {}); return; } } catch (e) {}
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }, i * 700));
  note(T(`${boats.length} PDF salvat${boats.length > 1 ? "i" : "o"} nei Download (uno per barca).`, `${boats.length} PDF saved in Downloads (one per vessel).`));
}

/* scheda di valutazione: una pagina per allievo/radio, separata dal giornale */
function printEval(which, save) {
  const boats = Object.values(st.boats).filter(b => !b.fake && (which === "all" || b.mmsi === which));
  if (!boats.length) return;
  let p = document.getElementById("cgprint"); if (!p) { p = document.createElement("div"); p.id = "cgprint"; document.body.appendChild(p); }
  const day = new Date().toISOString().slice(0, 10);
  p.innerHTML = boats.map(b => {
    const e = (st.ev && st.ev[b.mmsi]) || { c: {}, note: "" };
    const mine = st.log.filter(x => x.from === b.name || x.to === b.name || x.from === b.mmsi);
    const n = v => EVAL().filter(([k]) => (e.c[k] || 0) === v).length;
    return `<section class="evs">
      <h1>${T("SCHEDA DI VALUTAZIONE", "EVALUATION SHEET")} · ${esc(b.name)} · MMSI ${esc(b.mmsi)}</h1>
      <p>${T("Stanza", "Room")} ${esc(cfg.room)} · ${day} · ${T("Stazione costiera", "Coast station")} ${esc(cfg.name)} ${esc(cfg.mmsi)} · ${T("tempo esercitazione", "exercise time")} ${tmr()}</p>
      <table><thead><tr><th>${T("Voce", "Item")}</th><th>${T("Che cosa si guarda", "What is checked")}</th><th style="width:60px">${T("Esito", "Result")}</th></tr></thead><tbody>
      ${EVAL().map(([k, l, d]) => `<tr><td><b>${l}</b></td><td>${esc(d)}</td><td style="text-align:center;font-size:15px">${MARK[e.c[k] || 0]}</td></tr>`).join("")}</tbody></table>
      <p><b>✓ ${n(1)}</b> · <b>✗ ${n(2)}</b> · – ${n(0)} · ${T("messaggi nel giornale", "log entries")}: ${mine.length} (DSC ${mine.filter(x => /DSC/.test(x.type)).length} · ${T("voce", "voice")} ${mine.filter(x => /VOICE/.test(x.type) && x.type !== "VOICE SCRIPT").length})</p>
      <p><b>${T("Segnalazioni automatiche", "Automatic flags")}:</b> ${b.flags.length ? esc(b.flags.join(" · ")) : T("nessuna", "none")}</p>
      <p><b>${T("Note per il debriefing", "Debrief notes")}:</b><br>${e.note ? esc(e.note).replace(/\n/g, "<br>") : "&nbsp;"}</p>
      <p class="sig">${T("Istruttore", "Instructor")} ____________________ &nbsp;&nbsp; ${T("Allievo", "Student")} ____________________</p>
    </section>`; }).join("");
  /* la scheda si apre in una pagina a parte (una pagina A4 per barca): da lì si stampa o si salva in PDF,
     così nella stampa non finisce mai il resto della console né il giornale */
  const css = "body{font:12px/1.4 Arial,sans-serif;color:#000;margin:0}@page{size:A4;margin:14mm}h1{font-size:16px;margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}.evs{break-after:page;page-break-after:always}.evs:last-child{break-after:auto;page-break-after:auto}.sig{margin-top:30px}.bar{font:14px Arial;background:#0b4f6c;color:#fff;padding:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar button{font:600 14px Arial;padding:8px 14px;border-radius:8px;border:0;cursor:pointer}@media print{.bar{display:none}}@media screen{.evs{max-width:190mm;margin:16px auto;padding:14mm;box-shadow:0 0 0 1px #ccc}}";
  const name = `evaluation-${cfg.room}-${day}-${which === "all" ? "all" : boats[0].name.replace(/\W+/g, "_")}`;
  const sheets = p.innerHTML; p.innerHTML = "";
  const file = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title><style>${css}</style></head><body>${sheets}</body></html>`;
  const bar = `<div class="bar"><b>${boats.length} ${T(boats.length > 1 ? "schede" : "scheda", boats.length > 1 ? "sheets" : "sheet")}</b><button onclick="print()">🖨 ${T("Stampa / Salva PDF", "Print / Save PDF")}</button><span>${T("Nella finestra di stampa scegli «Salva come PDF» per tenere il file.", "In the print dialog choose «Save as PDF» to keep the file.")}</span></div>`;
  if (save) {
    const blob = new Blob([file], { type: "text/html" }), fname = name + ".html";
    try { const f = new File([blob], fname, { type: "text/html" }); if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ files: [f], title: fname }).catch(() => {}); return; } } catch (e) {}
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); note(T("Scheda salvata nei Download: ", "Sheet saved in Downloads: ") + fname); return;
  }
  const w = window.open("", "_blank");
  if (w && w.document) { w.document.open(); w.document.write(file.replace("<body>", "<body>" + bar)); w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 400); return; }
  p.innerHTML = sheets; document.body.classList.add("cgprinting"); window.print(); setTimeout(() => { document.body.classList.remove("cgprinting"); p.innerHTML = ""; }, 1500);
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
  st = fresh(); st.log = loadLog(); st.ev = loadJ(evKey(), {}); st.cart = loadJ("src-cg-cart", []); st.seq = st.log.reduce((m, e) => Math.max(m, e.id || 0), 0);
  const mySt = st;
  try {
    await Online.join(room, name, mmsi, s => {
      if (!st || st !== mySt) return;
      if (s.status === "on" || s.status === "reconnecting") { st.link = s.status; syncPeers(s.peers); up("top"); up("boats"); up("chart"); }
      else if (s.status === "off") stop();
      else if (s.status === "err") { stop(); if (root.isConnected) form(s.msg || T("Connessione persa. Riprova.", "Connection lost. Try again.")); }
    }, { netIn, setNet: () => {}, level: v => { const i = document.getElementById("cvu"); if (i) i.style.width = Math.min(100, Math.round(v * 140)) + "%"; }, toast: t => note(t), lcd: t => logE({ type: "ERR", from: "RX", txt: t }), release: pttUp, held: () => cgHeld, pos: () => "", pw: () => 25, audioCtx: ctx, sent }, "cg", { stations: [[mname, mmmsi, "marina"]], ver: 2 });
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
      <section class="cgc-pan cgc-log"><h3 class="cgc-tabs" role="tablist"><button class="cgc-tab on" data-tab="log" role="tab">RADIO LOG</button><button class="cgc-tab" data-tab="scen" role="tab">SCENARIOS</button><button class="cgc-tab" data-tab="eval" role="tab">EVALUATION</button>
        <span class="cgc-lf" id="lf"><button class="cgc-chip on" data-lf="all">ALL</button><button class="cgc-chip" data-lf="dsc">DSC</button><button class="cgc-chip" data-lf="voice">VOICE</button><button class="cgc-chip" data-lf="hot">DISTRESS</button></span></h3>
        <ol class="cgc-loglist" id="p-log"></ol><div id="p-scen" hidden></div><div id="p-eval" hidden></div></section>
    </div></section>`;
  buildRadio();
  root.querySelectorAll("[data-tab]").forEach(bn => bn.onclick = () => { st.tab = bn.dataset.tab; root.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("on", x === bn));
    $("#p-log").hidden = st.tab !== "log"; $("#lf").hidden = st.tab !== "log"; $("#p-scen").hidden = st.tab !== "scen"; $("#p-eval").hidden = st.tab !== "eval"; up(st.tab); });
  root.querySelectorAll("[data-lf]").forEach(bn => bn.onclick = () => { st.lf = bn.dataset.lf; root.querySelectorAll("[data-lf]").forEach(x => x.classList.toggle("on", x === bn)); up("log"); });
  ["top", "alerts", "boats", "chart", "radio", "log", "scen", "eval"].forEach(up);
  clearInterval(tick);
  tick = setInterval(() => {
    if (!st) return;
    if (!root.isConnected || !$("#p-top")) return;          // su un'altra pagina: la console resta collegata in sottofondo
    if (busy && Date.now() > busyT) { busy = false; st.rx = null; Online.api.stopPlay(); next(); }   // una voce rimasta appesa non blocca le successive
    if (!busy && queue.length) next();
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
  if (d.has("scen")) drawScen();
  if (d.has("eval")) drawEval();
  document.title = st.alerts.some(a => !a.kind && !a.closed && !a.steps.dack) ? "🚨 DISTRESS · " + cfg.name : T("Console stazione costiera", "Coast station console");
}

function drawTop() {
  const boats = Object.values(st.boats).filter(b => b.online).length;
  $("#p-top").innerHTML = `
    <div class="cgc-id">
      <div class="cgc-roles" role="tablist" aria-label="${T("Trasmetti come", "Transmit as")}">
        <button class="cgc-role ${st.as === "cg" ? "on" : ""}" data-role="cg" role="tab" aria-selected="${st.as === "cg"}"><b>${esc(cfg.name)}</b><small>COASTGUARD · ${esc(cfg.mmsi)}</small></button>
        <button class="cgc-role m ${st.as === "marina" ? "on" : ""}" data-role="marina" role="tab" aria-selected="${st.as === "marina"}"><b>${esc(cfg.mname)}</b><small>MARINA · ${esc(cfg.mmmsi)}</small></button>
        ${Object.values(st.boats).filter(b => b.fake).map(b => `<button class="cgc-role f ${st.as === "fake:" + b.mmsi ? "on" : ""}" data-role="fake:${esc(b.mmsi)}" role="tab"><b>${esc(b.name)}</b><small>SCENARIO · ${esc(b.mmsi)}</small></button>`).join("")}
      </div>
      <div class="cgc-meta"><span class="led ${st.link === "on" ? "g" : "r"}"></span> ${T("Stanza", "Room")} <b>${esc(cfg.room)}</b> · ${boats} ${boats === 1 ? T("barca", "boat") : T("barche", "boats")} · <b id="clk">${utc()} UTC</b></div>
    </div>
    <div class="cgc-tools">
      <span class="cgc-timer">⏱ <b id="tmr">${tmr()}</b> <button class="cgc-chip" id="tgo" aria-label="timer">${st.timer.run ? "■" : "▶"}</button><button class="cgc-chip" id="tz" aria-label="reset timer">↺</button></span>
      <button class="cgc-btn" id="cexp">⬇ ${T("Salva giornale", "Save log")}</button>
      <button class="cgc-btn" id="cprn">🖨 ${T("Stampa", "Print")}</button><span class="small mute" title="${T("Versione della console", "Console version")}">v${CG_VER}</span>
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
    st.log = []; st.alerts = []; st.calls = []; Object.keys(st.boats).forEach(k => { const b = st.boats[k]; if (!b.online) delete st.boats[k]; else { b.flags = []; b.status = "OK"; b.dpos = ""; } });
    saveLog(); ["alerts", "boats", "chart", "log"].forEach(up);
  };
  $("#cexit").onclick = () => { Online.leave(); stop(); form(); };
}

const age = a => { const s = Math.floor(((a.closed ? a.closedAt : Date.now()) - a.t0) / 1000); return `+${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
function drawAlerts() {
  const el = $("#p-alerts"); if (!el) return;
  const sig = JSON.stringify([st.alerts.map(a => [a.kind, a.from, a.n, a.nature, a.pos, a.closed, a.steps]), (st.calls || []).map(c => c.id), st.log.filter(e => e.ackable).length, st.as, st.alerts.filter(a => !a.closed || Date.now() - a.closedAt < 600000).length]);
  if (el.dataset.sig === sig) return; el.dataset.sig = sig;
  const list = st.alerts.filter(a => !a.closed || Date.now() - a.closedAt < 600000);
  el.innerHTML = list.map(a => {
    const i = st.alerts.indexOf(a), SS = stepsOf(a), nextK = (SS.find(([k]) => !a.steps[k] && k !== "relay") || [])[0];
    const pri = a.kind === "urgency" || a.kind === "safety";
    const title = a.kind === "urgency" ? "URGENCY · PAN PAN" : a.kind === "safety" ? "SAFETY · SÉCURITÉ" : "DISTRESS";
    const info = pri ? `${esc(a.from)}${a.wch ? " · WORK CH " + chName(+a.wch) : " · CH 16"}${a.pos ? " · " + esc(a.pos) : ""}${a.n > 1 ? ` · ×${a.n}` : ""}` : `${esc(a.from)} · ${esc(a.nature)} · ${esc(a.pos)}${a.n > 1 ? ` · ×${a.n}` : ""}`;
    const hint = pri && !a.closed ? (nextK === "listen" ? T("Ascolta il messaggio a voce che segue sul 16 (o sul canale indicato).", "Listen to the voice message that follows on 16 (or on the channel given).")
      : nextK === "uvoice" ? T("Se serve, rispondi a voce (PTT):", "If needed, reply by voice (PTT):") + " " + SCRIPT.uvoice(a) : nextK === "uclose" ? T("Quando il traffico è finito, chiudi la scheda.", "When the traffic is over, close the card.") : "") : "";
    return `<article class="cgc-al ${a.kind || ""} ${a.closed ? "closed" : a.steps.dack || (pri && a.steps.listen) ? "acked" : "hot"}">
      <div class="cgc-alh"><b>${a.closed ? "✓ " : a.kind === "safety" ? "⚠ " : a.kind === "urgency" ? "📣 " : "🚨 "}${title} · ${esc(a.name)}</b> <span>${info}</span> <span class="cgc-age mono" data-age="${i}">${age(a)}</span></div>
      ${hint ? `<p class="cgc-script"><small>${esc(hint)}</small></p>` : ""}
      <ol class="cgc-steps">${SS.map(([k, l]) => `<li class="${a.steps[k] ? "ok" : k === nextK ? "now" : ""}">${a.steps[k] ? `<span>✓ ${l}</span><small>${a.steps[k]}</small>`
        : a.closed || k === "rx" ? `<span>${l}</span>` : `<button data-step="${i}:${k}">${l}</button>`}</li>`).join("")}</ol>
      ${!pri && !a.closed && nextK && SCRIPT[nextK] ? `<p class="cgc-script"><small>${nextK === "voice" ? T("Dopo il DSC ACK, a voce sul 16 (PTT):", "After the DSC ACK, by voice on 16 (PTT):") : T("Poi a voce sul 16 (PTT):", "Then by voice on 16 (PTT):")}</small> ${esc(SCRIPT[nextK](a))}</p>` : ""}
      ${!pri && !a.closed && nextK === "dack" ? `<p class="cgc-script"><small>${T("Prossimo passo: premi DSC ACK, poi rispondi a voce sul 16:", "Next step: press DSC ACK, then reply by voice on 16:")}</small> ${esc(SCRIPT.voice(a))}</p>` : ""}
    </article>`; }).join("");
  /* chiamate DSC individuali alla Coastguard o alla Marina: scheda in evidenza con il tasto ACK */
  const calls = (st.calls || []).filter(c => { const e = st.log.find(x => x.id === c.id); return e && e.ackable; });
  el.insertAdjacentHTML("afterbegin", calls.map(c => `<article class="cgc-al call"><div class="cgc-alh"><b>📞 DSC CALL · ${esc(c.name)} → ${esc(c.to)}</b> <span>${esc(c.from)} · ${esc(c.cat)} · WORK CH ${chName(+c.wch)} · ${esc(c.t)} UTC</span></div>
    <div class="cgc-row"><button class="cgc-btn g" data-cack="${c.id}">ACK · ABLE CH ${chName(+c.wch)}</button><button class="cgc-btn ghost" data-cx="${c.id}">${T("Ignora", "Dismiss")}</button>
    <span class="small mute">${T("Dopo l'ACK la radio della console passa al CH", "After the ACK the console radio moves to CH")} ${chName(+c.wch)}: ${T("parla col PTT", "talk with the PTT")}.</span></div></article>`).join(""));
  el.querySelectorAll("[data-cack]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.cack); if (e && e.ackable) cmdAck(e); up("log"); });
  el.querySelectorAll("[data-cx]").forEach(b => b.onclick = () => { st.calls = st.calls.filter(c => c.id !== +b.dataset.cx); up("alerts"); });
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
    <div class="cgc-say" id="csay" hidden></div>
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
  const sy = $("#csay"), say = st.say && now < st.say.until ? st.say : null;
  if (sy) { sy.hidden = !say; if (say && sy.dataset.t !== say.text) { sy.dataset.t = say.text; sy.innerHTML = `🎙 ${T("Tieni premuto il PTT sul CH 16 e leggi:", "Hold the PTT on CH 16 and read:")}<b>${esc(say.text)}</b>`; } }
  const p = $("#cptt");
  p.className = "cgc-ptt" + (st.tx ? " tx" : "") + (say && !st.tx ? " say" : "") + (st.as === "marina" ? " m" : "") + (fakeOf() ? " f" : "");
  p.innerHTML = st.tx ? `● TRANSMITTING · CH ${chName(st.txch)} · ${esc(id.name)} <small>${Math.floor((now - st.txAt) / 1000)} s</small><span class="cgc-vu"><i id="cvu"></i></span>` : `🎙 PTT · CH ${chName(st.txch)} · ${esc(id.name)} <small>${T("tieni premuto per parlare", "hold to talk")}</small>`;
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
    <span class="tt"><b>${esc(e.from || "")}</b>${e.to ? " → " + esc(e.to) : ""} · ${esc(e.txt || "")}${e.warn ? ` <span class="bad">⚠ ${esc(e.warn)}</span>` : ""}${e.msg ? ` <button class="lk" data-play="${e.id}">▶ ${T("ascolta", "play")}</button>` : ""}${e.msg && e.tx ? ` <button class="lk" data-keep="${e.id}" title="${T("Tieni nel registratore degli scenari", "Keep in the scenario clip cart")}">⭐ ${T("tieni", "keep")}</button>` : ""}${e.ackable ? ` <button class="cgc-chip on" data-ack="${e.id}">ACK · CH ${chName(+e.ackable.wch)}</button>` : ""}</span></li>`).join("") || `<li class="mute">${T("Ancora nessun traffico.", "No traffic yet.")}</li>`;
  el.scrollTop = top;
  el.querySelectorAll("[data-play]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.play); if (e && e.msg) { queue.unshift(e.msg); next(); } });
  el.querySelectorAll("[data-keep]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.keep); if (e && e.msg) keepClip(e.msg); });
  el.querySelectorAll("[data-ack]").forEach(b => b.onclick = () => { const e = st.log.find(x => x.id === +b.dataset.ack); if (e && e.ackable) cmdAck(e); });
}

/* ---- SCENARI: navi finte, registratore di messaggi, NAVTEX ---- */
const loadJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
const saveJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const FAKE_NAMES = ["SEA WITCH", "BLUE HORIZON", "MORNING STAR", "SILVER GULL", "OCEAN SPIRIT", "NORTHERN LIGHT", "WAVE DANCER", "SOLENT BREEZE"];
const NATURES = ["UNDESIGNATED", "FIRE", "FLOODING", "COLLISION", "GROUNDING", "LISTING", "SINKING", "DISABLED", "ABANDONING", "MOB"];
const rnd = n => Math.floor(Math.random() * n);
const rndPos = () => `50°${pad(40 + rnd(9))}.${rnd(10)}N 001°${pad(rnd(20))}.${rnd(10)}W`;
const NAVTEX = () => [
  [T("Avviso di burrasca", "Gale warning"), `ZCZC KB${pad(1 + rnd(99))}\n${utc().slice(0, 5).replace(":", "")} UTC\nGALE WARNING\nWIGHT PORTLAND: SOUTHWEST GALE FORCE 8 EXPECTED SOON.\nNNNN`],
  [T("Avviso ai naviganti", "Navigational warning"), `ZCZC KA${pad(1 + rnd(99))}\nNAVIGATIONAL WARNING\nLARGE CONTAINER ADRIFT IN POSITION ${rndPos()}.\nVESSELS IN THE AREA KEEP A SHARP LOOKOUT.\nNNNN`],
  [T("Previsioni", "Weather forecast"), `ZCZC KE${pad(1 + rnd(99))}\nWEATHER FORECAST NEXT 24 HOURS\nWIND SOUTHWEST 4 OR 5, INCREASING 6 LATER.\nSEA STATE MODERATE. RAIN LATER. VISIBILITY GOOD, BECOMING MODERATE.\nNNNN`],
  [T("Ricerca e soccorso", "Search and rescue"), `ZCZC KD${pad(1 + rnd(99))}\nSAR INFORMATION\nPERSON IN WATER REPORTED NEAR ${rndPos()}.\nVESSELS IN THE AREA KEEP A SHARP LOOKOUT AND REPORT TO ${cfg.name}.\nNNNN`]
];
function addFake() {
  const name = ($("#fname").value || "").toUpperCase().replace(/[^A-Z0-9 -]/g, "").trim(), mmsi = ($("#fmmsi").value || "").trim(), pos = ($("#fpos").value || "").trim().toUpperCase();
  if (!name) return note(T("Scrivi il nome della nave di scenario.", "Type the scenario vessel's name."));
  if (!/^[2-7]\d{8}$/.test(mmsi)) return note(T("MMSI di nave: 9 cifre, la prima da 2 a 7.", "Ship MMSI: 9 digits, the first from 2 to 7."));
  if (!deg(pos)) return note(T("Posizione come 50°44.3N 001°08.2W.", "Position like 50°44.3N 001°08.2W."));
  if (st.boats[mmsi] && !st.boats[mmsi].fake) return note(T("Questo MMSI è di una barca degli allievi.", "This MMSI belongs to a student boat."));
  st.boats[mmsi] = { mmsi, name, pos, ch: 16, pw: 25, heard: "", status: "OK", online: true, flags: [], fake: true };
  logE({ type: "SCENARIO", from: name, txt: T(`nave di scenario in ${pos}`, `scenario vessel at ${pos}`) });
  ["top", "boats", "chart", "scen"].forEach(up);
}
function fakeDsc(mmsi, o) {
  const f = st.boats[mmsi]; if (!f) return;
  const m = Object.assign({ from: f.mmsi, name: f.name, pos: f.pos, pw: 25 }, o);
  Online.api.dsc(m);
  if (o.kind === "distress") { netIn(Object.assign({ type: "dsc" }, m)); st.log[0].type = "SCEN DISTRESS"; up("log"); }   // la console non riceve i propri messaggi: l'allarme lo creo qui
  else { f.heard = utc().slice(0, 5); if (o.cat === "URGENCY") f.status = "URGENCY"; logE({ type: "SCEN DSC ALL", ch: 70, from: f.name, to: "ALL SHIPS", txt: `${o.cat} · CH 16`, tx: true }); up("boats"); up("chart"); }
}
function keepClip(m) {
  st.cart.unshift({ id: Date.now(), name: m.name, from: m.from, pos: m.pos || "", pw: m.pw || 25, ch: m.ch, mime: m.mime, audio: m.audio, pcm: m.pcm, rate: m.rate, dur: m.dur, t: utc().slice(0, 5) });
  st.cart = st.cart.slice(0, 10);
  if (!saveJ("src-cg-cart", st.cart)) { st.cart = st.cart.slice(0, 4); saveJ("src-cg-cart", st.cart); note(T("Memoria piena: tengo solo gli ultimi messaggi.", "Storage full: only the latest clips are kept.")); }
  else note(T("Messaggio tenuto nel registratore (Scenari).", "Clip kept in the clip cart (Scenarios)."));
  up("scen");
}
function sendClip(c) {
  Online.api.voice({ ch: c.ch, mime: c.mime, audio: c.audio, pcm: c.pcm, rate: c.rate, dur: c.dur, from: c.from, name: c.name, pos: c.pos, pw: c.pw || 25 }).then(r => note(r === "ok" ? T(`Messaggio inviato di nuovo come ${c.name} sul CH ${chName(+c.ch)}`, `Clip sent again as ${c.name} on CH ${chName(+c.ch)}`) : "NOT SENT: " + r));
  logE({ type: "SCEN VOICE", ch: c.ch, from: c.name, txt: `${c.dur} s · ${T("dal registratore", "from the clip cart")}`, msg: c, tx: true });
  st.act[c.ch] = Date.now(); up("radio");
}
function drawScen() {
  const el = $("#p-scen"); if (!el) return;
  const fakes = Object.values(st.boats).filter(b => b.fake);
  const nx = NAVTEX();
  el.innerHTML = `<div class="cgc-scen">
    <div class="cgc-box"><h4>${T("1 · Navi di scenario", "1 · Scenario vessels")}</h4>
      <p class="small mute">${T("Navi inventate che gli allievi sentono dalla loro posizione (25 W). Da qui mandi il DSC; per parlare come loro scegli la nave in alto e usa il PTT.", "Invented vessels the students hear from their position (25 W). Send their DSC from here; to talk as them, pick the vessel at the top and use the PTT.")}</p>
      <div class="cgc-row"><label>NAME <input id="fname" value="${esc(FAKE_NAMES.find(n => !fakes.some(f => f.name === n)) || "SEA WITCH")}" maxlength="14"></label>
        <label>MMSI <input id="fmmsi" class="mono" value="232${String(rnd(1e6)).padStart(6, "0")}" maxlength="9" inputmode="numeric"></label>
        <label>POS <input id="fpos" class="mono" value="${rndPos()}" size="20"></label><button class="cgc-chip" id="frnd" title="random">🎲</button><button class="cgc-btn" id="fadd">+ ${T("Aggiungi", "Add")}</button></div>
      ${fakes.map(f => `<div class="cgc-fake"><b>${esc(f.name)}</b> <span class="mono small">${esc(f.mmsi)} · ${esc(f.pos)}</span>
        <div class="cgc-row"><select data-fnat="${esc(f.mmsi)}">${NATURES.map(n => `<option>${n}</option>`).join("")}</select>
        <button class="cgc-btn r" data-fd="${esc(f.mmsi)}">DSC DISTRESS</button><button class="cgc-btn o" data-fa="${esc(f.mmsi)}:URGENCY">DSC URGENCY</button><button class="cgc-btn y" data-fa="${esc(f.mmsi)}:SAFETY">DSC SAFETY</button>
        <button class="cgc-btn" data-ftalk="${esc(f.mmsi)}">🎙 ${T("Parla come", "Talk as")} ${esc(f.name)}</button><button class="cgc-btn ghost" data-fdel="${esc(f.mmsi)}">✕</button></div></div>`).join("")}
    </div>
    <div class="cgc-box"><h4>${T("2 · Registratore di messaggi", "2 · Clip cart")}</h4>
      <p class="small mute">${T("Registra una volta (per esempio il Mayday a voce di una nave di scenario), poi premi ⭐ tieni nel giornale: qui lo rimandi quando vuoi, a ogni lezione.", "Record once (for example a scenario vessel's spoken Mayday), then press ⭐ keep in the log: from here you send it again whenever you like, at every lesson.")}</p>
      ${st.cart.length ? `<ol class="cgc-cart">${st.cart.map((c, i) => `<li><span><b>${esc(c.name)}</b> · CH ${chName(+c.ch)} · ${esc(c.dur)} s <span class="mute small">${esc(c.t)}</span></span>
        <span><button class="cgc-chip" data-cprev="${i}">▶</button><button class="cgc-btn" data-csend="${i}">📡 ${T("Trasmetti", "Transmit")}</button><button class="cgc-chip" data-cdel="${i}">✕</button></span></li>`).join("")}</ol>` : `<p class="small mute">${T("Ancora nessun messaggio tenuto.", "No clips kept yet.")}</p>`}
    </div>
    <div class="cgc-box"><h4>3 · NAVTEX</h4>
      <p class="small mute">${T("Compare come una stampa NAVTEX sullo schermo di tutti gli allievi con la nuova app.", "It appears as a NAVTEX printout on the screen of every student with the new app.")}</p>
      <div class="cgc-row">${nx.map((x, i) => `<button class="cgc-chip" data-nx="${i}">${esc(x[0])}</button>`).join("")}</div>
      <textarea id="nxt" class="mono" rows="5">${esc(nx[0][1])}</textarea>
      <div class="cgc-row"><button class="cgc-btn" id="nxsend">📠 ${T("Invia NAVTEX", "Send NAVTEX")}</button></div>
    </div></div>`;
  $("#frnd").onclick = () => { $("#fpos").value = rndPos(); };
  $("#fadd").onclick = addFake;
  el.querySelectorAll("[data-fd]").forEach(b => b.onclick = () => fakeDsc(b.dataset.fd, { kind: "distress", nature: el.querySelector(`[data-fnat="${b.dataset.fd}"]`).value }));
  el.querySelectorAll("[data-fa]").forEach(b => b.onclick = () => { const [m, cat] = b.dataset.fa.split(":"); fakeDsc(m, { kind: "all", cat }); });
  el.querySelectorAll("[data-ftalk]").forEach(b => b.onclick = () => setRole("fake:" + b.dataset.ftalk));
  el.querySelectorAll("[data-fdel]").forEach(b => b.onclick = () => { const m = b.dataset.fdel; if (st.as === "fake:" + m) setRole("cg"); delete st.boats[m]; if (st.sel === m) st.sel = null; ["top", "boats", "chart", "scen", "radio"].forEach(up); });
  el.querySelectorAll("[data-cprev]").forEach(b => b.onclick = () => { const c = st.cart[+b.dataset.cprev]; if (c) { queue.unshift(c); next(); } });
  el.querySelectorAll("[data-csend]").forEach(b => b.onclick = () => { const c = st.cart[+b.dataset.csend]; if (c) sendClip(c); });
  el.querySelectorAll("[data-cdel]").forEach(b => b.onclick = () => { st.cart.splice(+b.dataset.cdel, 1); saveJ("src-cg-cart", st.cart); up("scen"); });
  el.querySelectorAll("[data-nx]").forEach(b => b.onclick = () => { $("#nxt").value = NAVTEX()[+b.dataset.nx][1]; });
  $("#nxsend").onclick = () => { const t = $("#nxt").value.trim().toUpperCase(); if (!t) return; const id = (t.match(/ZCZC\s+(\w+)/) || [])[1] || "";
    Online.api.ctl({ k: "navtex", id, text: t.slice(0, 900) }); logE({ type: "NAVTEX", ch: "", from: cfg.name, to: "ALL", txt: t.replace(/\n/g, " / "), tx: true }); note(T("NAVTEX inviato.", "NAVTEX sent.")); };
}

/* ---- VALUTAZIONE per allievo ---- */
const evKey = () => `src-cg-eval-${cfg.room}-${new Date().toISOString().slice(0, 10)}`;
const EVAL = () => [
  ["listen", "LISTEN FIRST", T("Ascolta prima di trasmettere", "Listens before transmitting")],
  ["chpw", "CHANNEL & POWER", T("Canale e potenza giusti (1 W quando basta)", "Right channel and power (1 W when enough)")],
  ["call", "CALLING", T("Chiamata: nome ×3, THIS IS ×3, OVER", "Call: name ×3, THIS IS ×3, OVER")],
  ["prio", "PRIORITY", T("MAYDAY, PAN PAN o SÉCURITÉ giusto", "Right MAYDAY, PAN PAN or SÉCURITÉ")],
  ["dsc", "DSC FIRST", T("Allerta DSC prima della voce, categoria giusta", "DSC alert before voice, right category")],
  ["mirp", "MIRPDANIO", T("Messaggio di soccorso completo e nell'ordine", "Distress message complete and in order")],
  ["phon", "PHONETICS", T("Alfabeto fonetico e numeri", "Phonetic alphabet and numbers")],
  ["pro", "PROWORDS", T("OVER / OUT, ROGER, SAY AGAIN, CORRECTION…", "OVER / OUT, ROGER, SAY AGAIN, CORRECTION…")],
  ["disc", "DISCIPLINE", T("Messaggi brevi, rispetta il silenzio", "Short messages, keeps silence")]
];
const MARK = { 1: "✓", 2: "✗", 0: "–" };
function evalText(mmsi) { const e = st.ev && st.ev[mmsi]; if (!e) return ""; const parts = EVAL().filter(([k]) => e.c && e.c[k]).map(([k, l]) => `${l} ${MARK[e.c[k]]}`); if (e.note) parts.push(e.note); return parts.join(" · "); }
function drawEval() {
  const el = $("#p-eval"); if (!el) return;
  const boats = Object.values(st.boats).filter(b => !b.fake);
  if (!boats.length) { el.innerHTML = `<p class="small mute">${T("Nessuna barca da valutare.", "No boats to evaluate.")}</p>`; return; }
  const cur = boats.find(b => b.mmsi === st.evSel) || boats.find(b => b.mmsi === st.sel) || boats[0]; st.evSel = cur.mmsi;
  const e = st.ev[cur.mmsi] || (st.ev[cur.mmsi] = { c: {}, note: "" });
  el.innerHTML = `<div class="cgc-row">${boats.map(b => `<button class="cgc-chip ${b === cur ? "on" : ""}" data-evs="${esc(b.mmsi)}">${esc(b.name)}</button>`).join("")}</div>
    <table class="cgc-tb cgc-ev"><tbody>${EVAL().map(([k, l, d]) => `<tr><td><b>${l}</b><br><span class="small mute">${esc(d)}</span></td>
      <td class="nw">${[1, 2, 0].map(v => `<button class="cgc-mark m${v} ${(e.c[k] || 0) === v ? "on" : ""}" data-ev="${k}:${v}">${MARK[v]}</button>`).join("")}</td></tr>`).join("")}</tbody></table>
    <p class="small"><b>${T("Segnalazioni automatiche", "Automatic flags")}:</b> ${cur.flags.length ? esc(cur.flags.join(" · ")) : T("nessuna", "none")}</p>
    <label class="small mute">${T("Note per il debriefing", "Debrief notes")}<textarea id="evnote" rows="3">${esc(e.note)}</textarea></label>
    <div class="cgc-row"><button class="cgc-btn" id="evpr">🖨 ${T("Stampa la scheda di", "Print the sheet of")} ${esc(cur.name)}</button><button class="cgc-btn" id="evsv">⬇ PDF ${T("di", "of")} ${esc(cur.name)}</button></div>
    <div class="cgc-row"><button class="cgc-btn ghost" id="evpra">🖨 ${T("Stampa tutte (una pagina per barca)", "Print all (one page per vessel)")}</button><button class="cgc-btn ghost" id="evsva">⬇ ${T("PDF di tutte (uno per barca)", "PDF of all (one per vessel)")}</button></div>
    <p class="small mute">${T("Una pagina sola per barca, senza il giornale radio. «PDF» salva nei Download un file PDF per ogni barca, pronto da stampare o mandare.", "One page per vessel, without the radio log. «PDF» saves one PDF file per vessel in Downloads, ready to print or send.")}</p>`;
  el.querySelectorAll("[data-evs]").forEach(b => b.onclick = () => { st.evSel = b.dataset.evs; up("eval"); });
  $("#evpr").onclick = () => printEval(cur.mmsi); $("#evpra").onclick = () => printEval("all"); $("#evsv").onclick = () => savePdfs(cur.mmsi); $("#evsva").onclick = () => savePdfs("all");
  el.querySelectorAll("[data-ev]").forEach(b => b.onclick = () => { const [k, v] = b.dataset.ev.split(":"); e.c[k] = +v; saveJ(evKey(), st.ev); up("eval"); });
  $("#evnote").oninput = ev => { e.note = ev.target.value; clearTimeout(st.evT); st.evT = setTimeout(() => saveJ(evKey(), st.ev), 500); };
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
