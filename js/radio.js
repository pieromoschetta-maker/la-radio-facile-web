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
const GROUPS = [["FLOTILLA","024712345"]];
const NOISE = 3; // livello del fruscio: lo squelch giusto è 3–5

/* Missioni: testi in due lingue [italiano, inglese]; la radio resta in inglese. */
const MISSIONS = [
  { id:"setup", t:"Prepara la radio per uscire in mare", te:"Get the radio ready to go to sea",
    d:"Accendi, regola volume e squelch, ascolto sul 16 in alta potenza.", de:"Switch on, set volume and squelch, listen on 16 at high power.",
    goals:[
      [["Accendi la radio (ON/OFF)","Switch the radio on (ON/OFF)"], s => s.on],
      [["Volume ben udibile: almeno 4","Volume clearly audible: at least 4"], s => s.on && s.vol >= 4],
      [["Squelch appena sopra il fruscio (3–5)","Squelch just above the hiss (3–5)"], s => s.on && s.sql >= NOISE && s.sql <= 5],
      [["Canale 16","Channel 16"], s => s.on && s.ch === 16],
      [["Alta potenza 25 W (H/L)","High power 25 W (H/L)"], s => s.on && s.hi]] },
  { id:"marina", t:"Chiama la marina sul canale 80", te:"Call the marina on channel 80",
    d:"Sei in porto e chiedi un ormeggio a Haven Marina. Ricorda: in porto si usa la bassa potenza.", de:"You are in harbour and ask Haven Marina for a berth. Remember: in harbour you use low power.",
    goals:[
      [["Canale 80","Channel 80"], s => s.on && s.ch === 80],
      [["Bassa potenza 1 W","Low power 1 W"], s => s.on && !s.hi],
      [["Premi il PTT e scegli cosa dire","Press the PTT and choose what to say"], (s,f) => f.has("say")]],
    say:{ when:s => s.on && s.ch === 80 && !s.hi,
      opts:["Haven Marina, this is Hideaway, over.","All stations, all stations, all stations, this is Hideaway, request a berth.","Hello Haven Marina, do you copy? Over and out."], c:0,
      why:"Chiami la stazione per nome, ti identifichi con «this is» e chiudi con «over».", whye:"You call the station by name, identify yourself with «this is» and finish with «over»." } },
  { id:"dw", t:"Dual Watch sul 72", te:"Dual Watch on 72",
    d:"Navighi con un amico: lavorate sul 72 a bassa potenza, ma vuoi continuare ad ascoltare il 16.", de:"You are sailing with a friend: you work on 72 at low power, but you want to keep listening to 16.",
    goals:[
      [["Canale 72","Channel 72"], s => s.on && s.ch === 72],
      [["Bassa potenza","Low power"], s => s.on && !s.hi],
      [["Dual Watch attivo (DW)","Dual Watch on (DW)"], s => s.on && s.dw]] },
  { id:"dscind", t:"Chiamata DSC individuale a SPY", te:"DSC individual call to SPY",
    d:"Chiama SPY via DSC, in routine, proponendo il canale 72. Poi parla a voce sul 72.", de:"Call SPY by DSC, routine, proposing channel 72. Then talk by voice on 72.",
    goals:[
      [["MENU → DSC CALL → INDIVIDUAL → SPY","MENU → DSC CALL → INDIVIDUAL → SPY"], (s,f) => f.has("ind-SPY")],
      [["Categoria ROUTINE, canale 72, invio con ENTER","Category ROUTINE, channel 72, send with ENTER"], (s,f) => f.has("ind-SPY-ROUTINE-72")],
      [["SPY accetta: la radio passa sul 72","SPY accepts: the radio switches to 72"], (s,f) => f.has("ack-ind") && s.ch === 72],
      [["Premi il PTT e scegli cosa dire","Press the PTT and choose what to say"], (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 72 && f.has("ack-ind"),
      opts:["Spy, this is Hideaway on channel 72, over.","Mayday, Mayday, Mayday, this is Hideaway.","Spy, Spy, Spy, radio check, out."], c:0,
      why:"Dopo l'accettazione parli sul canale scelto, nominando la stazione chiamata e te stesso.", whye:"After the acknowledgement you talk on the chosen channel, naming the station called and yourself." } },
  { id:"group", t:"Chiamata di gruppo alla flottiglia", te:"Group call to the flotilla",
    d:"Sei il capo flottiglia: chiama via DSC tutte le barche del gruppo e proponi il canale 06.", de:"You are the flotilla leader: call all the boats in the group by DSC and propose channel 06.",
    goals:[
      [["MENU → DSC CALL → GROUP → FLOTILLA","MENU → DSC CALL → GROUP → FLOTILLA"], (s,f) => f.has("grp")],
      [["Categoria ROUTINE, canale 06, invio con ENTER","Category ROUTINE, channel 06, send with ENTER"], (s,f) => f.has("grp-ROUTINE-6")]] },
  { id:"pos", t:"Chiedi la posizione a un'altra barca", te:"Ask another boat for its position",
    d:"Il tuo amico su SPY naviga vicino a te ma non lo vedi. Con il DSC chiedi la sua posizione: la sua radio risponde da sola, senza parlare.", de:"Your friend on SPY is sailing near you but you cannot see them. Ask for their position by DSC: their radio answers by itself, without talking.",
    goals:[
      [["Accendi la radio","Switch the radio on"], s => s.on],
      [["MENU → DSC CALL → POSITION REQUEST → SPY","MENU → DSC CALL → POSITION REQUEST → SPY"], (s,f) => f.has("pos-SPY")],
      [["Ricevi la posizione di SPY sul display","Receive SPY's position on the display"], (s,f) => f.has("pos-reply")]] },
  { id:"rubrica", t:"Aggiungi una barca alla rubrica", te:"Add a boat to the directory",
    d:"Esci in flottiglia con la barca ALBA, MMSI 247123456. Inseriscila nella rubrica DSC: MENU → DSC SETUP → INDIVIDUAL DIR → + ADD NEW. Scegli le lettere con ▲▼, passa alla successiva con ▶, conferma con ENTER.", de:"You sail in a flotilla with the boat ALBA, MMSI 247123456. Add it to the DSC directory: MENU → DSC SETUP → INDIVIDUAL DIR → + ADD NEW. Choose the letters with ▲▼, move to the next with ▶, confirm with ENTER.",
    goals:[
      [["Accendi la radio","Switch the radio on"], s => s.on],
      [["Salva ALBA con MMSI 247123456","Save ALBA with MMSI 247123456"], (s,f) => f.has("dir-ALBA-247123456")],
      [["Chiama ALBA con una chiamata individuale","Call ALBA with an individual call"], (s,f) => [...f].some(x => x.startsWith("ind-ALBA-"))]] },
  { id:"test", t:"Test call alla Guardia Costiera", te:"Test call to the Coastguard",
    d:"Vuoi controllare che il DSC funzioni. Non si preme mai DISTRESS per prova: si fa una TEST CALL alla stazione costiera.", de:"You want to check that DSC works. Never press DISTRESS as a test: make a TEST CALL to the coast station.",
    goals:[
      [["Accendi la radio","Switch the radio on"], s => s.on],
      [["MENU → DSC CALL → TEST CALL → SOLENT CG","MENU → DSC CALL → TEST CALL → SOLENT CG"], (s,f) => f.has("test")],
      [["Ricevi il TEST ACK","Receive the TEST ACK"], (s,f) => f.has("test-ack")]] },
  { id:"fire", t:"Allerta di soccorso: incendio", te:"Distress alert: fire",
    d:"Fuoco nel vano motore, non riesci a spegnerlo. Invia l'allerta DSC con la natura giusta, poi il Mayday a voce.", de:"Fire in the engine compartment and you cannot put it out. Send the DSC alert with the right nature, then the Mayday by voice.",
    goals:[
      [["MENU → DISTRESS NATURE → FIRE/EXPLOSION","MENU → DISTRESS NATURE → FIRE/EXPLOSION"], s => s.nature === "FIRE/EXPLOSION"],
      [["Solleva la protezione e tieni premuto DISTRESS 5 secondi","Lift the cover and hold DISTRESS for 5 seconds"], (s,f) => f.has("distress")],
      [["Attendi la conferma (DSC acknowledgement)","Wait for the DSC acknowledgement"], (s,f) => f.has("ack-distress")],
      [["Canale 16, alta potenza","Channel 16, high power"], s => s.on && s.ch === 16 && s.hi],
      [["Premi il PTT e scegli come inizi","Press the PTT and choose how you start"], (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("distress"),
      opts:["MAYDAY, MAYDAY, MAYDAY. This is HIDEAWAY, HIDEAWAY, HIDEAWAY. Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero…",
            "PAN PAN, PAN PAN, PAN PAN. All stations, all stations, all stations. This is HIDEAWAY…",
            "MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY. This is HIDEAWAY…"], c:0,
      why:"MIRPDANIO: Mayday ×3, nome ×3, call sign e MMSI, poi Repetition, Position, Distress, Assistance, Number, Information, Over.", whye:"MIRPDANIO: Mayday ×3, name ×3, call sign and MMSI, then Repetition, Position, Distress, Assistance, Number, Information, Over." } },
  { id:"panpan", t:"Pan Pan: avaria al motore", te:"Pan Pan: engine failure",
    d:"Motore fermo, deriva lenta, nessun pericolo immediato. Annuncio DSC di urgenza a tutte le navi, poi la voce.", de:"Engine stopped, slow drift, no immediate danger. DSC urgency announcement to all ships, then the voice message.",
    goals:[
      [["Alta potenza","High power"], s => s.on && s.hi],
      [["MENU → DSC CALL → ALL SHIPS → URGENCY → ENTER","MENU → DSC CALL → ALL SHIPS → URGENCY → ENTER"], (s,f) => f.has("all-URGENCY")],
      [["Canale 16","Channel 16"], s => s.on && s.ch === 16],
      [["Premi il PTT e scegli come inizi","Press the PTT and choose how you start"], (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("all-URGENCY"),
      opts:["PAN PAN, PAN PAN, PAN PAN. All stations, all stations, all stations. This is HIDEAWAY, HIDEAWAY, HIDEAWAY…",
            "MAYDAY, MAYDAY, MAYDAY. This is HIDEAWAY…",
            "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ. All stations…"], c:0,
      why:"Urgente ma non immediato: PAN PAN ×3, All stations ×3, This is ×3.", whye:"Urgent but not immediate: PAN PAN ×3, All stations ×3, This is ×3." } },
  { id:"securite", t:"Sécurité: container alla deriva", te:"Sécurité: drifting container",
    d:"Avvisti un container verde alla deriva. Annuncio DSC di sicurezza, poi il messaggio a voce.", de:"You sight a green container adrift. DSC safety announcement, then the voice message.",
    goals:[
      [["MENU → DSC CALL → ALL SHIPS → SAFETY → ENTER","MENU → DSC CALL → ALL SHIPS → SAFETY → ENTER"], (s,f) => f.has("all-SAFETY")],
      [["Canale 16, alta potenza","Channel 16, high power"], s => s.on && s.ch === 16 && s.hi],
      [["Premi il PTT e scegli come chiudi","Press the PTT and choose how you finish"], (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && f.has("all-SAFETY"),
      opts:["… Drifting green container marked TR567. Ships in the vicinity, keep a sharp lookout. Out.",
            "… Drifting green container marked TR567. We require immediate assistance. Over.",
            "… Drifting green container marked TR567. Over and out."], c:0,
      why:"Il Sécurité finisce con OUT: non aspetti risposta.", whye:"A Sécurité ends with OUT: you do not expect a reply." } },
  { id:"false", t:"Falso allarme!", te:"False alarm!", start:"false",
    d:"Hai appena premuto DISTRESS per errore: l'allerta è partita. Cancellala come si deve.", de:"You have just pressed DISTRESS by mistake: the alert has gone. Cancel it properly.",
    goals:[
      [["Spegni subito la radio (ON/OFF)","Switch the radio off at once (ON/OFF)"], (s,f) => f.has("off-after-distress")],
      [["Riaccendi","Switch on again"], (s,f) => f.has("off-after-distress") && s.on],
      [["Canale 16, alta potenza","Channel 16, high power"], s => s.on && s.ch === 16 && s.hi],
      [["Premi il PTT e cancella a voce","Press the PTT and cancel by voice"], (s,f) => f.has("say")]],
    say:{ when:(s,f) => s.on && s.ch === 16 && s.hi && f.has("off-after-distress"),
      opts:["All stations ×3, this is BROADSWORD ×3, call sign, MMSI. Cancel my distress alert. I say again, cancel my distress alert. Sent in error at 1230 local time. Out.",
            "No call: switching the radio off is enough.",
            "PAN PAN ×3, all stations ×3, this is BROADSWORD: false alarm, over."], c:0,
      why:"Spegni, riaccendi sul 16 in alta potenza e cancella a voce, dando nome, call sign e MMSI. Si chiude con Out.", whye:"Switch off, switch on again on 16 at high power and cancel by voice, giving name, call sign and MMSI. You finish with Out." } }
];
/* testo nelle due lingue: prima quella scelta, sotto l'altra */
const BI = (it, en) => window.T2 ? window.T2(it, en) : en;

let net = null; /* radio online (js/online.js) */
const NET_VER = 2;   // versione del protocollo della radio: la console la mostra
/* ITU Appendice 18: canali duplex nave ↔ costa. Tra due navi non si sentono. */
const DUPLEX = new Set([1,2,3,4,5,7,18,19,20,21,22,23,24,25,26,27,28,60,61,62,63,64,65,66,78,79,80,81,82,83,84,85,86,87,88]);
let cls = { sil:null, muted:false }, beatK = "", beatT = null, beatI = null;   // comandi della stazione costiera
function beat(force) {
  if (!net || !s) return;
  const k = [s.on, s.ch, power(), s.dw, s.sql].join("|");
  if (!force && k === beatK) return; beatK = k;
  clearTimeout(beatT); beatT = setTimeout(() => net && net.ctl && net.ctl({ k:"st", ch:s.ch, pw:power(), dw:s.dw, on:s.on, sql:s.sql, ver:NET_VER }), force ? 0 : 900);
}
let held = false, pttGlobal = false; /* il dito è sul PTT */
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
    /* telefoni: a ogni tocco l'audio si riattiva (iPhone e Android lo sospendono dopo il microfono o lo schermo spento) */
    if (!unlockOn) { unlockOn = true; const un = () => { if (!ctx) return; if (ctx.state !== "running") ctx.resume().catch(() => {});
      try { const b = ctx.createBuffer(1, 1, ctx.sampleRate), x = ctx.createBufferSource(); x.buffer = b; x.connect(ctx.destination); x.start(); } catch (e) {} };
      ["pointerdown", "touchend", "keydown"].forEach(t => document.addEventListener(t, un, true)); }
  } catch (e) { ctx = null; }
}
let unlockOn = false;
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
function sound() { if (noise) noise.gain.setTargetAtTime(hiss() ? s.vol / 10 * .12 : s.on && s.noisy ? s.vol / 10 * .03 * (5 - s.noisy) : 0, ctx.currentTime, .05); }

/* ---- menu DSC ---- */
function openMenu(kind, data) {
  const M = {
    main: ["DSC CALL","DISTRESS NATURE","CALL LOG","DSC SETUP","EXIT"],
    dsc: ["INDIVIDUAL","GROUP","ALL SHIPS","POSITION REQUEST","TEST CALL","BACK"],
    ind: IND().map(c => c[0] + " " + c[1]).concat("BACK"),
    grp: GRP().map(c => c[0] + " " + c[1]).concat("BACK"),
    posreq: IND().map(c => c[0] + " " + c[1]).concat("BACK"),
    test: COAST.map(c => c[0] + " " + c[1]).concat("BACK"),
    log: (log.length ? log : ["(NO CALLS)"]).concat("BACK"),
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
      else s.msg = "MMSI CAN BE SET ONCE ONLY";
      break;
    case "idir": case "gdir": {
      const dir = m.kind === "idir" ? "ind" : "grp";
      if (it === "+ ADD NEW") { startEdit(dir); break; }
      const [nm, mm] = it.split(" "), mine = myDir[dir].findIndex(c => c[1] === mm);
      if (mine < 0) { s.msg = nm + ": SAMPLE ENTRY, CANNOT DELETE"; break; }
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
/* ---- posizione: GPS del telefono o del computer, oppure simulata ----
   La stessa posizione va sul display, nell'allerta DSC e nella risposta a una richiesta. */
const MY_POS = ["50°47.5N", "001°06.2W"];
const PKEY = "src-pos-mode";
/* privacy: predefinita la posizione simulata; il GPS solo se lo scegli, e mai online */
let posMode = "sim"; try { posMode = localStorage.getItem(PKEY) || "sim"; } catch (e) {}
let gps = null, gpsErr = "", gpsWatch = null;
const ddm = (v, w, pos, neg) => { const a = Math.abs(v); let d = Math.floor(a), m = Math.round((a - d) * 600) / 10; if (m >= 60) { d++; m = 0; } return `${String(d).padStart(w, "0")}°${m.toFixed(1).padStart(4, "0")}${v >= 0 ? pos : neg}`; };
/* Il GPS parte appena si apre la pagina Radio (e di nuovo all'accensione).
   Prima una posizione veloce (rete/Wi-Fi), poi quella precisa del GPS; se non risponde riprova da solo. */
let gpsRetry = null;
function gpsFix(p) { const first = !gps; gps = { lat:p.coords.latitude, lon:p.coords.longitude, acc:p.coords.accuracy, t:Date.now() }; gpsErr = ""; if (first && s && s.on) s.msg = "GPS FIX ±" + Math.round(gps.acc) + " M"; draw(); }
function gpsFail(e) {
  gpsErr = e.code === 1 ? "GPS DENIED" : e.code === 2 ? "GPS OFF" : "NO GPS FIX";
  if (e.code !== 1 && !gpsRetry) gpsRetry = setTimeout(() => { gpsRetry = null; stopGps(); startGps(); }, 15000);   // riprova
  draw();
}
function startGps() {
  if (posMode !== "gps" || net) return;
  if (!navigator.geolocation) { gpsErr = "NO GPS"; return; }
  if (!window.isSecureContext && location.hostname !== "localhost") { gpsErr = "GPS NEEDS HTTPS"; return; }
  if (gpsWatch !== null) return;
  try { navigator.geolocation.getCurrentPosition(gpsFix, () => {}, { enableHighAccuracy:false, maximumAge:300000, timeout:15000 }); } catch (e) {}
  gpsWatch = navigator.geolocation.watchPosition(gpsFix, gpsFail, { enableHighAccuracy:true, maximumAge:30000, timeout:60000 });
}
function stopGps() { clearTimeout(gpsRetry); gpsRetry = null; if (gpsWatch !== null) { try { navigator.geolocation.clearWatch(gpsWatch); } catch (e) {} } gpsWatch = null; }
function setPosMode(m) { posMode = m; try { localStorage.setItem(PKEY, m); } catch (e) {} if (m === "gps") { gpsErr = ""; stopGps(); startGps(); } else stopGps(); draw(); }
const gpsOk = () => posMode === "gps" && gps && Date.now() - gps.t < 120000;
/* online la posizione vera non esce mai dal telefono: display, DSC e portata usano quella simulata */
const myPos = () => net ? fakePos(net.me().name) : gpsOk() ? [ddm(gps.lat, 2, "N", "S"), ddm(gps.lon, 3, "E", "W")] : MY_POS;
const posSrc = () => net ? "SIMULATED · ONLINE" : gpsOk() ? "GPS ±" + Math.round(gps.acc) + " M" : posMode === "gps" ? (gpsErr || "WAITING GPS") + " · SIMULATED" : "SIMULATED";

/* ---- propagazione: forza del segnale (0–9) da distanza e potenza ----
   Portata della voce tra due barche: circa 25 nm a 25 W, circa 8 nm a 1 W.
   Il DSC arriva fino a una volta e mezza la portata della voce. Sopra 60 nm (lezione a distanza)
   la distanza non conta: si fa come se le barche fossero a 5 nm e conta solo la potenza. */
const RANGE = { 25:25, 1:8 }, REMOTE = 60, REMOTE_NM = 5;
function dmin(p) { const m = String(p || "").match(/(\d+)°(\d+(?:\.\d+)?)([NS])\s+(\d+)°(\d+(?:\.\d+)?)([EW])/); if (!m) return null; return [(+m[1] * 60 + +m[2]) * (m[3] === "S" ? -1 : 1), (+m[4] * 60 + +m[5]) * (m[6] === "W" ? -1 : 1)]; }
function link(fromPos, pw) {
  const a = dmin(fromPos), b = dmin(myPos().join(" "));
  if (!a || !b) return { voice:9, dsc:true, nm:null };          // stazione costiera (console): antenna alta, segnale forte
  const lat = (a[0] + b[0]) / 120 * Math.PI / 180;
  let nm = Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(lat)); const remote = nm > REMOTE; if (remote) nm = REMOTE_NM;
  const range = RANGE[pw === 1 ? 1 : 25];
  /* fino a metà della portata il segnale è pieno (9), poi cala fino al limite */
  const h = range / 2, voice = nm > range ? 0 : nm <= h ? 9 : Math.max(1, Math.round(9 - 8 * (nm - h) / h));
  return { voice, dsc: nm <= range * 1.5, nm, remote };
}
const power = () => s && s.hi ? 25 : 1;
/* posizione simulata in base al nome: tutte le barche della classe nel Solent centrale, entro circa 4 NM l'una dall'altra,
   così si sentono anche a 1 W come in una vera esercitazione di flottiglia */
function fakePos(n) { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 997; const la = 450 + h % 30, lo = 150 + (h >> 2) % 50;
  return [`50°${pad(Math.floor(la / 10))}.${la % 10}N`, `001°${pad(Math.floor(lo / 10))}.${lo % 10}W`]; }
function startEdit(dir) { s.edit = { dir, step:"name", buf:["A"], pos:0, name:"" }; s.menu = null; }
function editKey(k) {
  const e = s.edit, set = e.step === "name" ? ABC : NUM, max = e.step === "name" ? 10 : 9;
  if (k === "up" || k === "down") { const i = set.indexOf(e.buf[e.pos]); e.buf[e.pos] = set[(i + (k === "up" ? 1 : set.length - 1)) % set.length]; }
  else if (k === "right") { if (e.pos < max - 1) { e.pos++; if (e.buf.length <= e.pos) e.buf.push(e.step === "name" ? "A" : e.buf[e.pos - 1]); } }
  else if (k === "left") { if (e.pos > 0) { if (e.pos === e.buf.length - 1) e.buf.pop(); e.pos--; } }
  else if (k === "menu") { s.edit = null; s.msg = "CANCELLED"; openMenu("setup"); }
  else if (k === "ent") {
    const v = e.buf.join("").trim();
    if (e.step === "name") {
      if (!v) { s.msg = "NAME EMPTY"; return; }
      e.name = v.replace(/ /g, "-"); e.step = "mmsi"; e.buf = [e.dir === "grp" ? "0" : "2"]; e.pos = 0; s.msg = ""; return;
    }
    if (v.length !== 9) { s.msg = "MMSI: 9 DIGITS NEEDED"; return; }
    if (e.dir === "grp" && (v[0] !== "0" || v[1] === "0")) { s.msg = "GROUP: STARTS WITH 0"; return; }
    if (e.dir === "ind" && v[0] === "0") { s.msg = "BOAT: NOT STARTING WITH 0"; return; }
    if (IND().concat(GRP()).some(c => c[1] === v)) { s.msg = "MMSI ALREADY IN DIRECTORY"; return; }
    myDir[e.dir].push([e.name, v]); saveDir(); ev("dir-" + e.dir); ev("dir-" + e.name + "-" + v);
    s.edit = null; s.msg = "SAVED " + e.name + " " + v; SND.ack();
  }
}
function editLCD() {
  const e = s.edit, cells = e.buf.map((c, i) => `<b class="${i === e.pos ? "cur" : ""}">${c === " " ? "&nbsp;" : c}</b>`).join("");
  return `<div class="mt"><span>◀</span>${e.dir === "grp" ? "GROUP DIR" : "INDIVIDUAL DIR"} · ${e.step === "name" ? "NAME" : "MMSI"}<span>▶</span></div>
    ${e.step === "mmsi" ? `<div class="msg">${e.name}</div>` : ""}<div class="edit">${cells}</div>
    <div class="ehelp">▲▼ letter · ◀▶ move · ENTER save · MENU cancel</div><div class="msg">${s.msg}</div>`;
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
  if (net && d.type === "grp") { const g = GRP().find(c => c[0] === who); if (g) net.dsc({ kind:"grp", group:g[1], groupName:g[0], cat:d.cat, wch:d.wch }); }
  ev(tag); s.msg = "CALLING " + who + "…"; (d.type === "grp" ? SND.grp : SND.ind)(); addLog("TX " + (d.type === "grp" ? "GROUP " : "IND ") + who + " " + d.cat);
  if (d.type === "grp") { later(() => { s.msg = "GROUP CALL SENT · CH " + pad(d.wch); s.ch = d.wch; draw(); }, 1200); return; }
  later(() => { if (!s.on) return; ev("ack-ind"); SND.ack(); addLog("RX ACK " + who); s.msg = "ACK " + who + " · ABLE · CH " + pad(d.wch); s.prev = s.ch; s.ch = d.wch; draw(); }, 1800);
}

/* ---- distress ---- */
function distressSent(nat) {
  s.alert = { acked:false, nat }; s.prev = s.ch; s.ch = 16; s.hi = true; s.menu = null; ev("distress");
  s.msg = "DISTRESS SENT · " + nat + " · WAITING ACK"; SND.distress(); addLog("TX DISTRESS " + nat);
  if (net) {   // online: conferma la Guardia Costiera (la console dell'istruttore), non il simulatore
    net.dsc({ kind:"distress", nature:nat, pos:myPos().join(" ") });
    /* come le radio vere: senza conferma l'allerta si ripete da sola ogni 4 minuti circa */
    const a = s.alert, again = () => { if (!net || !s.on || s.alert !== a || a.acked) return; net.dsc({ kind:"distress", nature:nat, pos:myPos().join(" "), repeat:true }); SND.distress(); addLog("TX DISTRESS (REPEAT) " + nat); s.msg = "DISTRESS REPEATED · " + nat + " · WAITING ACK"; draw(); a.t = setTimeout(again, 240000); };
    a.t = setTimeout(again, 240000);
    return;
  }
  const wait = mission && mission.start === "false" ? 30000 : 7000;
  later(() => { if (!s.on || !s.alert) return; s.alert.acked = true; ev("ack-distress"); SND.dack(); addLog("RX DISTRESS ACK"); s.msg = "DISTRESS ACK · 002320011 COASTGUARD"; draw(); }, wait);
}

/* ---- tasti ---- */
function key(k) {
  audio(); SND.click();
  if (k === "pwr") {
    s.on = !s.on; s.menu = null; s.edit = null; s.tx = false;
    if (!s.on) { if (s.alert) { ev("off-after-distress"); clearTimeout(s.alert.t); } s.alert = null; stopRxAlarm(); s.rxDistress = null; s.pending = null; s.pendingGrp = null; s.msg = ""; s.cover = false; }
    else { s.msg = "MMSI " + (net ? net.me().mmsi + " · " + net.me().name : "235899980"); startGps(); }
    return draw();
  }
  if (!s.on) { toast("The radio is off: press ON/OFF"); return; }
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
  else if (k === "dw") { s.dw = !s.dw; if (s.dw && s.ch === 16) s.msg = "DW: CHOOSE A CHANNEL OTHER THAN 16"; }
  else if (k === "menu") openMenu("main");
  else if (k === "ent" && s.rxDistress) {
    const d = s.rxDistress; s.rxDistress = null; stopRxAlarm(); s.prev = s.ch; s.ch = 16;
    s.msg = `DISTRESS ${d.name} ACCEPTED · LISTEN ON CH 16`; addLog("ACCEPT DISTRESS " + d.name);
  }
  else if (k === "ent" && s.pendingGrp) {
    const g = s.pendingGrp; s.pendingGrp = null; s.prev = s.ch; s.ch = g.wch;
    s.msg = `GROUP CALL ACCEPTED · ${g.group} · CH ${pad(g.wch)}`; addLog("ACCEPT GROUP " + g.name);
  }
  else if (k === "ent" && s.pending && net) {
    const c = s.pending; s.pending = null; net.dsc({ kind:"ack", to:c.from, wch:c.wch });
    s.prev = s.ch; s.ch = c.wch; s.msg = "ACK SENT → " + c.name + " · CH " + pad(c.wch); addLog("TX ACK " + c.name);
  }
  else if (k === "ent") s.msg = "ENTER: OPEN THE MENU FIRST";
  else if (k === "left" || k === "right") s.msg = "◀ ▶ CHANGE SCREEN IN THE DSC MENU";
  draw();
}

function ptt(down) {
  audio();
  if (!s.on) { if (down) toast("The radio is off"); return; }
  if (s.menu || s.edit) return;
  if (down && !s.tx) SND.pttDown(); else if (!down && s.tx) SND.pttUp();
  if (net) {
    if (down && cls.muted) { s.msg = "TX INHIBITED BY COAST STATION"; draw(); toast("The instructor has muted your transmitter"); return; }
    if (down && !s.tx && DUPLEX.has(s.ch)) s.msg = `CH ${pad(s.ch)} DUPLEX · ONLY THE COAST STATION HEARS YOU`;
    if (down && !s.tx && s.ch === 16 && cls.sil && cls.sil.about !== net.me().mmsi) { s.msg = "SEELONCE MAYDAY · CH 16 ONLY FOR DISTRESS TRAFFIC"; addLog("TX DURING SEELONCE MAYDAY"); }
    if (down) { if (s.tx) return; s.tx = true; draw(); net.startRec().then(ok => { if (!ok) { s.tx = false; draw(); } }); }
    else if (s.tx) { s.tx = false; net.stopRec(false, s.ch); addLog("TX VOICE CH " + pad(s.ch)); draw(); }
    return;
  }
  s.tx = down; draw();
  if (down || !mission || !mission.say || flags.has("say")) return;
  if (mission.say.when(s, flags)) showSay();
  else toast("Not yet: complete the steps before the voice call");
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
  return r1 + `<div class="mid"><div class="ch">${pad(s.ch)}</div><div class="pos">LAT ${myPos()[0]}<br>LON ${myPos()[1]}<br>UT ${s.utc} · <span class="psrc">${posSrc()}</span></div></div>${net && (cls.sil || cls.muted) ? `<div class="sil">${cls.sil ? "SEELONCE MAYDAY · " + cls.sil.name : ""}${cls.sil && cls.muted ? " · " : ""}${cls.muted ? "TX INHIBITED" : ""}</div>` : ""}<div class="msg">${s.msg}</div>`;
}
function draw() {
  if (!el) return;
  const L = el.querySelector(".lcd");
  L.className = "lcd" + (s.on ? "" : " off") + (((s.alert && !s.alert.acked) || s.rxDistress) && s.on ? " alarm" : "");
  L.innerHTML = lcd();
  el.querySelector('[data-k="pwr"]').classList.toggle("lit", s.on);
  el.querySelector('[data-k="hl"]').classList.toggle("on", s.on && s.hi);
  el.querySelector('[data-k="dw"]').classList.toggle("on", s.on && s.dw);
  el.querySelector('[data-k="menu"]').textContent = s.menu ? "BACK" : "MENU";
  el.querySelector(".dz").classList.toggle("open", s.cover);
  el.querySelector(".ptt").classList.toggle("tx", s.tx);
  el.querySelector("#r-vol").value = s.vol; el.querySelector("#r-sql").value = s.sql;
  sound(); goals(); beat();
}

function goals() {
  if (!mel) return;
  if (!mission) { mel.innerHTML = '<p class="mute">Scegli una missione: la radio controlla da sola se fai i passi giusti. Oppure usala liberamente.</p>'; return; }
  const ok = mission.goals.map(g => g[1](s, flags));
  const done = ok.every(Boolean);
  mel.querySelector(".gl").innerHTML = mission.goals.map((g, i) => `<div class="goal ${ok[i] ? "ok" : ""}"><i>${ok[i] ? "✓" : ""}</i><span>${BI(g[0][0], g[0][1])}</span></div>`).join("");
  const fin = mel.querySelector(".fin");
  if (done && !fin.innerHTML) { fin.innerHTML = '<p class="pass"><b>Mission completed.</b> <span class="tr">' + (window.LANG === "en" ? "Missione completata." : "") + '</span></p>'; onDone(mission.id); }
}

function showSay() {
  sayOpen = true;
  const box = mel.querySelector(".say"), sy = mission.say;
  const order = sy.opts.map((t, i) => i).sort(() => Math.random() - .5);
  box.innerHTML = '<h3>What do you say?</h3><div class="opts">' + order.map(i => `<button class="opt" data-i="${i}">${sy.opts[i]}</button>`).join("") + '</div>';
  box.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    if (i === sy.c) { b.classList.add("ok"); ev("say"); box.insertAdjacentHTML("beforeend", `<div class="why">${BI(sy.why, sy.whye)}</div>`); box.querySelectorAll(".opt").forEach(x => x.disabled = true); draw(); }
    else { b.classList.add("ko"); b.disabled = true; }
  });
}

/* a schermo intero si vede solo la radio: avvisi e NAVTEX vanno dentro l'elemento a schermo intero */
const host = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
function toast(t) {
  document.querySelector(".toast")?.remove();
  const d = document.createElement("div"); d.className = "toast"; d.textContent = t; d.setAttribute("role", "status");
  host().appendChild(d); setTimeout(() => d.remove(), 2200);
}

function start(id) {
  fresh(); mission = MISSIONS.find(m => m.id === id) || null;
  if (mission) {
    mel.innerHTML = `<h3>${BI(mission.t, mission.te)}</h3><p>${BI(mission.d, mission.de)}</p><div class="gl"></div><div class="say"></div><div class="fin"></div>`;
    if (mission.start === "false") { s.on = true; s.vol = 5; s.sql = 3; s.hi = true; distressSent("UNDESIGNATED"); s.msg = "DISTRESS SENT · UNDESIGNATED · WAITING ACK"; }
  }
  draw();
}

function mount(root, missionBox, done) {
  el = root; mel = missionBox; onDone = done || onDone;
  el.innerHTML = `
  <div class="rset"><div class="radio" aria-label="Simulated VHF DSC Class D radio">
    <div class="brand"><b>VHF DSC · CLASS D</b><span>simulator</span></div>
    <div class="lcd" aria-live="polite"></div>
    <div class="kpanel"><div class="keys">
      <button class="key pw" data-k="pwr" aria-label="Power: ON/OFF"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg><small>ON/OFF</small><i class="led"></i></button>
      <button class="key k16" data-k="16" aria-label="Channel 16 / 9">16/9</button>
      <button class="key" data-k="hl" aria-label="High or low power">H/L</button>
      <button class="key" data-k="dw" aria-label="Dual Watch">DW</button>
    </div>
    <div class="kgroups">
      <div class="kg kch"><span class="kcap">CHANNEL</span>
        <button class="key" data-k="up" aria-label="Channel up (in the menu: item above)">▲<small>CH +</small></button>
        <button class="key" data-k="down" aria-label="Channel down (in the menu: item below)">▼<small>CH −</small></button>
      </div>
      <div class="kg kmenu"><span class="kcap">DSC MENU</span>
        <button class="key mkey" data-k="menu">MENU</button>
        <div class="krow3">
          <button class="key nav" data-k="left" aria-label="Left arrow: previous menu screen">◀<small>BACK</small></button>
          <button class="key ent" data-k="ent">ENTER</button>
          <button class="key nav" data-k="right" aria-label="Right arrow: next menu screen">▶<small>NEXT</small></button>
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
        <button class="btn-d" aria-label="Hold DISTRESS for 5 seconds">DISTRESS</button>
        <button class="cover" aria-label="Protective cover: tap to lift it"><span class="hinge"></span><span class="lift">▲ LIFT THE COVER</span></button>
      </div>
      <p class="dzhint">The DISTRESS button is under a hinged red cover, as on real radios.</p>
    </div>
    </div>
    <div class="micwrap">
      <svg class="cord" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 0 v8 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 c-14 4 14 8 0 12 v20" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>
      <button class="ptt" aria-label="Microphone: hold the PTT button to talk">
        <span class="pttkey">PTT</span>
        <span class="mbody"><span class="grill"></span><span class="txled">TX</span><span class="mlab">hold to talk</span></span>
      </button>
    </div>
  </div>`;
  el.querySelectorAll(".key").forEach(b => b.onclick = () => key(b.dataset.k));
  el.querySelector("#r-vol").oninput = e => { audio(); s.vol = +e.target.value; draw(); };
  el.querySelector("#r-sql").oninput = e => { audio(); s.sql = +e.target.value; draw(); };
  el.querySelector(".cover").onclick = () => { s.cover = true; draw(); };
  const fill = el.querySelector(".fill"), bd = el.querySelector(".btn-d");
  const stop = () => { if (!hold) return; cancelAnimationFrame(hold.raf); if (!hold.done) { s.msg = s.on ? "HOLD DISTRESS ABOUT 5 SECONDS" : ""; draw(); } hold = null; fill.style.width = "0"; };
  bd.addEventListener("pointerdown", e => {
    e.preventDefault(); audio();
    if (!s.on) { toast("Switch the radio on first"); return; }
    if (s.alert) { toast("Alert already sent"); return; }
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
  /* PTT: resta premuto finché il dito non si alza davvero. Su Android la pressione lunga può generare
     pointercancel o il menu contestuale: non chiudono la trasmissione, la chiudono solo il rilascio
     (pointerup, touchend, mouseup, tasto) o l'app che va in secondo piano. */
  const p = el.querySelector(".ptt");
  const up = () => { if (!held) return; held = false; if (s.tx) ptt(false); };
  p.addEventListener("pointerdown", e => { e.preventDefault(); try { p.setPointerCapture(e.pointerId); } catch (x) {} held = true; ptt(true); });
  p.addEventListener("touchstart", e => { e.preventDefault(); if (!held) { held = true; ptt(true); } }, { passive: false });
  p.addEventListener("contextmenu", e => e.preventDefault());
  el.addEventListener("contextmenu", e => { if (e.target.closest(".ptt,.key,.btn-d,.cover")) e.preventDefault(); });
  if (!pttGlobal) {
    pttGlobal = true;
    document.addEventListener("pointerup", () => up(), true);
    document.addEventListener("mouseup", () => up(), true);
    document.addEventListener("touchend", e => { if (!e.touches.length) up(); }, true);
    document.addEventListener("touchcancel", e => { if (!e.touches.length) up(); }, true);
    window.addEventListener("blur", () => up());
    document.addEventListener("visibilitychange", () => { if (document.hidden) up(); });
  }
  p.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); held = true; ptt(true); } });
  p.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
  start(mission ? mission.id : null);
  startGps();
}

function stopAudio() { if (noise) noise.gain.value = 0; stopGps(); }

/* ---- messaggi dagli altri simulatori ---- */
let rxAlarm = null;
function startRxAlarm() { stopRxAlarm(); SND.distress(); rxAlarm = setInterval(() => { if (!s.on || !s.rxDistress) return stopRxAlarm(); SND.distress(); }, 3600); }
function stopRxAlarm() { clearInterval(rxAlarm); rxAlarm = null; }
function burst(ms) { if (!noise || !s.on) return; noise.gain.setTargetAtTime(s.vol / 10 * .12, ctx.currentTime, .01); setTimeout(sound, ms); }
function netIn(m) {
  if (!s || !s.on || !net) return;
  const meM = net.me().mmsi, nm = m.name || m.from;
  if (m.type === "voice") {
    const hear = m.ch === s.ch || (s.dw && m.ch === 16);
    if (!hear) return;
    const why = t => { addLog(t); s.msg = t; draw(); };   // perché una voce non si sente: anche sul display
    if (DUPLEX.has(+m.ch) && !/^00/.test(String(m.from))) { why(`CH ${pad(m.ch)} DUPLEX · ${nm} NOT HEARD (SHIP TO SHIP)`); return; }
    const L = link(m.pos, m.pw), sig = L.voice;
    if (!sig) { why("NO SIGNAL " + nm + " · OUT OF RANGE"); return; }                       // troppo lontano per questa potenza
    if (s.sql > sig) { why("SQL " + s.sql + " · WEAK SIGNAL " + nm + " (" + sig + ")"); return; }   // squelch chiuso: non si sente niente
    if (s.tx) { why("MISSED " + nm + " (YOU WERE TRANSMITTING)"); return; }   // simplex: chi trasmette non riceve
    s.rx = true; s.noisy = sig <= 3 ? sig : 0;
    s.msg = "RX " + nm + " · CH " + pad(m.ch) + " · SIG " + sig + (L.nm != null && !L.remote ? " · " + (L.nm < 10 ? L.nm.toFixed(1) : Math.round(L.nm)) + " NM" : "");
    addLog("RX VOICE " + nm + " CH " + pad(m.ch) + " SIG " + sig); draw(); burst(180);
    setTimeout(() => net && net.play(m, s.vol / 10 * (sig <= 3 ? .45 + sig * .15 : 1), () => { s.rx = false; s.noisy = 0; burst(150); if (s.msg.startsWith("RX " + nm)) s.msg = ""; draw(); }, false, { weak: sig <= 3 ? sig : 0 }), 160);
    return;
  }
  if (m.type === "ctl") { classCtl(m, meM, nm); return; }
  if (m.type !== "dsc") return;
  if (m.to && m.to !== meM) return;
  if (!link(m.pos, m.pw).dsc) { addLog("DSC NOT RECEIVED " + nm + " · OUT OF RANGE"); return; }   // troppo lontano anche per il DSC
  switch (m.kind) {
    case "ind": s.pending = { from:m.from, name:nm, wch:m.wch }; SND.ind(); setTimeout(SND.ind, 700); s.menu = null;
      s.msg = `DSC ${m.cat} FROM ${nm} ${m.from} · CH ${pad(m.wch)} · ENTER = ACK`; addLog("RX IND " + nm + " " + m.cat); break;
    case "ack": SND.ack(); s.prev = s.ch; s.ch = m.wch; s.msg = "ACK " + nm + " · ABLE · CH " + pad(m.wch); addLog("RX ACK " + nm); break;
    case "posreq": { const [la, lo] = myPos(); net.dsc({ kind:"pos", to:m.from, pos:la + " " + lo }); s.msg = "POS SENT → " + nm; addLog("RX POS REQ " + nm); break; }
    case "pos": SND.ack(); s.msg = `POS ${nm}: ${m.pos} · UT ${s.utc}`; addLog("RX POS " + nm); break;
    case "all":
      if (m.cat === "DISTRESS RELAY" && m.about === meM) { SND.ack(); s.msg = `DISTRESS RELAY OF YOUR ALERT BY ${nm}`; addLog("RX DISTRESS RELAY (OWN) " + nm); break; }   // il proprio soccorso ritrasmesso: niente allarme
      if (m.cat === "DISTRESS RELAY") {
        const who = m.aboutName || m.about || "?";
        s.rxDistress = { from:m.about || m.from, name:who, nature:m.nature, pos:m.pos, relay:true }; startRxAlarm();
        s.prev = s.ch; s.ch = 16; s.menu = null; s.edit = null;
        s.msg = `DISTRESS RELAY FROM ${nm} · ${who} · ${m.nature || ""} · ${m.pos || ""} · ENTER = ACCEPT`; addLog("RX DISTRESS RELAY " + nm + " → " + who); break;
      }
      (m.cat === "URGENCY" ? SND.urgency : SND.safety)(); s.prev = s.ch; s.ch = 16; s.menu = null; s.msg = `DSC ${m.cat} ALL SHIPS FROM ${nm} · CH 16`; addLog("RX " + m.cat + " " + nm); break;
    case "dack":
      if (m.about === meM && s.alert) { s.alert.acked = true; clearTimeout(s.alert.t); ev("ack-distress"); SND.dack(); s.msg = "DISTRESS ACK · " + m.from + " " + nm + " · CH 16"; addLog("RX DISTRESS ACK " + nm); }
      else {
        SND.dack(); addLog("RX DISTRESS ACK " + nm + " → " + (m.aboutName || m.about));
        /* la Guardia Costiera ha confermato: l'allarme ricevuto si ferma da solo */
        if (s.rxDistress && s.rxDistress.from === m.about) { s.rxDistress = null; stopRxAlarm(); }
        s.msg = `DISTRESS ACK ${nm} → ${m.aboutName || m.about} · CH 16`;
      }
      break;
    case "distress":
      /* allarme ricevuto: suona finché non lo accetti con ENTER (la Classe D non conferma via DSC) */
      s.rxDistress = { from:m.from, name:nm, nature:m.nature, pos:m.pos }; startRxAlarm();
      s.prev = s.ch; s.ch = 16; s.menu = null; s.edit = null;
      s.msg = `DISTRESS FROM ${nm} ${m.from} · ${m.nature} · ${m.pos} · ENTER = ACCEPT`; addLog("RX DISTRESS " + nm + (m.repeat ? " (REPEAT)" : "")); break;
    case "test": SND.ack(); net.dsc({ kind:"testack", to:m.from }); s.msg = `TEST CALL FROM ${nm} · ACK SENT AUTOMATICALLY`; addLog("RX TEST " + nm); break;
    case "testack": SND.ack(); s.msg = `TEST ACK FROM ${nm} · DSC OK`; addLog("RX TEST ACK " + nm); break;
    case "grp": {
      const g = GRP().find(c => c[1] === m.group); if (!g) return;   // non sono in quel gruppo
      s.pendingGrp = { from:m.from, name:nm, group:g[0], wch:m.wch }; SND.grp(); setTimeout(SND.grp, 900); s.menu = null;
      s.msg = `DSC GROUP ${m.cat} FROM ${nm} · ${g[0]} · CH ${pad(m.wch)} · ENTER = ACCEPT`; addLog("RX GROUP " + nm + " " + g[0] + " " + m.cat); break;
    }
  }
  draw();
}
/* NAVTEX ricevuto dalla stazione costiera: una stampa sullo schermo, finché non la chiudi */
function showNavtex(text, id) {
  let d = document.getElementById("navtex");
  if (!d) { d = document.createElement("div"); d.id = "navtex"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "NAVTEX"); }
  host().appendChild(d);
  d.innerHTML = '<div class="nvx"><div class="nvh"><b>NAVTEX · 518 kHz</b><button type="button" aria-label="Close">✕</button></div><pre></pre></div>';
  d.querySelector("pre").textContent = text;
  d.querySelector("button").onclick = () => d.remove();
}
/* comandi di classe dalla console: valgono solo se arrivano dalla stazione costiera della stanza */
function classCtl(m, meM, nm) {
  if (!net || !net.isCoast || !net.isCoast(m.from)) return;
  if (m.k === "seelonce") {
    if (m.on) { cls.sil = { about:m.about, name:m.aboutName || m.about }; if (s.on) { s.msg = `SEELONCE MAYDAY · ${nm}`; addLog("RX SEELONCE MAYDAY " + nm); } }
    else { cls.sil = null; if (s.rxDistress && (!m.about || s.rxDistress.from === m.about)) { s.rxDistress = null; stopRxAlarm(); }   // soccorso finito: l'allarme ricevuto si spegne
      if (s.on) { s.msg = `SEELONCE FEENEE · ${nm} · NORMAL TRAFFIC`; addLog("RX SEELONCE FEENEE " + nm); } }
  } else if (m.k === "mute" && m.to === meM) {
    cls.muted = !!m.on; if (m.on && s.tx) { s.tx = false; net.stopRec(true); }
    s.msg = m.on ? "TX INHIBITED BY COAST STATION" : "TX ENABLED"; addLog(s.msg);
  } else if (m.k === "kick" && m.to === meM) {
    toast("The instructor removed you from the room"); if (window.Online) Online.leave(); return;
  } else if (m.k === "reset") {
    cls = { sil:null, muted:false }; if (s.alert) clearTimeout(s.alert.t); s.alert = null; stopRxAlarm(); s.rxDistress = null; s.pending = null; s.pendingGrp = null; s.menu = null; s.edit = null;
    if (s.tx) { s.tx = false; net.stopRec(true); }
    s.prev = s.ch; s.ch = 16; s.msg = "ROOM RESET BY " + nm + " · CH 16"; addLog("RX RESET " + nm);
  } else if (m.k === "navtex" && m.text) {
    showNavtex(String(m.text), m.id); SND.ack(); addLog("RX NAVTEX " + (m.id || nm)); if (s.on) s.msg = "NAVTEX RECEIVED " + (m.id || "");
  } else if (m.k === "ping") { beat(true); return; }
  else return;
  draw();
}
function setNet(n) { net = n; cls = { sil:null, muted:false }; beatK = ""; clearInterval(beatI); beatI = n ? setInterval(() => beat(true), 30000) : null; if (n) stopGps(); else startGps(); if (n) { const wasOn = s && s.on; mission = null; fresh(); if (wasOn) { s.on = true; s.msg = "MMSI " + n.me().mmsi + " · " + n.me().name; } if (mel) mel.innerHTML = ""; s.myName = n.me().name; s.myMmsi = n.me().mmsi; } draw(); }
function pttRelease() { held = false; if (s && s.tx) ptt(false); }
const pttHeld = () => held;

const audioCtx = () => { audio(); return ctx; };
function lcdMsg(t) { if (!s || !s.on) return; s.msg = t; addLog(t); draw(); }
return { mount, start, MISSIONS, stopAudio, netIn, setNet, pttRelease, pttHeld, toast, audioCtx, lcdMsg, myPos, fakePos, power, setPosMode, posMode: () => posMode };
})();
