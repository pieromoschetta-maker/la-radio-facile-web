/* Simulatore di radio VHF-DSC Classe D con missioni d'esercizio. */
window.Radio = (() => {
const CH = []; for (let i = 1; i <= 28; i++) CH.push(i); for (let i = 60; i <= 88; i++) if (i !== 70) CH.push(i);
const pad = n => String(n).padStart(2, "0");
const NATURES = ["UNDESIGNATED","FIRE/EXPLOSION","FLOODING","COLLISION","GROUNDING","CAPSIZING","SINKING","ADRIFT","ABANDONING","PIRACY","MOB"];
const CONTACTS = [["SPY","235899987"],["ROSE","235004112"]];
/* rubrica DSC: le voci d'esempio restano, quelle dell'utente si salvano sul telefono */
const DKEY = "src-radio-dir-v1";
let myDir = { ind:[], grp:[] };
try { myDir = Object.assign(myDir, JSON.parse(localStorage.getItem(DKEY) || "{}")); } catch (e) {}
const saveDir = () => { try { localStorage.setItem(DKEY, JSON.stringify(myDir)); } catch (e) {} };
const IND = () => { const b = CONTACTS.concat(myDir.ind), seen = new Set(b.map(c => c[1])); return b.concat(net ? net.peers().filter(c => !seen.has(c[1])) : []); }, GRP = () => GROUPS.concat(myDir.grp);
const COAST = [["SOLENT CG","002320011"]];
let log = [];
const addLog = t => { log.unshift((s.utc || "--:--") + " " + t); log = log.slice(0, 12); };
const POS = { SPY:["50°46.9N","001°08.1W"], ROSE:["50°44.2N","001°15.6W"] }; // posizioni di esempio nel Solent
const GROUPS = [["FLOTTIGLIA","024712345"]];
const NOISE = 3; // livello del fruscio: lo squelch giusto è 3–5

const MISSIONS = [
  { id:"setup", t:"Prepara la radio per uscire in mare",
    d:"Accendi, regola volume e squelch, ascolto sul 16 in alta potenza.",
    goals:[
      ["Accendi la radio (ON/OFF)", s => s.on],
      ["Volume ben udibile: almeno 4", s => s.on && s.vol >= 4],
      ["Squelch appena sopra il fruscio (3–5)", s => s.on && s.sql >= NOISE && s.sql <= 5],
      ["Canale 16", s => s.on && s.ch === 16],
      ["Alta potenza 25 W (H/L)", s => s.on && s.hi]] },
  { id:"marina", t:"Chiama la marina sul canale 80",
    d:"Sei in porto e chiedi un ormeggio a Haven Marina. Ricorda: in porto si usa la bassa potenza.",
    goals:[
      ["Canale 80", s => s.on && s.ch === 80],
      ["Bassa potenza 1 W", s => s.on && !s.hi],
      ["Premi il PTT e scegli cosa dire", (s,f) => f.has("say")]],
    say:{ when:s => s.on && s.ch === 80 && !s.hi,
      opts:["Haven Marina, this is Hideaway, over.","All stations, all stations, all stations, this is Hideaway, request a berth.","Hello Haven Marina, do you copy? Over and out."], c:0,
      why:"Chiami la stazione per nome, ti identifichi con «this is» e chiudi con «over»." } },
  { id:"dw", t:"Dual Watch sul 72",
    d:"Navighi con un amico: lavorate sul 72 a bassa potenza, ma vuoi continuare ad ascoltare il 16.",
    goals:[
      ["Canale 72", s => s.on && s.ch === 72],
      ["Bassa potenza", s => s.on && !s.hi],
      ["Dual Watch attivo (DW)", s => s.on && s.dw]] },
  { id:"dscind", t:"Chiamata DSC individuale a SPY",
    d:"Chiama SPY via DSC, in routine, proponendo il canale 72. Poi parla a voce sul 72.",
    goals:[
      ["MENU → DSC CALL → INDIVIDUAL → SPY", (s,f) => f.has("ind-SPY")],
      ["Categoria ROUTINE, canale 72, invio con ENTER", (s,f) => f.has("ind-SPY-ROUTINE-72")],
      ["SPY accetta: la radio passa sul 72", (s,f) => f.has("ack-ind") && s.ch === 72],
      ["Premi il PTT e scegli cosa dire", (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 72 && f.has("ack-ind"),
      opts:["Spy, this is Hideaway on channel 72, over.","Mayday, Mayday, Mayday, this is Hideaway.","Spy, Spy, Spy, radio check, out."], c:0,
      why:"Dopo l'accettazione parli sul canale scelto, nominando la stazione chiamata e te stesso." } },
  { id:"group", t:"Chiamata di gruppo alla flottiglia",
    d:"Sei il capo flottiglia: chiama via DSC tutte le barche del gruppo e proponi il canale 06.",
    goals:[
      ["MENU → DSC CALL → GROUP → FLOTTIGLIA", (s,f) => f.has("grp")],
      ["Categoria ROUTINE, canale 06, invio con ENTER", (s,f) => f.has("grp-ROUTINE-6")]] },
  { id:"pos", t:"Chiedi la posizione a un'altra barca",
    d:"Il tuo amico su SPY naviga vicino a te ma non lo vedi. Con il DSC chiedi la sua posizione: la sua radio risponde da sola, senza parlare.",
    goals:[
      ["Accendi la radio", s => s.on],
      ["MENU → DSC CALL → POSITION REQUEST → SPY", (s,f) => f.has("pos-SPY")],
      ["Ricevi la posizione di SPY sul display", (s,f) => f.has("pos-reply")]] },
  { id:"rubrica", t:"Aggiungi una barca alla rubrica",
    d:"Esci in flottiglia con la barca ALBA, MMSI 247123456. Inseriscila nella rubrica DSC: MENU → DSC SETUP → INDIVIDUAL DIR → + ADD NEW. Scegli le lettere con ▲▼, passa alla successiva con ▶, conferma con ENTER.",
    goals:[
      ["Accendi la radio", s => s.on],
      ["Salva ALBA con MMSI 247123456", (s,f) => f.has("dir-ALBA-247123456")],
      ["Chiama ALBA con una chiamata individuale", (s,f) => [...f].some(x => x.startsWith("ind-ALBA-"))]] },
  { id:"test", t:"Test call alla Guardia Costiera",
    d:"Vuoi controllare che il DSC funzioni. Non si preme mai DISTRESS per prova: si fa una TEST CALL alla stazione costiera.",
    goals:[
      ["Accendi la radio", s => s.on],
      ["MENU → DSC CALL → TEST CALL → SOLENT CG", (s,f) => f.has("test")],
      ["Ricevi il TEST ACK", (s,f) => f.has("test-ack")]] },
  { id:"fire", t:"Allerta di soccorso: incendio",
    d:"Fuoco nel vano motore, non riesci a spegnerlo. Invia l'allerta DSC con la natura giusta, poi il Mayday a voce.",
    goals:[
      ["MENU → DISTRESS NATURE → FIRE/EXPLOSION", s => s.nature === "FIRE/EXPLOSION"],
      ["Solleva la protezione e tieni premuto DISTRESS 5 secondi", (s,f) => f.has("distress")],
      ["Attendi la conferma (DSC acknowledgement)", (s,f) => f.has("ack-distress")],
      ["Canale 16, alta potenza", s => s.on && s.ch === 16 && s.hi],
      ["Premi il PTT e scegli come inizi", (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("distress"),
      opts:["MAYDAY, MAYDAY, MAYDAY. This is HIDEAWAY, HIDEAWAY, HIDEAWAY. Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero…",
            "PAN PAN, PAN PAN, PAN PAN. All stations, all stations, all stations. This is HIDEAWAY…",
            "MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY. This is HIDEAWAY…"], c:0,
      why:"MIRPDANIO: Mayday ×3, nome ×3, call sign e MMSI, poi Repetition, Position, Distress, Assistance, Number, Information, Over." } },
  { id:"panpan", t:"Pan Pan: avaria al motore",
    d:"Motore fermo, deriva lenta, nessun pericolo immediato. Annuncio DSC di urgenza a tutte le navi, poi la voce.",
    goals:[
      ["Alta potenza", s => s.on && s.hi],
      ["MENU → DSC CALL → ALL SHIPS → URGENCY → ENTER", (s,f) => f.has("all-URGENCY")],
      ["Canale 16", s => s.on && s.ch === 16],
      ["Premi il PTT e scegli come inizi", (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("all-URGENCY"),
      opts:["PAN PAN, PAN PAN, PAN PAN. All stations, all stations, all stations. This is HIDEAWAY, HIDEAWAY, HIDEAWAY…",
            "MAYDAY, MAYDAY, MAYDAY. This is HIDEAWAY…",
            "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ. All stations…"], c:0,
      why:"Urgente ma non immediato: PAN PAN ×3, All stations ×3, This is ×3." } },
  { id:"securite", t:"Sécurité: container alla deriva",
    d:"Avvisti un container verde alla deriva. Annuncio DSC di sicurezza, poi il messaggio a voce.",
    goals:[
      ["MENU → DSC CALL → ALL SHIPS → SAFETY → ENTER", (s,f) => f.has("all-SAFETY")],
      ["Canale 16, alta potenza", s => s.on && s.ch === 16 && s.hi],
      ["Premi il PTT e scegli come chiudi", (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && f.has("all-SAFETY"),
      opts:["… Drifting green container marked TR567. Ships in the vicinity, keep a sharp lookout. Out.",
            "… Drifting green container marked TR567. We require immediate assistance. Over.",
            "… Drifting green container marked TR567. Over and out."], c:0,
      why:"Il Sécurité finisce con OUT: non aspetti risposta." } },
  { id:"false", t:"Falso allarme!", start:"false",
    d:"Hai appena premuto DISTRESS per errore: l'allerta è partita. Cancellala come si deve.",
    goals:[
      ["Spegni subito la radio (ON/OFF)", (s,f) => f.has("off-after-distress")],
      ["Riaccendi", (s,f) => f.has("off-after-distress") && s.on],
      ["Canale 16, alta potenza", s => s.on && s.ch === 16 && s.hi],
      ["Premi il PTT e cancella a voce", (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("off-after-distress"),
      opts:["All stations ×3, this is BROADSWORD ×3, call sign, MMSI. Cancel my distress alert. I say again, cancel my distress alert. Sent in error at 1230 local time. Out.",
            "Nessuna chiamata: se spengo la radio basta così.",
            "PAN PAN ×3, all stations ×3, this is BROADSWORD: false alarm, over."], c:0,
      why:"Spegni, riaccendi sul 16 in alta potenza e cancella a voce, dando nome, call sign e MMSI. Si chiude con Out." } }
];

let net = null; /* radio online (js/online.js) */
let s, flags, mission, timers = [], hold = null, ctx = null, noise = null, el, mel, sayOpen = false, onDone = () => {};

function fresh() {
  s = { on:false, vol:2, sql:0, ch:16, prev:16, hi:false, dw:false, menu:null, cover:false, alert:null, edit:null, nature:"UNDESIGNATED", msg:"", tx:false, utc:"" };
  flags = new Set(); sayOpen = false;
  timers.forEach(clearTimeout); timers = [];
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const ev = f => { flags.add(f); };

/* ---- audio: fruscio quando lo squelch è aperto ---- */
function audio() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nbuf = b;
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .6;
      noise = ctx.createGain(); noise.gain.value = 0;
      src.connect(f); f.connect(noise); noise.connect(ctx.destination); src.start();
    }
    if (ctx.state === "suspended") ctx.resume();
  } catch (e) { ctx = null; }
}
let nbuf = null;
/* fruscio breve (coda di squelch) e scatto del tasto PTT, come una radio vera */
function crack(dur, vol, freq = 1800, q = .6) {
  audio(); if (!ctx || !nbuf) return;
  const t = ctx.currentTime + .005, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = nbuf; src.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t, Math.random()); src.stop(t + dur + .02);
}
const hiss = () => s.on && s.sql < NOISE && !s.tx;
/* ---- suoni DSC: ogni tipo di chiamata ha il suo ---- */
function tones(seq, type = "square", vol = .09) {
  audio(); if (!ctx) return;
  let t = ctx.currentTime + .02;
  seq.forEach(([f, d, gap = 0]) => {
    if (f) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.setValueAtTime(vol, t + d - .02); g.gain.linearRampToValueAtTime(0, t + d);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + .02);
    }
    t += d + gap;
  });
}
const rep = (pat, n) => Array.from({ length: n }, () => pat).flat();
const SND = {
  pttDown:  () => { crack(.035, .5, 3500, 1.2); tones([[140, .03]], "triangle", .12); },   // scatto meccanico del tasto
  pttUp:    () => { tones([[120, .025]], "triangle", .1); setTimeout(() => crack(.28, .22 * (s.vol / 10 + .3)), 30); }, // rilascio + coda di squelch «kssh»
  click:    () => tones([[2200, .025]], "sine", .05),
  tick:     () => tones([[1000, .07]], "square", .06),
  distress: () => tones(rep([[2100, .25], [1300, .25]], 6)),                 // allarme bitonale, come le radio vere
  dack:     () => tones(rep([[1500, .5, .2]], 3), "sine", .12),               // conferma Distress dalla Guardia Costiera
  ind:      () => tones([[880, .12, .08], [880, .12]], "sine", .1),            // chiamata individuale inviata
  ack:      () => tones([[660, .1, .04], [880, .1, .04], [1100, .18]], "sine", .1), // risposta (ACK) ricevuta
  grp:      () => tones(rep([[1200, .09, .07]], 3), "square", .07),           // chiamata di gruppo
  urgency:  () => tones(rep([[1300, .2], [900, .2]], 4), "sawtooth", .06),    // Urgency all ships
  safety:   () => tones([[1000, .8]], "sine", .1)                             // Safety all ships
};
function sound() { if (noise) noise.gain.setTargetAtTime(hiss() ? s.vol / 10 * .12 : 0, ctx.currentTime, .05); }

/* ---- menu DSC ---- */
function openMenu(kind, data) {
  const M = {
    main: ["DSC CALL","DISTRESS NATURE","CALL LOG","DSC SETUP","EXIT"],
    dsc: ["INDIVIDUAL","GROUP","ALL SHIPS","POSITION REQUEST","TEST CALL","BACK"],
    ind: IND().map(c => c[0] + " " + c[1]).concat("BACK"),
    grp: GRP().map(c => c[0] + " " + c[1]).concat("BACK"),
    posreq: IND().map(c => c[0] + " " + c[1]).concat("BACK"),
    test: COAST.map(c => c[0] + " " + c[1]).concat("BACK"),
    log: (log.length ? log : ["(NESSUNA CHIAMATA)"]).concat("BACK"),
    idir: IND().map(c => c[0] + " " + c[1]).concat("+ ADD NEW","BACK"),
    gdir: GRP().map(c => c[0] + " " + c[1]).concat("+ ADD NEW","BACK"),
    entry: ["DELETE","BACK"],
    cat: ["ROUTINE","SAFETY","URGENCY","BACK"],
    chan: ["CH 06","CH 08","CH 72","CH 77","BACK"],
    all: ["URGENCY","SAFETY","BACK"],
    nat: NATURES.concat("BACK"),
    send: ["SEND CALL? ENTER","BACK"],
    setup: ["INDIVIDUAL DIR","GROUP DIR","MY MMSI 235899980","BACK"]
  };
  s.menu = { kind, items: M[kind], i: 0, data: Object.assign({}, s.menu && s.menu.data, data), back: s.menu };
}
function enter() {
  const m = s.menu, it = m.items[m.i], d = m.data;
  if (it === "BACK") { s.menu = m.back; return; }
  if (it === "EXIT") { s.menu = null; return; }
  switch (m.kind) {
    case "main": openMenu({ "DSC CALL":"dsc", "DISTRESS NATURE":"nat", "CALL LOG":"log", "DSC SETUP":"setup" }[it]); break;
    case "dsc":
      if (it === "INDIVIDUAL") openMenu("ind", { type:"ind" });
      else if (it === "GROUP") openMenu("grp", { type:"grp" });
      else if (it === "ALL SHIPS") openMenu("all", { type:"all" });
      else if (it === "TEST CALL") openMenu("test", { type:"test" });
      else openMenu("posreq", { type:"pos" });
      break;
    case "ind": d.to = it.split(" ")[0]; ev("ind-" + d.to); openMenu("cat", { to:d.to }); break;
    case "posreq": d.to = it.split(" ")[0]; openMenu("send", { to:d.to, type:"pos" }); break;
    case "grp": d.to = it.split(" ")[0]; ev("grp"); openMenu("cat", { to:d.to }); break;
    case "cat": openMenu("chan", { cat:it }); break;
    case "chan": openMenu("send", { wch:+it.slice(3) }); break;
    case "all": openMenu("send", { cat:it, type:"all" }); break;
    case "nat": s.nature = it; s.menu = null; s.msg = "NATURE: " + it + " · HOLD DISTRESS"; break;
    case "setup":
      if (it === "INDIVIDUAL DIR") openMenu("idir", { dir:"ind" });
      else if (it === "GROUP DIR") openMenu("gdir", { dir:"grp" });
      else s.msg = "MMSI: si inserisce una sola volta";
      break;
    case "idir": case "gdir": {
      const dir = m.kind === "idir" ? "ind" : "grp";
      if (it === "+ ADD NEW") { startEdit(dir); break; }
      const [nm, mm] = it.split(" "), mine = myDir[dir].findIndex(c => c[1] === mm);
      if (mine < 0) { s.msg = nm + ": voce d'esempio, non si cancella"; break; }
      openMenu("entry", { dir, idx:mine, nm }); break; }
    case "entry":
      if (it === "DELETE") { myDir[d.dir].splice(d.idx, 1); saveDir(); s.msg = "DELETED " + d.nm; s.menu = null; }
      break;
    case "test": d.to = it.split(" ").slice(0, -1).join(" "); openMenu("send", { to:d.to, type:"test" }); break;
    case "log": break;
    case "send": send(d); break;
  }
}
/* ---- inserimento nome e MMSI con le frecce, come sulle radio vere ---- */
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789- ", NUM = "0123456789";
function fakePos(n) { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 997; return [`50°${pad(40 + h % 9)}.${h % 10}N`, `001°${pad(h % 20)}.${(h >> 2) % 10}W`]; }
function startEdit(dir) { s.edit = { dir, step:"name", buf:["A"], pos:0, name:"" }; s.menu = null; }
function editKey(k) {
  const e = s.edit, set = e.step === "name" ? ABC : NUM, max = e.step === "name" ? 10 : 9;
  if (k === "up" || k === "down") { const i = set.indexOf(e.buf[e.pos]); e.buf[e.pos] = set[(i + (k === "up" ? 1 : set.length - 1)) % set.length]; }
  else if (k === "right") { if (e.pos < max - 1) { e.pos++; if (e.buf.length <= e.pos) e.buf.push(e.step === "name" ? "A" : e.buf[e.pos - 1]); } }
  else if (k === "left") { if (e.pos > 0) { if (e.pos === e.buf.length - 1) e.buf.pop(); e.pos--; } }
  else if (k === "menu") { s.edit = null; s.msg = "ANNULLATO"; openMenu("setup"); }
  else if (k === "ent") {
    const v = e.buf.join("").trim();
    if (e.step === "name") {
      if (!v) { s.msg = "NOME VUOTO"; return; }
      e.name = v.replace(/ /g, "-"); e.step = "mmsi"; e.buf = [e.dir === "grp" ? "0" : "2"]; e.pos = 0; s.msg = ""; return;
    }
    if (v.length !== 9) { s.msg = "MMSI: SERVONO 9 CIFRE"; return; }
    if (e.dir === "grp" && (v[0] !== "0" || v[1] === "0")) { s.msg = "GRUPPO: INIZIA CON 0"; return; }
    if (e.dir === "ind" && v[0] === "0") { s.msg = "BARCA: NON INIZIA CON 0"; return; }
    if (IND().concat(GRP()).some(c => c[1] === v)) { s.msg = "MMSI GIÀ IN RUBRICA"; return; }
    myDir[e.dir].push([e.name, v]); saveDir(); ev("dir-" + e.dir); ev("dir-" + e.name + "-" + v);
    s.edit = null; s.msg = "SAVED " + e.name + " " + v; SND.ack();
  }
}
function editLCD() {
  const e = s.edit, cells = e.buf.map((c, i) => `<b class="${i === e.pos ? "cur" : ""}">${c === " " ? "&nbsp;" : c}</b>`).join("");
  return `<div class="mt"><span>◀</span>${e.dir === "grp" ? "GROUP DIR" : "INDIVIDUAL DIR"} · ${e.step === "name" ? "NAME" : "MMSI"}<span>▶</span></div>
    ${e.step === "mmsi" ? `<div class="msg">${e.name}</div>` : ""}<div class="edit">${cells}</div>
    <div class="ehelp">▲▼ lettera · ◀▶ sposta · ENTER salva · MENU annulla</div><div class="msg">${s.msg}</div>`;
}
const peerMMSI = name => net && (net.peers().find(c => c[0] === name) || [])[1];
function send(d) {
  s.menu = null;
  if (net && d.type === "all") net.dsc({ kind:"all", cat:d.cat });
  if (net && (d.type === "ind" || d.type === "pos") && peerMMSI(d.to)) {
    const to = peerMMSI(d.to);
    if (d.type === "pos") { net.dsc({ kind:"posreq", to }); SND.ind(); s.msg = "POS REQUEST → " + d.to + " · CH 70…"; addLog("TX POS REQ " + d.to); return; }
    net.dsc({ kind:"ind", to, cat:d.cat, wch:d.wch }); SND.ind(); s.msg = "CALLING " + d.to + "… WAITING ACK"; addLog("TX IND " + d.to + " " + d.cat); return;
  }
  if (d.type === "all") {
    (d.cat === "URGENCY" ? SND.urgency : SND.safety)();
    addLog("TX ALL SHIPS " + d.cat); ev("all-" + d.cat); s.msg = "DSC " + d.cat + " ALL SHIPS SENT · CH 16"; s.prev = s.ch; s.ch = 16; return;
  }
  if (d.type === "test") {
    ev("test"); SND.ind(); s.msg = "TEST CALL → " + d.to + "…"; addLog("TX TEST " + d.to);
    later(() => { if (!s.on) return; ev("test-ack"); SND.ack(); s.msg = "TEST ACK · " + d.to; addLog("RX TEST ACK " + d.to); draw(); }, 2200);
    return;
  }
  if (d.type === "pos") {
    const who = d.to; ev("pos-" + who); SND.ind(); s.msg = "POS REQUEST → " + who + " · CH 70…"; addLog("TX POS REQ " + who);
    later(() => { if (!s.on) return; ev("pos-reply"); SND.ack(); const [la, lo] = POS[who] || fakePos(who); s.msg = `POS ${who}: ${la} ${lo} · UT ${s.utc}`; addLog("RX POS " + who); draw(); }, 2200);
    return;
  }
  const who = d.to, tag = (d.type === "grp" ? "grp-" : "ind-" + who + "-") + d.cat + "-" + d.wch;
  ev(tag); s.msg = "CALLING " + who + "…"; (d.type === "grp" ? SND.grp : SND.ind)(); addLog("TX " + (d.type === "grp" ? "GROUP " : "IND ") + who + " " + d.cat);
  if (d.type === "grp") { later(() => { s.msg = "GROUP CALL SENT · CH " + pad(d.wch); s.ch = d.wch; draw(); }, 1200); return; }
  later(() => { if (!s.on) return; ev("ack-ind"); SND.ack(); addLog("RX ACK " + who); s.msg = "ACK " + who + " · ABLE · CH " + pad(d.wch); s.prev = s.ch; s.ch = d.wch; draw(); }, 1800);
}

/* ---- distress ---- */
function distressSent(nat) {
  s.alert = { acked:false }; s.prev = s.ch; s.ch = 16; s.hi = true; s.menu = null; ev("distress");
  s.msg = "DISTRESS SENT · " + nat + " · WAITING ACK"; SND.distress(); addLog("TX DISTRESS " + nat);
  if (net) { net.dsc({ kind:"distress", nature:nat, pos:"50°47.5N 001°06.2W" }); return; }  // online: risponde una persona, non il simulatore
  const wait = mission && mission.start === "false" ? 30000 : 7000;
  later(() => { if (!s.on || !s.alert) return; s.alert.acked = true; ev("ack-distress"); SND.dack(); addLog("RX DISTRESS ACK"); s.msg = "DISTRESS ACK · 002320011 COASTGUARD"; draw(); }, wait);
}

/* ---- tasti ---- */
function key(k) {
  audio(); SND.click();
  if (k === "pwr") {
    s.on = !s.on; s.menu = null; s.edit = null; s.tx = false;
    if (!s.on) { if (s.alert && !s.alert.acked) ev("off-after-distress"); s.alert = null; s.msg = ""; s.cover = false; }
    else s.msg = "MMSI " + (net ? net.me().mmsi + " · " + net.me().name : "235899980");
    return draw();
  }
  if (!s.on) { toast("La radio è spenta: premi ON/OFF"); return; }
  if (s.edit) { if (k === "16" || k === "hl" || k === "dw") return; editKey(k); return draw(); }
  if (s.menu) {
    const m = s.menu;
    if (k === "up") m.i = (m.i + m.items.length - 1) % m.items.length;
    else if (k === "down") m.i = (m.i + 1) % m.items.length;
    else if (k === "ent" || k === "right") enter();
    else if (k === "menu" || k === "left") s.menu = m.back;
    return draw();
  }
  s.msg = "";
  if (k === "up" || k === "down") { const i = CH.indexOf(s.ch); s.ch = CH[(i + (k === "up" ? 1 : CH.length - 1)) % CH.length] ?? 16; }
  else if (k === "16") { if (s.ch === 16) s.ch = s.prev; else { s.prev = s.ch; s.ch = 16; } }
  else if (k === "hl") s.hi = !s.hi;
  else if (k === "dw") { s.dw = !s.dw; if (s.dw && s.ch === 16) s.msg = "DW: scegli un canale diverso dal 16"; }
  else if (k === "menu") openMenu("main");
  else if (k === "ent" && s.pending && net) {
    const c = s.pending; s.pending = null; net.dsc({ kind:"ack", to:c.from, wch:c.wch });
    s.prev = s.ch; s.ch = c.wch; s.msg = "ACK SENT → " + c.name + " · CH " + pad(c.wch); addLog("TX ACK " + c.name);
  }
  else if (k === "ent") s.msg = "ENTER: apri prima il MENU";
  else if (k === "left" || k === "right") s.msg = "◀ ▶ cambiano schermata nel MENU DSC";
  draw();
}

function ptt(down) {
  audio();
  if (!s.on) { if (down) toast("La radio è spenta"); return; }
  if (s.menu || s.edit) return;
  if (down && !s.tx) SND.pttDown(); else if (!down && s.tx) SND.pttUp();
  if (net) {
    if (down) { if (s.tx) return; s.tx = true; draw(); net.startRec().then(ok => { if (!ok) { s.tx = false; draw(); } }); }
    else if (s.tx) { s.tx = false; net.stopRec(false, s.ch); addLog("TX VOICE CH " + pad(s.ch)); draw(); }
    return;
  }
  s.tx = down; draw();
  if (down || !mission || !mission.say || flags.has("say")) return;
  if (mission.say.when(s, flags)) showSay();
  else toast("Non ancora: completa i passi prima della voce");
}

/* ---- disegno ---- */
function lcd() {
  if (!s.on) return '<div class="r1"></div><div class="ch">--</div>';
  const u = new Date(); s.utc = pad(u.getUTCHours()) + ":" + pad(u.getUTCMinutes());
  const tag = (t, on) => `<span class="${on ? "" : "dim"}">${t}</span>`;
  const r1 = '<div class="r1">' + tag(s.hi ? "HI 25W" : "LO 1W", 1) + tag("DW", s.dw) + tag("TX", s.tx) + tag("RX", hiss() || s.rx) + tag("DSC", 1) + "</div>";
  if (s.edit) return r1 + editLCD();
  if (s.menu) {
    const m = s.menu, st = Math.max(0, Math.min(m.i - 2, m.items.length - 4));
    const TT = { main:"MENU", dsc:"DSC CALL", ind:"INDIVIDUAL", grp:"GROUP", posreq:"POSITION REQUEST", cat:"CATEGORY", chan:"WORK CHANNEL", all:"ALL SHIPS", nat:"DISTRESS NATURE", send:"CONFIRM", setup:"DSC SETUP", test:"TEST CALL", log:"CALL LOG", idir:"INDIVIDUAL DIR", gdir:"GROUP DIR", entry:"ENTRY" };
    return r1 + `<div class="mt"><span>${m.back ? "◀" : "·"}</span>${TT[m.kind] || ""}<span>▶</span></div>` + '<div class="menu">' + m.items.slice(st, st + 4).map((t, j) => `<div class="${st + j === m.i ? "sel" : ""}">${st + j === m.i ? "▶ " : ""}${t}</div>`).join("") + "</div>";
  }
  return r1 + `<div class="mid"><div class="ch">${pad(s.ch)}</div><div class="pos">LAT 50°47.5N<br>LON 001°06.2W<br>UT ${s.utc}</div></div><div class="msg">${s.msg}</div>`;
}
function draw() {
  if (!el) return;
  const L = el.querySelector(".lcd");
  L.className = "lcd" + (s.on ? "" : " off") + (s.alert && !s.alert.acked && s.on ? " alarm" : "");
  L.innerHTML = lcd();
  el.querySelector('[data-k="pwr"]').classList.toggle("lit", s.on);
  el.querySelector('[data-k="hl"]').classList.toggle("on", s.on && s.hi);
  el.querySelector('[data-k="dw"]').classList.toggle("on", s.on && s.dw);
  el.querySelector('[data-k="menu"]').textContent = s.menu ? "BACK" : "MENU";
  el.querySelector(".dz").classList.toggle("open", s.cover);
  el.querySelector(".ptt").classList.toggle("tx", s.tx);
  el.querySelector("#r-vol").value = s.vol; el.querySelector("#r-sql").value = s.sql;
  sound(); goals();
}

function goals() {
  if (!mel) return;
  if (!mission) { mel.innerHTML = '<p class="mute">Scegli una missione: la radio controlla da sola se fai i passi giusti. Oppure usala liberamente.</p>'; return; }
  const ok = mission.goals.map(g => g[1](s, flags));
  const done = ok.every(Boolean);
  mel.querySelector(".gl").innerHTML = mission.goals.map((g, i) => `<div class="goal ${ok[i] ? "ok" : ""}"><i>${ok[i] ? "✓" : ""}</i><span>${g[0]}</span></div>`).join("");
  const fin = mel.querySelector(".fin");
  if (done && !fin.innerHTML) { fin.innerHTML = '<p class="pass"><b>Missione completata.</b></p>'; onDone(mission.id); }
}

function showSay() {
  sayOpen = true;
  const box = mel.querySelector(".say"), sy = mission.say;
  const order = sy.opts.map((t, i) => i).sort(() => Math.random() - .5);
  box.innerHTML = '<h3>Che cosa dici?</h3><div class="opts">' + order.map(i => `<button class="opt" data-i="${i}">${sy.opts[i]}</button>`).join("") + '</div>';
  box.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === sy.c) { b.classList.add("ok"); ev("say"); box.insertAdjacentHTML("beforeend", `<div class="why">${sy.why}</div>`); box.querySelectorAll(".opt").forEach(x => x.disabled = true); draw(); }
    else { b.classList.add("ko"); b.disabled = true; }
  });
}

function toast(t) {
  document.querySelector(".toast")?.remove();
  const d = document.createElement("div"); d.className = "toast"; d.textContent = t; d.setAttribute("role", "status");
  document.body.appendChild(d); setTimeout(() => d.remove(), 2200);
}

function start(id) {
  fresh(); mission = MISSIONS.find(m => m.id === id) || null;
  if (mission) {
    mel.innerHTML = `<h3>${mission.t}</h3><p>${mission.d}</p><div class="gl"></div><div class="say"></div><div class="fin"></div>`;
    if (mission.start === "false") { s.on = true; s.vol = 5; s.sql = 3; s.hi = true; distressSent("UNDESIGNATED"); s.msg = "DISTRESS SENT · UNDESIGNATED · WAITING ACK"; }
  }
  draw();
}

function mount(root, missionBox, done) {
  el = root; mel = missionBox; onDone = done || onDone;
  el.innerHTML = `
  <div class="rset"><div class="radio" aria-label="Radio VHF DSC Classe D simulata">
    <div class="brand"><b>VHF DSC · CLASSE D</b><span>simulatore</span></div>
    <div class="lcd" aria-live="polite"></div>
    <div class="kpanel"><div class="keys">
      <button class="key pw" data-k="pwr" aria-label="Accensione: ON/OFF"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg><small>ON/OFF</small><i class="led"></i></button>
      <button class="key k16" data-k="16" aria-label="Canale 16 / 9">16/9</button>
      <button class="key" data-k="hl" aria-label="Potenza alta o bassa">H/L</button>
      <button class="key" data-k="dw" aria-label="Dual Watch">DW</button>
    </div>
    <div class="kgroups">
      <div class="kg kch"><span class="kcap">CANALE</span>
        <button class="key" data-k="up" aria-label="Canale su (nel menu: voce sopra)">▲<small>CH +</small></button>
        <button class="key" data-k="down" aria-label="Canale giù (nel menu: voce sotto)">▼<small>CH −</small></button>
      </div>
      <div class="kg kmenu"><span class="kcap">MENU DSC</span>
        <button class="key mkey" data-k="menu">MENU</button>
        <div class="krow3">
          <button class="key nav" data-k="left" aria-label="Freccia sinistra: schermata precedente del menu">◀<small>INDIETRO</small></button>
          <button class="key ent" data-k="ent">ENTER</button>
          <button class="key nav" data-k="right" aria-label="Freccia destra: schermata successiva del menu">▶<small>AVANTI</small></button>
        </div>
      </div>
    </div></div>
    <div class="knobs">
      <label for="r-vol">VOL<input id="r-vol" type="range" min="0" max="10" step="1"></label>
      <label for="r-sql">SQL<input id="r-sql" type="range" min="0" max="10" step="1"></label>
    </div>
    <div class="dzwrap">
      <div class="dz">
        <div class="fill"></div>
        <button class="btn-d" aria-label="Tieni premuto DISTRESS per 5 secondi">DISTRESS</button>
        <button class="cover" aria-label="Coperchio di protezione: tocca per sollevarlo"><span class="hinge"></span><span class="lift">▲ SOLLEVA IL COPERCHIO</span></button>
      </div>
      <p class="dzhint">Il tasto DISTRESS è sotto un coperchio rosso a cerniera, come sulle radio vere.</p>
    </div>
    </div>
    <div class="micwrap">
      <svg class="cord" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 0 v8 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 v20" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>
      <button class="ptt" aria-label="Microfono: tieni premuto il tasto PTT per parlare">
        <span class="pttkey">PTT</span>
        <span class="mbody"><span class="grill"></span><span class="txled">TX</span><span class="mlab">tieni premuto per parlare</span></span>
      </button>
    </div>
  </div>`;
  el.querySelectorAll(".key").forEach(b => b.onclick = () => key(b.dataset.k));
  el.querySelector("#r-vol").oninput = e => { audio(); s.vol = +e.target.value; draw(); };
  el.querySelector("#r-sql").oninput = e => { audio(); s.sql = +e.target.value; draw(); };
  el.querySelector(".cover").onclick = () => { s.cover = true; draw(); };
  const fill = el.querySelector(".fill"), bd = el.querySelector(".btn-d");
  const stop = () => { if (!hold) return; cancelAnimationFrame(hold.raf); if (!hold.done) { s.msg = s.on ? "Tieni premuto DISTRESS circa 5 secondi" : ""; draw(); } hold = null; fill.style.width = "0"; };
  bd.addEventListener("pointerdown", e => {
    e.preventDefault(); audio();
    if (!s.on) { toast("Accendi prima la radio"); return; }
    if (s.alert) { toast("Allerta già inviata"); return; }
    s.menu = null; s.edit = null;
    hold = { t0: performance.now(), done:false };
    const step = () => {
      const p = (performance.now() - hold.t0) / 5000;
      fill.style.width = `calc(${Math.min(p, 1) * 100}% - ${Math.min(p, 1) * 16}px)`;
      const left = Math.max(0, 5 - Math.floor(p * 5));
      if (left !== hold.last) { hold.last = left; SND.tick(); }
      if (p >= 1) { hold.done = true; distressSent(s.nature); s.cover = false; fill.style.width = "0"; draw(); return; }
      s.msg = "HOLD DISTRESS… " + left; el.querySelector(".lcd .msg") && (el.querySelector(".lcd .msg").textContent = s.msg);
      hold.raf = requestAnimationFrame(step);
    };
    hold.raf = requestAnimationFrame(step);
  });
  ["pointerup","pointerleave","pointercancel"].forEach(x => bd.addEventListener(x, stop));
  const p = el.querySelector(".ptt");
  p.addEventListener("pointerdown", e => { e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (x) {} ptt(true); });
  p.addEventListener("contextmenu", e => e.preventDefault());
  ["pointerup","pointercancel"].forEach(x => p.addEventListener(x, () => s.tx && ptt(false)));
  p.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); ptt(true); } });
  p.addEventListener("keyup", e => { if ((e.key === " " || e.key === "Enter") && s.tx) ptt(false); });
  p.addEventListener("pointerleave", () => { if (s.tx) ptt(false); });
  start(mission ? mission.id : null);
}

function stopAudio() { if (noise) noise.gain.value = 0; }

/* ---- messaggi dagli altri simulatori ---- */
function burst(ms) { if (!noise || !s.on) return; noise.gain.setTargetAtTime(s.vol / 10 * .12, ctx.currentTime, .01); setTimeout(sound, ms); }
function netIn(m) {
  if (!s || !s.on || !net) return;
  const meM = net.me().mmsi, nm = m.name || m.from;
  if (m.type === "voice") {
    const hear = m.ch === s.ch || (s.dw && m.ch === 16);
    if (!hear) return;
    if (s.tx) { addLog("PERSO " + nm + " (stavi trasmettendo)"); return; }   // simplex: chi trasmette non riceve
    s.rx = true; s.msg = "RX " + nm + " · CH " + pad(m.ch); addLog("RX VOICE " + nm + " CH " + pad(m.ch)); draw(); burst(180);
    setTimeout(() => net && net.play(m, s.vol / 10, () => { s.rx = false; burst(150); if (s.msg.startsWith("RX " + nm)) s.msg = ""; draw(); }), 160);
    return;
  }
  if (m.type !== "dsc") return;
  if (m.to && m.to !== meM) return;
  switch (m.kind) {
    case "ind": s.pending = { from:m.from, name:nm, wch:m.wch }; SND.ind(); setTimeout(SND.ind, 700); s.menu = null;
      s.msg = `DSC ${m.cat} FROM ${nm} ${m.from} · CH ${pad(m.wch)} · ENTER = ACK`; addLog("RX IND " + nm + " " + m.cat); break;
    case "ack": SND.ack(); s.prev = s.ch; s.ch = m.wch; s.msg = "ACK " + nm + " · ABLE · CH " + pad(m.wch); addLog("RX ACK " + nm); break;
    case "posreq": { const [la, lo] = fakePos(net.me().name); net.dsc({ kind:"pos", to:m.from, pos:la + " " + lo }); s.msg = "POS SENT → " + nm; addLog("RX POS REQ " + nm); break; }
    case "pos": SND.ack(); s.msg = `POS ${nm}: ${m.pos} · UT ${s.utc}`; addLog("RX POS " + nm); break;
    case "all": (m.cat === "URGENCY" ? SND.urgency : SND.safety)(); s.prev = s.ch; s.ch = 16; s.menu = null; s.msg = `DSC ${m.cat} ALL SHIPS FROM ${nm} · CH 16`; addLog("RX " + m.cat + " " + nm); break;
    case "dack":
      if (m.about === meM && s.alert) { s.alert.acked = true; ev("ack-distress"); SND.dack(); s.msg = "DISTRESS ACK · " + m.from + " " + nm; addLog("RX DISTRESS ACK " + nm); }
      else { SND.dack(); s.msg = `DISTRESS ACK ${nm} → ${m.aboutName || m.about}`; addLog("RX DISTRESS ACK " + nm); }
      break;
    case "distress": SND.distress(); s.prev = s.ch; s.ch = 16; s.menu = null; s.msg = `DISTRESS FROM ${nm} ${m.from} · ${m.nature} · ${m.pos} · CH 16`; addLog("RX DISTRESS " + nm); break;
  }
  draw();
}
function setNet(n) { net = n; if (n) { const wasOn = s && s.on; mission = null; fresh(); if (wasOn) { s.on = true; s.msg = "MMSI " + n.me().mmsi + " · " + n.me().name; } if (mel) mel.innerHTML = ""; s.myName = n.me().name; s.myMmsi = n.me().mmsi; } draw(); }
function pttRelease() { if (s && s.tx) ptt(false); }

const audioCtx = () => { audio(); return ctx; };
return { mount, start, MISSIONS, stopAudio, netIn, setNet, pttRelease, toast, audioCtx };
})();
