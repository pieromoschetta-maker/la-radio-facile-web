{
const D = window.DATA, $ = s => document.querySelector(s), main = $("#main");
const EN = window.LANG === "en";
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- memoria locale ---------- */
const KEY = "src-radio-facile-v1";
let store = { q:{}, radio:{}, exams:[], seen:{} };
try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const mark = (id, ok) => { const r = store.q[id] || { ok:0, ko:0 }; ok ? r.ok++ : r.ko++; r.last = ok ? 1 : 0; store.q[id] = r; save(); };
const chStats = n => { const qs = D.quiz.filter(q => !n || q.ch === n); const done = qs.filter(q => store.q[q.id]?.last === 1).length; return { done, tot: qs.length, pct: Math.round(done / qs.length * 100) }; };
const wrongs = () => D.quiz.filter(q => store.q[q.id]?.last === 0);
const CTY = window.COUNTRIES || [];
/* bandiere vere (immagini): le emoji delle bandiere su Windows si vedono come lettere */
const FCODE = { UK:"gb", BVI:"vg", USA:"us" };
const FL = (code, cls = "") => `<img class="flag ${cls}" src="img/flags/${FCODE[code] || String(code).toLowerCase()}.svg" alt="" loading="lazy">`;
/* Tu · La tua barca · Identità: tre colori e tre disegni, sempre uguali */
const TRIO_ICO = {
  you: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21v-1.5A5.5 5.5 0 0 1 10.5 14h3a5.5 5.5 0 0 1 5.5 5.5V21"/>',
  boat: '<path d="M12 3v12M12 4l6 9h-6M12 6l-5 7h5"/><path d="M3 16h18l-2.5 4h-13z"/>',
  id: '<path d="M12 10v11M9 21h6"/><circle cx="12" cy="8" r="2"/><path d="M8.5 4.5a5 5 0 0 0 0 7M15.5 4.5a5 5 0 0 1 0 7M6 2a8.5 8.5 0 0 0 0 12M18 2a8.5 8.5 0 0 1 0 12"/>'
};
const trioCard = (k, title, sub, body) => `<div class="tcard t-${k}"><div class="th"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRIO_ICO[k]}</svg><div><b>${title}</b><span>${sub}</span></div></div>${body ? `<p>${body}</p>` : ""}</div>`;
const trio = (a = "", b = "", c = "", big = false) => `<div class="trio${big ? " big" : ""}">
  ${trioCard("you", T("Tu","You"), T("Certificato dell'operatore (SRC)","Operator certificate (SRC)"), a || T("Viene con te, vale per tutta la vita.","Goes with you, valid for life."))}
  ${trioCard("boat", T("La tua barca","Your boat"), T("Licenza di stazione","Ship station licence"), b || T("Resta con la barca.","Stays with the boat."))}
  ${trioCard("id", T("Identità","Identity"), "Call sign · MMSI", c || T("Assegnati alla barca con la licenza.","Assigned to the boat with the licence."))}</div>`;
const flagRow = (n = 14) => `<span class="flagrow">${CTY.slice(0, n).map(c => FL(c.code)).join("")}</span>`;
/* riquadri delle schede (come nel libro) */
const sbox = x => `<div class="sbox" style="--bc:${x.col || "var(--sea)"}">${x.tag ? `<span class="stag">${x.tag}</span>` : ""}<div class="sbh">${x.flag ? FL(x.flag === "gb" ? "UK" : x.flag.toUpperCase(), "big") : ""}<div><h4>${x.t}</h4>${x.s ? `<span class="ssub">${x.s}</span>` : ""}</div></div>${x.fig ? fig(x.fig) : ""}${x.intro ? `<p>${x.intro}</p>` : ""}${x.p ? `<ul>${x.p.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}${x.o ? `<ol class="sol">${x.o.map(t => `<li>${t}</li>`).join("")}</ol>` : ""}${x.tbl ? `<div class="tscroll"><table class="ntb gt"><thead><tr>${x.tbl.h.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${x.tbl.r.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<td><b>${c}</b></td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}${x.fig2 ? fig(x.fig2) : ""}${x.rows ? `<div class="calls"><div class="ch"><span>DSC</span><span></span><span>VOICE</span></div>${x.rows.map(([a, b, c, col]) => `<div class="cr" style="--cc:${col}"><span class="cd">${a}</span><span class="ca">→</span><span class="cv">${b}</span><small>${c}</small></div>`).join("")}</div>` : ""}${x.steps ? `<div class="prio">${x.steps.map((v, i) => `<span style="--i:${i}">${i + 1}. ${v}</span>`).join("<b>›</b>")}</div>` : ""}${x.q ? `<blockquote class="defq">${x.q}${x.qs ? `<span>${x.qs}</span>` : ""}</blockquote>` : ""}${x.tb ? `<table class="ntb"><thead><tr><th></th><th>${x.th[0]}</th><th>${x.th[1]}</th></tr></thead><tbody>${x.tb.map(([a, b], i) => `<tr><td>${i + 1}</td><td><b>${a}</b></td><td>${b}</td></tr>`).join("")}</tbody></table>` : ""}${x.lt ? `<div class="dlg lt">${x.lt.map(([l, t]) => `<p>${l ? `<i>${l}</i>` : ""}<span>${t}</span></p>`).join("")}</div>` : ""}${x.d ? `<div class="dlg">${x.d.map(([w, t]) => w ? `<p><b>${w}:</b> ${t}</p>` : `<p class="sw">${T("Entrambe passano dal canale","Both switch from channel")} <i>${t.replace("→", `</i> ${T("al canale","to channel")} <i>`)}</i></p>`).join("")}</div>` : ""}</div>`;
const DOCS = () => sbox({ tag: T("Attenzione","Careful"), t: T("Due documenti, due cose diverse","Two documents, two different things"), col: "#b85d00",
  p: [T("La <b>licenza di stazione</b> appartiene alla barca: le dà un call sign e un MMSI.","The <b>ship station licence</b> belongs to the boat: it gives the boat a call sign and an MMSI."),
      T("Il <b>certificato dell'operatore</b> appartiene a te.","The <b>operator certificate</b> belongs to you.")] }) + trio();

/* ---------- testata ---------- */
const APP = "Marine Radio Made Easy";
const TITLES = { radio:"RADIO · VHF-DSC simulator", istruttore:"COAST STATION console", home:APP, studio:T("Studio","Study"), schede:T("Schede rapide","Quick cards"), quiz:"Quiz", esame:T("Simulazione d'esame","Mock exam"), pratica:T("Pratica","Practice"), quale:T("Quale procedura?","Which procedure?"), scenari:T("Scenari d'esame","Exam scenarios"), fonetico:T("Alfabeto fonetico","Phonetic alphabet"), ripasso:T("Ripasso errori","Review mistakes"), paesi:T("Licenze Paese per Paese","Licences by country") };
function head(r) {
  const cty = r.startsWith("paese-") && CTY.find(c => c.code === r.slice(6));
  const t = r.startsWith("cap-") ? T("Capitolo ","Chapter ") + r.slice(4) : r.startsWith("proc-") ? T("Procedura","Procedure") : cty ? cty.name : TITLES[r] || APP;
  $("#ttl").textContent = t;
  $("#back").hidden = r === "home" || ["studio","quiz","pratica","radio"].includes(r);
  const tab = r.startsWith("cap-") || r === "schede" || r === "paesi" || r.startsWith("paese-") ? "studio" : r === "esame" || r === "ripasso" ? "quiz" : r.startsWith("proc-") || ["quale","scenari","fonetico"].includes(r) ? "pratica" : r;
  document.querySelectorAll("nav.tabs a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + tab));
  const st = chStats(); $("#pill").textContent = st.pct + "% quiz";
}

/* ---------- IMMAGINI (dai libri «La radio facile» e «Marine Radio Made Easy») ---------- */
const FIG = {
  "Chi regola la radio di bordo": ["itu-imo", "ITU e IMO: chi fa le regole nel mondo", "ITU and IMO: who makes the rules worldwide"],
  "A bordo servono tre cose": ["a-bordo", "Radio omologata, licenza di stazione e certificato dell'operatore", "Approved radio, ship station licence and operator certificate"],
  "Call sign e licenza portatile": ["callsign", "Il nome della barca può ripetersi, il call sign no", "Many boats share a name: the call sign is unique"],
  "Il certificato SRC": ["certificato", "Esempio di certificato SRC (illustrazione)", "Example of an SRC certificate (illustration)"],
  "Chi usa la VHF": ["chi-usa", "In mare le ship stations, a terra le coast stations", "Ship stations at sea, coast stations on shore"],
  "Bande e frequenze": ["bande", "Le bande radio: la tua radio lavora in VHF", "The radio bands: your radio works on VHF"],
  "Come viaggiano le onde": ["onde", "VHF line of sight: oltre l'orizzonte radio il segnale non arriva", "VHF line of sight: beyond the radio horizon the signal does not arrive"],
  "La portata: 3 × √h": ["portata", "Si sommano gli orizzonti delle due antenne", "The horizons of the two antennas add up"],
  "Le classi delle radio VHF-DSC": ["classi", "Classe A, B e D: per l'esame SRC conta la D", "Class A, B and D: for the SRC exam, Class D counts"],
  "Cos'è il Distress": ["distress", "Pericolo grave e imminente: serve aiuto immediato", "Grave and imminent danger: immediate help is needed"],
  "Il Mayday a voce: MIRPDANIO": ["mirpdanio", "MIRPDANIO: la sequenza del Mayday", "MIRPDANIO: the Mayday sequence"],
  "I quattro tipi di chiamata": ["priorita", "Azione DSC e azione voce, in ordine di priorità", "DSC action and voice action, in order of priority"],
  "Potenza e capture effect": ["capture", "Sullo stesso canale vince il segnale più forte", "On the same channel the stronger signal wins"],
  "Antenna e batteria": ["antenne", "Vela: 3 dBi fascio largo. Motore: 6 dBi fascio stretto", "Sail: 3 dBi wide beam. Motor: 6 dBi narrow beam"],
  "Il set-up della radio": ["setup", "Comandi della radio VHF-DSC", "The controls of the VHF-DSC radio"],
  "La posizione": ["rilevamento", "Stessa barca: rilevamento dal faro e coordinate", "The bearing is taken from the lighthouse to the boat"],
  "I canali": ["simplex", "Simplex: una frequenza. Duplex: due frequenze", "Simplex: one frequency. Duplex: two frequencies"],
  "GMDSS in breve": ["gmdss-schema", "Due mezzi indipendenti per dare l'allarme", "Two independent means of raising the alarm"],
  "DSC: Digital Selective Calling": ["dsc-menu", "Il menu DSC: scegli il tipo di chiamata", "The DSC menu: choose the call type"],
  "MMSI: Maritime Mobile Service Identity": ["mmsi", "Le prime tre cifre (MID) indicano lo Stato", "The first three digits (MID) show the country"],
  "La gerarchia delle chiamate": ["gerarchia", "Prima il DSC, poi la voce", "First DSC, then voice"],
  "Chiamata individuale di routine con DSC": ["dsc-invia", "Dove sono il menu DSC e il tasto DISTRESS", "Where the DSC menu and the DISTRESS button are"],
  "Chiamata di gruppo": ["gruppo", "Suonano solo le radio del gruppo", "Only the radios in the group ring"],
  "Come inviare l'allerta DSC": ["distress-seq", "Prima l'allerta DSC, poi il Mayday a voce", "First the DSC alert, then the Mayday by voice"],
  "Cosa succede dopo": ["dopo", "Tu e la Guardia Costiera, passo per passo", "You and the Coastguard, step by step"],
  "Silenzio radio": ["silenzio", "Seelonce Mayday: tutte le altre stazioni tacciono", "Seelonce Mayday: all other stations keep silent"],
  "Falso allarme": ["falso", "Spegni, riaccendi sul 16, trasmetti la cancellazione", "Switch off, switch on again on 16, cancel by voice"],
  "Mayday relay": ["relay", "Nessun acknowledgement: dopo 5 minuti lanci tu il relay", "No acknowledgement: after 5 minutes you send the relay"],
  "DSC «All Ships»: stessa procedura per entrambe": ["urgency", "Urgency e Safety: stessa sequenza", "Urgency and Safety: the same sequence"],
  "Sicurezza: SÉCURITÉ": ["securite", "Un container alla deriva: messaggio di Sécurité", "A drifting container: a Sécurité message"],
  "Le 4 aree GMDSS": ["aree", "Da A1 (VHF) ad A4 (poli)", "From A1 (VHF) to A4 (polar areas)"],
  "EPIRB": ["epirb", "Le parti di un EPIRB", "The parts of an EPIRB"],
  "Registrare l'EPIRB": ["epirb-hex", "L'Hex ID di 15 caratteri è sull'etichetta", "The 15-character Hex ID is on the label"],
  "PLB": ["plb", "Il PLB si porta addosso", "You carry the PLB on you"],
  "SART": ["sart", "Il SART si vede a circa 5 nm da una nave e 30 nm da un elicottero", "The SART is seen at about 5 nm from a ship and 30 nm from a helicopter"],
  "NAVTEX": ["navtex", "Ricevitore NAVTEX con un avviso di burrasca", "A NAVTEX receiver with a gale warning"],
  "AIS": ["ais", "Sul plotter vedi le navi vicine con nome, rotta e velocità", "On the plotter you see nearby ships with name, course and speed"],
  "Soccorso organizzato": ["allerta", "Dall'EPIRB ai soccorsi: satelliti, stazione a terra, MCC, RCC", "From the EPIRB to the rescuers: satellites, ground station, MCC, RCC"]
};
/* figure che vanno prima di quella principale (come nel libro) */
const PRE = { "Le 4 aree GMDSS": ["gmdss", "Il GMDSS: satelliti, Guardia Costiera, navi e soccorsi collegati tra loro", "The GMDSS: satellites, Coastguard, ships and rescuers linked together"], "Come viaggiano le onde": ["mfhf", "Due modi di propagazione: l'onda di terra (MF) e l'onda di cielo (HF)", "Two ways of propagation: the ground wave (MF) and the sky wave (HF)"] };
const EXTRA = {};
/* in inglese le illustrazioni del libro inglese (cartella img/en) */
const EN_IMG = new Set(["gmdss-ship","epirb-man","epirb-amf","plb-amf","nearocean","ais-sart","navtex-print","navtex-range","ais-web","relay-menu","mfhf","itu-imo","a-bordo","callsign","certificato","chi-usa","bande","onde","portata","classi","mirpdanio","priorita","capture","antenne","setup","rilevamento","simplex","marina","gmdss-schema","dsc-menu","mmsi","gerarchia","dsc-invia","gruppo","distress-seq","dopo","silenzio","falso","relay","urgency","securite","gmdss","aree","epirb","epirb-cat","epirb-hex","plb","allerta","sart-radar","sart","mob","navtex","ais","copertina"]);
const IMG = n => EN && EN_IMG.has(n) ? `img/en/${n}.webp` : `img/${n}.webp`;
const cap = f => EN ? f[2] : f[1];
/* Libro su Amazon: sostituire con la pagina del libro (ASIN) quando c'è. */
const BOOK_URL = EN ? "https://www.amazon.com/s?k=Marine+Radio+Made+Easy+Piero+Moschetta" : "https://www.amazon.it/s?k=La+radio+facile+Piero+Moschetta";
const BOOK = EN ? "Marine Radio Made Easy" : "La radio facile";
const amz = (t = T("Acquista su Amazon","Buy on Amazon"), cls = "") => `<a class="btn amz ${cls}" href="${BOOK_URL}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19c4.5 2.6 11.5 2.6 16 0M17 17.5l3 1.5-.6-3.3"/><path d="M6 5h12v9H6z"/><path d="M9 5V3h6v2"/></svg>${t}</a>`;
const CH_COL = { 9:["#7a5a00","#e0b020"], 1:["#1d4e89","#3f86d8"], 2:["#0b6e8a","#27b0bf"], 3:["#2d3a8c","#6274e0"], 4:["#0e4a73","#2b8fbf"], 5:["#1b6e36","#3dbb6b"], 6:["#a51a13","#ea4a3d"], 7:["#b85d00","#f5a623"], 8:["#4f2a7d","#9a5bd0"] };
const CH_ICO = {
  1:'<rect x="24" y="10" width="52" height="70" rx="6"/><path d="M34 28h32M34 40h32M34 52h18"/><circle cx="66" cy="74" r="13" fill="#ffffff33"/><path d="M60 86l-3 12 9-5 9 5-3-12"/>',
  2:'<path d="M50 92V34M38 92l12-58 12 58M41 70h18"/><circle cx="50" cy="28" r="5" fill="#fff"/><path d="M34 14a24 24 0 0 0 0 28M66 14a24 24 0 0 1 0 28M22 6a38 38 0 0 0 0 44M78 6a38 38 0 0 1 0 44"/>',
  3:'<rect x="30" y="30" width="40" height="62" rx="9"/><path d="M42 30V8"/><rect x="38" y="40" width="24" height="18" rx="3" fill="#ffffff33"/><path d="M38 68h8M54 68h8M38 80h8M54 80h8"/>',
  4:'<rect x="40" y="34" width="20" height="30" rx="3" fill="#ffffff33"/><path d="M6 38h28v24H6zM66 38h28v24H66zM34 50h6M60 50h6M20 38v24M80 38v24M50 64v12M34 92a22 22 0 0 1 32 0"/><path d="M50 22a10 10 0 0 1 10 10M50 10a22 22 0 0 1 22 22"/>',
  9:'<rect x="20" y="10" width="60" height="80" rx="8"/><path d="M34 32l5 5 9-9M56 33h14M34 54l5 5 9-9M56 55h14M34 76l5 5 9-9M56 77h14"/>',
  5:'<rect x="6" y="38" width="28" height="24" rx="5" fill="#ffffff33"/><rect x="66" y="8" width="28" height="20" rx="5"/><rect x="66" y="40" width="28" height="20" rx="5"/><rect x="66" y="72" width="28" height="20" rx="5"/><path d="M34 50h14M48 18v64M48 18h18M48 50h18M48 82h18"/>',
  6:'<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="17"/><path d="M50 12v21M50 67v21M12 50h21M67 50h21" stroke-width="12" stroke="#ffffffcc"/>',
  7:'<path d="M50 8 94 86H6z" fill="#ffffff22"/><path d="M50 34v26"/><circle cx="50" cy="72" r="4" fill="#fff"/>',
  8:'<path d="M50 24V6"/><path d="M30 44a20 20 0 0 1 40 0z" fill="#ffffff33"/><rect x="30" y="44" width="40" height="48" rx="7"/><rect x="38" y="54" width="24" height="12" rx="3"/><path d="M18 30l-8-6M82 30l8-6M16 46H6M84 46h10"/>'
};
const chCover = (n, par = "xMidYMid slice") => { const [a, b] = CH_COL[n]; return `<svg class="cov" viewBox="0 0 320 180" preserveAspectRatio="${par}" aria-hidden="true">
  <defs><linearGradient id="cg${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#cg${n})"/><circle cx="250" cy="40" r="90" fill="#ffffff10"/><circle cx="250" cy="40" r="55" fill="#ffffff10"/>
  <path d="M0 150 C40 140 80 160 120 150 S200 140 240 150 S300 158 320 150 V180 H0Z" fill="#ffffff1f"/>
  <path d="M0 162 C50 154 90 170 140 162 S230 154 270 162 S310 168 320 164 V180 H0Z" fill="#ffffff26"/>
  <g transform="translate(196 22) scale(1.05)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${CH_ICO[n]}</g>
  <text x="22" y="150" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="96" fill="#ffffff2a">${n < 9 ? String(n).padStart(2, "0") : "A–Z"}</text></svg>`; };
const SMALL = ["distress", "plb", "mob", "ais", "navtex", "epirb", "setup", "certificato", "gruppo", "urgency"];
const qa = s => s.replace(/"/g, "&quot;");
const fig = (f, cls = "") => f ? `<figure class="fig ${cls} ${SMALL.includes(f[0]) ? "small" : ""}"><button class="zoom" data-z="${f[0]}" data-c="${qa(cap(f))}" aria-label="${T("Ingrandisci","Enlarge")}: ${qa(cap(f))}"><img src="${IMG(f[0])}" alt="${qa(cap(f))}" loading="lazy"></button><figcaption>${cap(f)}</figcaption></figure>` : "";
function bindZoom() {
  document.querySelectorAll(".zoom").forEach(b => b.onclick = () => {
    const d = document.createElement("dialog"); d.className = "lb";
    d.innerHTML = `<img src="${IMG(b.dataset.z)}" alt=""><p>${b.dataset.c}</p><button class="btn" autofocus>${T("Chiudi","Close")}</button>`;
    document.body.append(d); d.showModal();
    const close = () => { d.close(); d.remove(); };
    d.querySelector("button").onclick = close; d.onclick = e => { if (e.target === d) close(); }; d.onclose = () => d.remove();
  });
}
const seenKey = (n, i) => n + "-" + i;
const chRead = n => { const t = D.study[n].length, r = D.study[n].filter((_, i) => store.seen?.[seenKey(n, i)]).length; return { r, t, pct: Math.round(r / t * 100) }; };
const ring = (pct, lab, col = "var(--or)") => `<div class="ring" style="--p:${pct};--rc:${col}" role="img" aria-label="${lab}: ${pct}%"><span>${pct}%</span></div>`;
const ICO = {
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r=".6" fill="currentColor"/>',
  esame: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  radio: '<rect x="4" y="8" width="16" height="13" rx="2"/><path d="M8 8l8-5M8 13h5M8 16h3"/><circle cx="16" cy="15" r="2"/>',
  studio: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5"/><path d="M8 7h7M8 11h5"/>',
  prat: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  fon: '<path d="M4 18 8 6l4 12M5.5 14h5M14 6h4a3 3 0 0 1 0 6h-4zm0 6h4.5a3 3 0 0 1 0 6H14z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- HOME ---------- */
/* disegno della radio per la «porta» del simulatore */
const RADIO_ART = `<svg viewBox="0 0 320 200" role="img" aria-label="VHF DSC radio">
  <defs><linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4248"/><stop offset="1" stop-color="#1c2125"/></linearGradient>
  <linearGradient id="lc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9d98a"/><stop offset="1" stop-color="#8fb860"/></linearGradient></defs>
  <rect x="8" y="22" width="248" height="150" rx="18" fill="url(#rb)"/>
  <rect x="24" y="38" width="128" height="70" rx="8" fill="url(#lc)"/>
  <text x="40" y="96" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="56" fill="#1d2a12">16</text>
  <text x="104" y="60" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="13" fill="#1d2a12">DSC</text>
  <text x="104" y="76" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="13" fill="#1d2a12">HI</text>
  ${[0,1,2].map(i => `<rect x="${166 + i * 28}" y="40" width="22" height="18" rx="4" fill="#4a5258"/>`).join("")}
  <rect x="166" y="66" width="78" height="18" rx="4" fill="#4a5258"/><rect x="190" y="90" width="30" height="18" rx="4" fill="#ff7a45"/>
  <rect x="166" y="90" width="20" height="18" rx="4" fill="#4a5258"/><rect x="224" y="90" width="20" height="18" rx="4" fill="#4a5258"/>
  <rect x="24" y="122" width="220" height="34" rx="8" fill="#d7261e"/><text x="134" y="145" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="16" fill="#fff" letter-spacing="2">DISTRESS</text>
  <path d="M256 120c28 0 28 30 40 30" fill="none" stroke="#11161a" stroke-width="4"/>
  <rect x="270" y="132" width="44" height="62" rx="16" fill="#1c2125"/><circle cx="292" cy="152" r="9" fill="#2b3136"/>
  <g fill="none" stroke="#ffb08f" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M276 40a26 26 0 0 1 0 36"/><path d="M290 30a42 42 0 0 1 0 56"/></g></svg>`;

const mt = m => EN ? m.te || m.t : m.t, md = m => EN ? m.de || m.d : m.d;
function home() {
  const st = chStats(), w = wrongs().length, last = store.exams.at(-1);
  const lc = store.lastCh || 1, c = D.chapters.find(x => x.n === lc), cr = chRead(lc);
  const totR = D.chapters.reduce((a, x) => a + chRead(x.n).r, 0), totT = D.chapters.reduce((a, x) => a + D.study[x.n].length, 0);
  const mDone = Radio.MISSIONS.filter(m => store.radio[m.id]).length, mTot = Radio.MISSIONS.length;
  const nextM = Radio.MISSIONS.filter(m => !store.radio[m.id]).slice(0, 3);
  main.innerHTML = `<div class="hello"><h1>${T("Preparati all'esame","Get ready for the exam")}</h1><p>${T("Scegli cosa fare oggi.","Choose what to do today.")}</p></div>
  <div class="doors">
    <a class="door dstudy" href="#studio"><span class="dimg"><img src="${IMG("scena")}" alt="" loading="lazy"></span><span class="dk">${T("Lo studio","Study")}</span><b>${T("STUDIA","STUDY")}</b>
      <span class="dp">${T("Capitoli illustrati, quiz e simulazione d'esame","Illustrated chapters, quizzes and a mock exam")}</span>
      <span class="dbar"><i style="width:${Math.round(totR / totT * 100)}%"></i></span><span class="dmeta">${totR} ${T("di","of")} ${totT} ${T("schede","cards")} · ${st.pct}% quiz</span>
      <span class="dgo">${store.lastCh ? T("Continua","Continue") : T("Inizia","Start")} ›</span></a>
    <a class="door dradio" href="#radio"><span class="dart">${RADIO_ART}</span><span class="dk">${T("Il simulatore","The simulator")}</span><b>RADIO</b>
      <span class="dp">${T("Usa una vera radio VHF-DSC: missioni, Mayday e chiamate online","Use a real VHF-DSC radio: missions, Mayday and online calls")}</span>
      <span class="dbar"><i style="width:${Math.round(mDone / mTot * 100)}%"></i></span><span class="dmeta">${mDone} ${T("di","of")} ${mTot} ${T("missioni","missions")}</span>
      <span class="dgo">▶ ${T("Inizia","Start")}</span></a>
  </div>

  <section class="zone zstudy" aria-labelledby="zs"><div class="zhead"><span class="zico">${ico("studio")}</span><h2 id="zs">${T("Studia","Study")}</h2></div>
    <a class="cont" href="#cap-${lc}"><span class="cthumb">${chCover(lc, "xMaxYMid slice")}</span><div><span class="kick">${store.lastCh ? T("Riprendi da qui","Pick up here") : T("Inizia da qui","Start here")} · ${T("Capitolo","Chapter")} ${lc}</span><h3>${c.t}</h3>
      <div class="bar"><i style="width:${cr.pct}%;background:var(--or)"></i></div><span class="small mute">${cr.r} ${T("di","of")} ${cr.t} ${T("schede","cards")}</span></div><span class="go" aria-hidden="true">›</span></a>
    <div class="statrow">
      <div>${ring(Math.round(totR / totT * 100), T("Schede lette","Cards read"), "var(--sea-l)")}<b>${T("Schede","Cards")}</b><span>${totR} ${T("di","of")} ${totT}</span></div>
      <div>${ring(st.pct, T("Domande giuste","Right answers"), "var(--ok)")}<b>Quiz</b><span>${st.done} ${T("giuste","right")}</span></div>
      <div>${ring(last ? last.pct : 0, T("Ultima simulazione","Last mock exam"), "var(--or)")}<b>${T("Esame","Exam")}</b><span>${last ? (last.pct >= 75 ? T("superato","passed") : T("da rifare","try again")) : T("non ancora","not yet")}</span></div>
    </div>
    <div class="quick">
      <a href="#quiz"><i>${ico("quiz")}</i>Quiz</a><a href="#esame"><i>${ico("esame")}</i>${T("Esame","Exam")}</a>
      <a href="#pratica"><i>${ico("prat")}</i>${T("Procedure","Procedures")}</a><a href="#fonetico"><i>${ico("fon")}</i>${T("Fonetico","Phonetic")}</a></div>
    ${w ? `<a class="alert" href="#ripasso"><b>${w}</b> ${w === 1 ? T("domanda sbagliata da ripassare","wrong answer to review") : T("domande sbagliate da ripassare","wrong answers to review")} ›</a>` : ""}
    <div class="hrow"><h3>${T("Gli 8 capitoli","The 8 chapters")}</h3><a href="#studio" class="small">${T("Vedi tutti","See all")}</a></div>
    <div class="carousel">${D.chapters.map(x => chCard(x)).join("")}</div>
    <div class="ptiles">
      ${ptile("#pratica", "distress-seq", T("Procedure","Procedures"), T("Metti in ordine Mayday, Pan Pan, Sécurité e Relay","Put Mayday, Pan Pan, Sécurité and Relay in order"))}
      ${ptile("#quale", "gerarchia", T("Quale procedura?","Which procedure?"), T("20 situazioni: Mayday, Pan Pan o Sécurité?","20 situations: Mayday, Pan Pan or Sécurité?"))}
      <a class="ptile pcty" href="#paesi"><span class="pflags">${CTY.slice(0, 9).map(c => FL(c.code)).join("")}</span><div><h3>${T("Licenze Paese per Paese","Licences by country")}</h3><p>${flagRow(8)}</p><p>${T(`${CTY.length} Paesi: licenza, call sign, MMSI e numeri di emergenza`, `${CTY.length} countries: licence, call sign, MMSI and emergency numbers`)}</p></div></a>
      ${ptile("#schede", "callsign", T("Schede rapide","Quick cards"), T("Le procedure in sintesi da tenere a bordo","The procedures in short, to keep on board"))}
    </div>
    <div class="bookbox"><a class="bbc" href="${BOOK_URL}" target="_blank" rel="noopener" aria-label="${T("Il libro La radio facile su Amazon","The book Marine Radio Made Easy on Amazon")}"><img src="${IMG("copertina")}" alt="${T("Copertina del libro La radio facile","Cover of the book Marine Radio Made Easy")}" loading="lazy"></a>
      <div><span class="kick">${T("Il libro dell'app","The book of the app")}</span><h3>«${BOOK}»</h3><p>${T("Il manuale completo per l'esame SRC di Piero Moschetta: procedure passo per passo, esempi in inglese radio ed esercizi.","Piero Moschetta's practical guide to the Short Range Certificate: procedures step by step, international radio language and exercises.")}</p>${amz(T("Vedi su Amazon","See it on Amazon"))}</div></div>
  </section>

  <section class="zone zradio" aria-labelledby="zr"><div class="zhead"><span class="zico">${ico("radio")}</span><h2 id="zr">Radio</h2><span class="zsub">${T("simulatore VHF-DSC","VHF-DSC simulator")}</span></div>
    <a class="rplay" href="#radio"><span class="rart">${RADIO_ART}</span><span><b>▶ ${T("Accendi la radio","Switch on the radio")}</b><span>${mDone ? `${mDone} ${T("di","of")} ${mTot} ${T("missioni completate","missions completed")}` : `${mTot} ${T("missioni come all'esame pratico","missions, like the practical exam")}`}</span></span></a>
    ${nextM.length ? `<h3>${T("Prossime missioni","Next missions")}</h3><ol class="mlist">${nextM.map(m => `<li><a href="#radio" data-goto="${m.id}"><b>${mt(m)}</b><span>${md(m)}</span></a></li>`).join("")}</ol>` : `<p class="rdone">${T("Tutte le missioni completate. Ora prova la radio online.","All missions completed. Now try the online radio.")}</p>`}
    <div class="rmodes"><a href="#radio" data-net="1"><b>🌐 Online</b><span>${T("Parla con un'altra radio, in una stanza con il codice","Talk to another radio, in a room with a code")}</span></a></div>
  </section>
`;
  main.querySelectorAll("[data-goto]").forEach(a => a.onclick = () => { sessionStorage.setItem("src-goto", a.dataset.goto); });
  main.querySelectorAll("[data-net]").forEach(a => a.onclick = () => { sessionStorage.setItem("src-goto", "net"); });
}
const chCard = x => { const r = chRead(x.n), q = chStats(x.n); return `<a class="ccard" href="#cap-${x.n}"><div class="cimg">${chCover(x.n)}${r.r === r.t ? `<span class="done" aria-label="${T("Capitolo letto","Chapter read")}">✓</span>` : ""}</div>
  <div class="cb"><h3>${x.t}</h3><p>${x.s}</p><div class="mini"><span>📖 ${r.r}/${r.t}</span><span>✔ ${q.pct}% quiz</span></div><div class="bar"><i style="width:${r.pct}%;background:var(--or)"></i></div></div></a>`; };
const ptile = (h, im, t, p) => `<a class="ptile" href="${h}"><img src="${IMG(im)}" alt="" loading="lazy"><div><h3>${t}</h3><p>${p}</p></div></a>`;

/* ---------- STUDIO ---------- */
function studio() {
  main.innerHTML = `<section class="band"><h2>${T("I capitoli","The chapters")}</h2><p class="mute">${T("Ogni capitolo è fatto di schede brevi con un disegno. Segna «Ho capito» quando hai finito una scheda.","Each chapter is made of short cards with a picture. Tap «Got it» when you have finished a card.")}</p>
    <div class="cgrid">${D.chapters.map(x => chCard(x)).join("")}
    <a class="ccard" href="#schede"><div class="cimg">${chCover(9)}</div><div class="cb"><h3>${T("Schede rapide e glossario","Quick cards and glossary")}</h3><p>${T("Le procedure in sintesi, i canali e le parole inglesi da sapere.","The procedures in short, the channels and the radio phrases to know.")}</p></div></a>
    <a class="ccard" href="#paesi"><div class="cimg ctyc"><span>${CTY.slice(0, 12).map(c => FL(c.code)).join("")}</span></div><div class="cb"><h3>${flagRow(5)} ${T("Licenze Paese per Paese","Licences by country")}</h3><p>${T(`${CTY.length} schede: certificato, licenza di stazione, call sign, MMSI e numeri di emergenza.`, `${CTY.length} cards: operator certificate, station licence, call sign, MMSI and emergency numbers.`)}</p></div></a></div></section>`;
}
const table = (rows, h) => `<div class="scroll"><table><thead><tr><th>${h[0]}</th><th>${h[1]}</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join("")}</tbody></table></div>`;
const point = x => { const m = x.match(/^([^:]{2,48}):\s(.+)$/); return m ? `<li><b class="term">${m[1]}</b><span>${m[2]}</span></li>` : `<li><span>${x}</span></li>`; };
const GOT = T("Ho capito","Got it"), READ = T("✓ Letta","✓ Read");
function chapter(n) {
  const c = D.chapters.find(x => x.n === n); if (!c) return home();
  store.lastCh = n; store.seen = store.seen || {}; save();
  const blocks = D.study[n].map((b, i) => { const f = FIG[b.k || b.h], ex = EXTRA[b.k || b.h], ok = store.seen[seenKey(n, i)];
    const first = b.ol ? b.p : b.p.slice(0, 3), rest = b.ol ? [] : b.p.slice(3);
    const pre = PRE[b.k || b.h];
    return `<article class="sx${ok ? " read" : ""}" id="s${i}"><header><span class="sn">${i + 1}</span><h3>${b.h}</h3></header>
    ${b.lead ? sbox(b.lead) : ""}
    ${pre ? fig(pre) : ""}${pre && b.box ? sbox(b.box[0]) : ""}
    ${fig(f)}
    ${b.docs ? DOCS() : ""}
    ${b.ol ? `<ol class="cmd">${first.map(t => `<li><span>${t}</span></li>`).join("")}</ol>` : `<ul class="pts">${first.map(point).join("")}</ul>`}
    ${rest.length ? `<details class="more"><summary>${rest.length === 1 ? T("Un altro punto","One more point") : T("Altri " + rest.length + " punti", rest.length + " more points")}</summary><ul class="pts">${rest.map(point).join("")}</ul></details>` : ""}
    ${(b.box || []).slice(pre ? 1 : 0).map(sbox).join("")}
    ${ex ? fig(ex, "small") : ""}
    ${b.calc ? calcHTML() : ""}${b.phon ? `<div class="phon">${D.phonetic.map(p => `<div><b>${p[0]}</b>${p[1]}</div>`).join("")}${D.digits.map((d, k) => `<div><b>${k}</b>${d}</div>`).join("")}</div><p><a class="btn sea" href="#fonetico">${T("Allenati con l'alfabeto","Practise the alphabet")}</a></p>` : ""}
    ${b.chan ? table(D.channels, [T("Canale","Channel"), T("Uso","Use")]) : ""}${b.pw ? table(D.prowords, ["Proword", T("Significato","Meaning")]) : ""}
    ${b.mmsi ? mmsiHTML() : ""}${b.mirp ? `<p><a class="btn sea" href="#proc-mayday">${T("Allenati a mettere in ordine il Mayday","Practise putting the Mayday in order")}</a></p>` : ""}
    ${b.countries ? `<a class="ctylink" href="#paesi">${flagRow(10)}<b>${T("Licenze Paese per Paese","Licences country by country")} (${CTY.length}) ›</b></a>` : ""}
    <button class="got" data-i="${i}" aria-pressed="${ok ? "true" : "false"}">${ok ? READ : GOT}</button></article>`; }).join("");
  const nx = D.chapters.find(x => x.n === n + 1), r = chRead(n);
  main.innerHTML = `<div class="chcover" style="--ca:${CH_COL[n][0]};--cb:${CH_COL[n][1]}"><div class="cvart">${chCover(n)}</div><div class="ov"><span class="kick">${T("Capitolo","Chapter")} ${n}</span><h1>${c.t}</h1><p>${c.s}</p>
    <div class="cbar"><div class="bar"><i id="cbar" style="width:${r.pct}%;background:var(--or)"></i></div><span id="cread">${r.r} ${T("di","of")} ${r.t} ${T("schede","cards")}</span></div></div></div>
    <nav class="toc" aria-label="${T("Schede del capitolo","Cards in this chapter")}">${D.study[n].map((b, i) => `<a href="#cap-${n}" data-s="${i}" class="${store.seen[seenKey(n, i)] ? "ok" : ""}">${i + 1}. ${b.h.replace(/:.*/, "")}</a>`).join("")}</nav>
    <section class="band" style="padding-top:8px">${blocks}
    <div class="endch"><h3>${T("Fine del capitolo","End of chapter")} ${n}</h3><p class="mute">${T("Verifica subito cosa ricordi.","Check what you remember now.")}</p><div class="row"><a class="btn" href="#quiz" id="qch">${T("Quiz sul capitolo","Chapter quiz")}</a>${nx ? `<a class="btn ghost" href="#cap-${n + 1}">${T("Capitolo","Chapter")} ${n + 1}: ${nx.t} ›</a>` : ""}</div></div>
    <p class="bookfoot">${T("Esempi completi ed esercizi di questo capitolo: libro","Full examples and exercises for this chapter: the book")} <a href="${BOOK_URL}" target="_blank" rel="noopener">«${BOOK}»</a>.</p></section>`;
  $("#qch").onclick = e => { e.preventDefault(); startQuiz(D.quiz.filter(q => q.ch === n), T("Capitolo ","Chapter ") + n); };
  document.querySelectorAll(".toc a").forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById("s" + a.dataset.s).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  document.querySelectorAll(".got").forEach(b => b.onclick = () => {
    const k = seenKey(n, b.dataset.i), on = !store.seen[k]; store.seen[k] = on; save();
    b.textContent = on ? READ : GOT; b.setAttribute("aria-pressed", on); b.closest(".sx").classList.toggle("read", on);
    document.querySelector(`.toc a[data-s="${b.dataset.i}"]`).classList.toggle("ok", on);
    const rr = chRead(n); $("#cbar").style.width = rr.pct + "%"; $("#cread").textContent = `${rr.r} ${T("di","of")} ${rr.t} ${T("schede","cards")}`;
    if (on) { const nxt = document.getElementById("s" + (+b.dataset.i + 1)); if (nxt) nxt.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  });
  bindZoom();
  if (D.study[n].some(b => b.calc)) bindCalc();
  if (D.study[n].some(b => b.mmsi)) bindMmsi();
}
const calcHTML = () => `<div class="calc"><h3>${T("Calcola la portata","Work out the range")}</h3>
  <label for="h1">${T("Antenna A","Antenna A")}: <b id="h1v"></b> m</label><input id="h1" type="range" min="1" max="100" value="16">
  <label for="h2">${T("Antenna B","Antenna B")}: <b id="h2v"></b> m</label><input id="h2" type="range" min="1" max="100" value="25">
  <div id="cbars" style="margin-top:12px"></div></div>`;
function bindCalc() {
  const f = () => { const a = +$("#h1").value, b = +$("#h2").value, ra = 3 * Math.sqrt(a), rb = 3 * Math.sqrt(b), t = ra + rb;
    $("#h1v").textContent = a; $("#h2v").textContent = b;
    const w = x => (x / 60 * 100).toFixed(1) + "%", r = x => Math.round(x * 10) / 10;
    $("#cbars").innerHTML = `<div class="small">A: 3 × √${a} = <b>${r(ra)} nm</b></div><div class="bar" style="height:14px"><i style="width:${w(ra)};background:var(--sea)"></i></div>
      <div class="small" style="margin-top:8px">B: 3 × √${b} = <b>${r(rb)} nm</b></div><div class="bar" style="height:14px"><i style="width:${w(rb)};background:var(--or)"></i></div>
      <p style="margin-top:12px">${T("Portata teorica","Theoretical range")}: <span class="big">${r(t)} nm</span></p>`; };
  $("#h1").oninput = f; $("#h2").oninput = f; f();
}
const mmsiHTML = () => `<div class="calc"><h3>${T("Decodifica un MMSI","Decode an MMSI")}</h3><label for="mm">${T("Scrivi 9 cifre","Type 9 digits")}</label><input id="mm" type="text" inputmode="numeric" maxlength="9" value="002320011" autocomplete="off"><div id="mmo" style="margin-top:10px"></div>
  <div class="chips" style="margin-top:8px">${["247123456","024712345","002470001","235912345","824712345","970123456"].map(x => `<button class="chip" data-m="${x}">${x}</button>`).join("")}</div></div>`;
function decode(m) {
  if (!/^\d{9}$/.test(m)) return T("Servono 9 cifre.","9 digits are needed.");
  const mid = (x) => D.mids[x] ? `${x} = ${D.mids[x]}` : `MID ${x}`;
  if (m.startsWith("970")) return T("<b>AIS-SART</b>: identità che inizia con 970.","<b>AIS-SART</b>: identity starting with 970.");
  if (m.startsWith("972")) return T("<b>MOB AIS/DSC</b>: identità che inizia con 972.","<b>MOB AIS/DSC</b>: identity starting with 972.");
  if (m.startsWith("00")) return `<b>${T("Stazione costiera","Coast station")}</b> (00 + MID): ${mid(m.slice(2, 5))}.`;
  if (m.startsWith("0")) return `<b>${T("Gruppo di barche","Group of boats")}</b> (0 + MID): ${mid(m.slice(1, 4))}.`;
  if (m.startsWith("8")) return `<b>${T("Portatile DSC","DSC handheld")}</b> ${T("con MMSI dedicato","with its own MMSI")} (8 + MID): ${mid(m.slice(1, 4))}.`;
  if (/^23[2-5]9/.test(m)) return `<b>${T("Portatile DSC britannico","UK DSC handheld")}</b>: ${mid(m.slice(0, 3))}, ${T("il 9 identifica il portatile.","the 9 identifies the handheld.")}`;
  return `<b>${T("Barca","Boat")}</b>: ${mid(m.slice(0, 3))}, ${T("poi 6 cifre che identificano la barca.","then 6 digits that identify the boat.")}`;
}
function bindMmsi() {
  const f = () => $("#mmo").innerHTML = decode($("#mm").value.trim());
  $("#mm").oninput = f; document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { $("#mm").value = b.dataset.m; f(); }); f();
}
function schede() {
  main.innerHTML = `<section class="band"><h2>${T("Schede rapide","Quick cards")}</h2>` +
    D.cards.map(c => `<div class="qc" style="--c:${c.col}"><h3>${c.t}</h3><ol>${c.s.map(x => `<li>${x}</li>`).join("")}</ol></div>`).join("") +
    `<h2 style="margin-top:24px">${T("Canali essenziali","Essential channels")}</h2>${table(D.channels, [T("Canale","Channel"), T("Uso","Use")])}
    <h2 style="margin-top:24px">Prowords</h2>${table(D.prowords, ["Proword", T("Significato","Meaning")])}
    <h2 style="margin-top:24px">${T("Glossario inglese-italiano","Glossary of radio phrases")}</h2>${table(D.glossary, EN ? ["Term","Meaning"] : ["Inglese","Italiano"])}</section>`;
}

/* ---------- LICENZE PAESE PER PAESE (dal libro inglese) ---------- */
const REG = { "Europe":T("Europa","Europe"), "North America and Caribbean":T("Nord America e Caraibi","North America and Caribbean"), "Africa":"Africa", "Oceania":"Oceania" };
function paesi() {
  const regs = [...new Set(CTY.map(c => c.region))];
  main.innerHTML = `<section class="band"><h2 class="ctyt">${flagRow(6)}<span>${T("Licenze Paese per Paese","Licences country by country")}</span></h2>
    <p>${T("Ogni Paese ha la sua autorità radio, i suoi moduli e i suoi costi. Le procedure in mare invece sono le stesse dappertutto.","Every country has its own radio authority, forms and fees. The procedures at sea, on the other hand, are international everywhere.")}</p>
    ${EN ? "" : `<p class="small mute">Le schede sono in inglese, dal libro «Marine Radio Made Easy».</p>`}
    ${trio()}
    ${regs.map(r => `<h3 style="margin-top:22px">${REG[r] || r}</h3><div class="ctyl">${CTY.filter(c => c.region === r).map(c => `<a class="ctyi" href="#paese-${c.code}">${FL(c.code)}<span><b>${c.name}</b><small>${c.title}</small></span></a>`).join("")}</div>`).join("")}
    <div class="sec" style="margin-top:24px"><h3>${T("Checklist della licenza radio","Ship Radio Licence checklist")}</h3><div class="check">${CHECK.map((c, i) => `<label><input type="checkbox" id="ck${i}">${c}</label>`).join("")}</div></div>
    <p class="small mute">${T("Le regole cambiano. Le schede sono state verificate sui siti ufficiali a dicembre 2026: prima di un lungo viaggio controlla con l'autorità di ogni Paese che visiti.","Rules change. These cards were checked on the official websites in December 2026: before a long trip, confirm the rules with the authority of every country you visit.")}</p></section>`;
}
const CHECK = [
  "Operator certificate (SRC or the national equivalent): original on board",
  "Ship station licence of the boat, and a portable licence for each handheld where one is needed",
  "Call sign and MMSI on the licence match the numbers programmed in every fixed DSC radio",
  "EPIRB or PLB registered (each has its own Hex ID), with up-to-date contact details",
  "Boat registration papers on board",
  "Rules of each country on your route checked on the official website",
  "On a charter: ask the base for the boat's licence, call sign and MMSI at check-in",
  "Radio card by the VHF with call sign, MMSI and the Mayday script"];
function paese(code) {
  const i = CTY.findIndex(c => c.code === code); if (i < 0) return paesi();
  const c = CTY[i], prev = CTY[i - 1], next = CTY[i + 1];
  const ul = a => `<ul class="pts">${a.map(x => `<li><span>${x}</span></li>`).join("")}</ul>`;
  main.innerHTML = `<section class="band cty"><div class="ctyh">${FL(c.code, "hero")}<div><span class="kick">${REG[c.region] || c.region} · ${c.code}</span><h1>${c.name}</h1><p>${c.title}</p></div></div>
    ${trio(c.operator, c.station, c.identity, true)}
    <h3>${T("Come ottenerla","How to get it")}</h3><ol class="steps">${c.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    <div class="two"><div><h3>${T("Da sapere","Good to know")}</h3>${ul(c.good)}</div>${c.visiting.length ? `<div><h3>${T("In visita o in charter","Visiting or on charter")}</h3>${ul(c.visiting)}</div>` : ""}</div>
    <div class="sos"><b>${T("In emergenza","In an emergency")}</b> ${c.emergency}</div>
    <p class="small mute">${T("Fonti ufficiali","Official sources")}: ${c.sources}</p>
    ${EN ? "" : `<p class="small mute">Scheda in inglese, dal libro «Marine Radio Made Easy».</p>`}
    <div class="row" style="margin-top:16px">${prev ? `<a class="btn ghost" href="#paese-${prev.code}">‹ ${FL(prev.code)} ${prev.name}</a>` : ""}<a class="btn ghost" href="#paesi">${T("Tutti i Paesi","All countries")}</a>${next ? `<a class="btn ghost" href="#paese-${next.code}">${FL(next.code)} ${next.name} ›</a>` : ""}</div></section>`;
}

/* ---------- QUIZ ---------- */
let Q = null;
function quizHome() {
  const w = wrongs().length;
  main.innerHTML = `<section class="band"><h2>Quiz</h2><p class="mute">${D.quiz.length} ${T("domande: le 40 del libro più altre scritte a partire dai capitoli.","questions: the 40 from the book plus more written from the chapters.")}</p>
    <div class="tiles">
      <a class="tile" href="#esame"><span class="num">${T("20 domande · 25 minuti","20 questions · 25 minutes")}</span><h3>${T("Simulazione d'esame","Mock exam")}</h3><p>${T("Nessun aiuto durante la prova, correzione alla fine.","No help during the test, answers at the end.")}</p></a>
      <a class="tile" href="#" id="qall"><span class="num">${D.quiz.length} ${T("domande","questions")}</span><h3>${T("Allenamento libero","Free practice")}</h3><p>${T("15 domande a caso, con la spiegazione subito.","15 random questions, with the explanation straight away.")}</p></a>
      <a class="tile" href="#" id="qbook"><span class="num">${T("40 domande","40 questions")}</span><h3>${T("Le domande del libro","The book's questions")}</h3><p>${T("Il quiz del capitolo 10, nell'ordine del libro.","The chapter 10 quiz, in the book's order.")}</p></a>
      <a class="tile" href="#ripasso"><span class="num">${w} ${T("domande","questions")}</span><h3>${T("Ripasso errori","Review mistakes")}</h3><p>${T("Solo le domande che hai sbagliato l'ultima volta.","Only the questions you got wrong last time.")}</p></a>
    </div><h3 style="margin-top:24px">${T("Per capitolo","By chapter")}</h3><div class="tiles">` +
    D.chapters.map(c => { const s = chStats(c.n); return `<a class="tile" href="#" data-qc="${c.n}"><span class="num">${T("Capitolo","Chapter")} ${c.n} · ${s.tot} ${T("domande","questions")}</span><h3>${c.t}</h3><div class="bar"><i style="width:${s.pct}%"></i></div></a>`; }).join("") + `</div></section>`;
  $("#qall").onclick = e => { e.preventDefault(); startQuiz(shuf(D.quiz).slice(0, 15), T("Allenamento","Practice")); };
  $("#qbook").onclick = e => { e.preventDefault(); startQuiz(D.quiz.filter(q => q.src === "libro"), T("Quiz del libro","Book quiz"), { keep:true }); };
  document.querySelectorAll("[data-qc]").forEach(a => a.onclick = e => { e.preventDefault(); const n = +a.dataset.qc; startQuiz(D.quiz.filter(q => q.ch === n), T("Capitolo ","Chapter ") + n); });
}
function ripasso() {
  const w = wrongs();
  if (!w.length) { main.innerHTML = `<section class="band"><h2>${T("Nessun errore da ripassare","No mistakes to review")}</h2><p>${T("Quando sbagli una domanda la trovi qui, finché non la azzecchi.","When you get a question wrong you find it here, until you get it right.")}</p><a class="btn" href="#quiz">${T("Vai ai quiz","Go to the quizzes")}</a></section>`; return; }
  startQuiz(shuf(w), T("Ripasso errori","Review mistakes"));
}
function startQuiz(list, name, o = {}) {
  const qs = (o.keep ? list : shuf(list)).map(q => { const ord = shuf(q.a.map((_, i) => i)); return { q, ord, pick: null }; });
  Q = { qs, i: 0, name, exam: !!o.exam, end: o.exam ? Date.now() + 25 * 60000 : 0 };
  if (location.hash !== (o.exam ? "#esame" : "#quiz-run")) history.replaceState(null, "", o.exam ? "#esame" : location.hash);
  drawQ();
}
let tick;
function drawQ() {
  clearInterval(tick);
  const it = Q.qs[Q.i], q = it.q, L = "ABCD";
  const answered = it.pick !== null && !Q.exam;
  main.innerHTML = `<section class="band"><div class="prog"><span>${Q.name} · ${Q.i + 1} ${T("di","of")} ${Q.qs.length}</span>${Q.exam ? '<span class="timer" id="tm"></span>' : `<span class="tag">${T("Cap.","Ch.")} ${q.ch}${q.src === "libro" ? T(" · dal libro"," · from the book") : ""}</span>`}</div>
    <div class="bar"><i style="width:${(Q.i) / Q.qs.length * 100}%;background:var(--sea)"></i></div>
    <p class="q">${q.q}</p><div class="opts">${it.ord.map((oi, k) => {
      let cl = ""; if (answered) cl = oi === q.c ? "ok" : oi === it.pick ? "ko" : ""; else if (Q.exam && it.pick === oi) cl = "ok";
      return `<button class="opt ${cl}" data-o="${oi}" ${answered ? "disabled" : ""}><span class="k">${L[k]}</span><span>${q.a[oi]}</span></button>`; }).join("")}</div>
    ${answered ? `<div class="why"><b>${it.pick === q.c ? T("Giusto.","Right.") : T("Sbagliato.","Wrong.")}</b> ${q.why}</div>` : ""}
    <div class="row" style="margin-top:18px">${Q.i > 0 && Q.exam ? `<button class="btn ghost" id="prev">${T("Indietro","Back")}</button>` : ""}
    <button class="btn" id="next" ${(!answered && !Q.exam) || (Q.exam && it.pick === null) ? "disabled" : ""}>${Q.i === Q.qs.length - 1 ? T("Fine","Finish") : T("Avanti","Next")}</button>
    ${Q.exam ? `<button class="btn ghost" id="stop">${T("Consegna","Hand in")}</button>` : `<button class="btn ghost" id="stop">${T("Esci","Exit")}</button>`}</div></section>`;
  document.querySelectorAll(".opt").forEach(b => b.onclick = () => { it.pick = +b.dataset.o; if (!Q.exam) mark(q.id, it.pick === q.c); drawQ(); });
  $("#next").onclick = () => Q.i < Q.qs.length - 1 ? (Q.i++, drawQ()) : finish();
  $("#prev") && ($("#prev").onclick = () => { Q.i--; drawQ(); });
  $("#stop").onclick = () => Q.exam ? finish() : (location.hash = "#quiz", route());
  if (Q.exam) { const f = () => { const ms = Q.end - Date.now(); if (ms <= 0) return finish(); const t = $("#tm"); if (t) t.textContent = Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0"); }; f(); tick = setInterval(f, 1000); }
}
function finish() {
  clearInterval(tick);
  const ok = Q.qs.filter(x => x.pick === x.q.c).length, pct = Math.round(ok / Q.qs.length * 100);
  if (Q.exam) { Q.qs.forEach(x => mark(x.q.id, x.pick === x.q.c)); store.exams.push({ pct, at: Date.now() }); save(); }
  const pass = pct >= 75;
  main.innerHTML = `<section class="band"><h2>${Q.name}: ${T("risultato","result")}</h2><p class="result ${pass ? "pass" : "fail"}">${pct}%</p>
    <p>${ok} ${T("risposte giuste su","right answers out of")} ${Q.qs.length}. ${Q.exam ? (pass ? T("Ci sei: ripassa gli errori e prova la parte pratica con la radio.","You are there: review your mistakes and try the practical part with the radio.") : T("Sotto il 75%: ripassa i capitoli dove hai sbagliato e riprova.","Below 75%: review the chapters where you went wrong and try again.")) : ""}</p>
    ${Q.exam ? `<p class="small mute">${T("La soglia del 75% è un riferimento dell'app, non il criterio ufficiale dell'esame.","The 75% mark is the app's reference, not the official exam criterion.")}</p>` : ""}
    <div class="row"><a class="btn" href="#quiz">${T("Altri quiz","More quizzes")}</a>${wrongs().length ? `<a class="btn ghost" href="#ripasso">${T("Ripassa gli errori","Review mistakes")}</a>` : ""}</div>
    ${Q.exam ? `<h3 style="margin-top:24px">${T("Correzione","Answers")}</h3>` + Q.qs.map((x, i) => `<div class="sec"><p><b>${i + 1}. ${x.q.q}</b></p><p class="${x.pick === x.q.c ? "pass" : "fail"}">${x.pick === null ? T("Non risposta","Not answered") : T("La tua risposta: ","Your answer: ") + x.q.a[x.pick]}</p>${x.pick !== x.q.c ? `<p>${T("Giusta","Right answer")}: <b>${x.q.a[x.q.c]}</b></p>` : ""}<p class="mute small">${x.q.why}</p></div>`).join("") : ""}</section>`;
  Q = null;
}
function esame() {
  if (Q && Q.exam) return drawQ();
  main.innerHTML = `<section class="band"><h2>${T("Simulazione d'esame","Mock exam")}</h2><p>${T("20 domande a caso da tutti i capitoli, 25 minuti. Durante la prova non vedi le soluzioni: le trovi alla fine, con la spiegazione.","20 random questions from all the chapters, 25 minutes. You do not see the answers during the test: you find them at the end, with the explanation.")}</p>
    <p class="mute small">${T("Durata, numero di domande e soglia del 75% sono impostazioni dell'app per allenarti, non le regole ufficiali dell'esame.","Duration, number of questions and the 75% mark are app settings for practice, not the official exam rules.")}</p>
    <button class="btn" id="go">${T("Inizia","Start")}</button>${store.exams.length ? `<h3 style="margin-top:24px">${T("Le tue prove","Your attempts")}</h3>` + store.exams.slice(-8).reverse().map(e => `<div class="row"><span style="width:7em">${new Date(e.at).toLocaleDateString(T("it-IT","en-GB"))}</span><div class="bar" style="flex:1;margin:0"><i style="width:${e.pct}%;background:${e.pct >= 75 ? "var(--ok)" : "var(--ko)"}"></i></div><b>${e.pct}%</b></div>`).join("") : ""}</section>`;
  $("#go").onclick = () => {
    const by = D.chapters.flatMap(c => shuf(D.quiz.filter(q => q.ch === c.n)).slice(0, 2));
    const rest = shuf(D.quiz.filter(q => !by.includes(q))).slice(0, 20 - by.length);
    startQuiz(shuf(by.concat(rest)), T("Simulazione","Mock exam"), { exam:true });
  };
}

/* ---------- PRATICA ---------- */
function pratica() {
  main.innerHTML = `<section class="band"><h2>${T("Pratica","Practice")}</h2><p class="mute">${T("All'esame contano priorità giusta, procedura giusta, frasi chiare e brevi. Ripeti ogni chiamata ad alta voce.","In the exam what counts is the right priority, the right procedure, short clear sentences. Say every call aloud.")}</p>
    <h3>${T("Metti in ordine le frasi","Put the sentences in order")}</h3><div class="tiles">${D.procedures.map(p => `<a class="tile" href="#proc-${p.id}" style="border-left:6px solid ${p.col}"><h3>${p.t}</h3><p>${p.s}</p>${store.radio["p-" + p.id] ? `<p class="small pass">${T("Completata","Completed")}</p>` : ""}</a>`).join("")}</div>
    <h3 style="margin-top:24px">${T("Altri esercizi","More exercises")}</h3><div class="tiles">
      <a class="tile" href="#quale"><span class="num">${D.which.length} ${T("situazioni","situations")}</span><h3>${T("Quale procedura uso?","Which procedure do I use?")}</h3><p>Mayday, Mayday relay, Pan Pan, Sécurité ${T("o","or")} routine.</p></a>
      <a class="tile" href="#scenari"><span class="num">${D.scenarios.length} ${T("scenari","scenarios")}</span><h3>${T("Scenari d'esame","Exam scenarios")}</h3><p>${T("Leggi, recita a voce, poi confronta con la soluzione.","Read, say it aloud, then compare with the solution.")}</p></a>
      <a class="tile" href="#fonetico"><span class="num">${T("4 esercizi","4 exercises")}</span><h3>${T("Alfabeto fonetico","Phonetic alphabet")}</h3><p>${T("Lettere, call sign, MMSI e coordinate.","Letters, call signs, MMSIs and coordinates.")}</p></a>
    </div></section>`;
}
function proc(id) {
  const p = D.procedures.find(x => x.id === id); if (!p) return pratica();
  const pool = shuf(p.lines.map((l, i) => ({ t: l[1], i })).concat((p.wrong || []).map(t => ({ t, i: -1 }))));
  let n = 0, err = 0;
  const frase = k => T("Frase ","Line ") + k + T(" di "," of ") + p.lines.length;
  main.innerHTML = `<section class="band" style="--c:${p.col}"><span class="tag">${T("Procedura","Procedure")}</span><h1>${p.t}</h1><p>${p.s}. <span class="mute">${p.pre}</span></p>
    <p class="small mute">${T("Tocca le frasi nell'ordine giusto. Attenzione: alcune non fanno parte della chiamata.","Tap the lines in the right order. Careful: some do not belong to the call.")}</p>
    <div class="script" id="done"></div><div class="slot" id="slot">${frase(1)}</div><div class="pool" id="pool"></div><div id="end"></div></section>`;
  const draw = () => { $("#pool").innerHTML = pool.map((x, k) => x.used ? "" : `<button class="chip" data-k="${k}">${x.t}</button>`).join("");
    document.querySelectorAll("#pool .chip").forEach(b => b.onclick = () => {
      const x = pool[+b.dataset.k];
      if (x.i === n || (x.i >= 0 && p.lines[x.i][1] === p.lines[n][1])) {
        x.used = true; const l = p.lines[n]; n++;
        $("#done").insertAdjacentHTML("beforeend", `<div class="ln"><b>${l[0]}</b><span>${l[1]}</span></div>`);
        if (n === p.lines.length) { $("#slot").remove(); $("#pool").remove(); store.radio["p-" + p.id] = 1; save();
          $("#end").innerHTML = `<div class="why"><b>${err ? T("Completata con " + err + " errori.", "Completed with " + err + " mistakes.") : T("Perfetta, nessun errore.","Perfect, no mistakes.")}</b> ${T("Ora recitala ad alta voce, senza guardare.","Now say it aloud, without looking.")}</div><div class="row" style="margin-top:14px"><button class="btn" id="again">${T("Rifai","Again")}</button><a class="btn ghost" href="#pratica">${T("Altre procedure","More procedures")}</a></div>`;
          $("#again").onclick = () => proc(id); return; }
        $("#slot").textContent = frase(n + 1); draw();
      } else { err++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
    }); };
  draw();
}
function quale() {
  const list = shuf(D.which); let i = 0, ok = 0;
  const K = ["MAYDAY","MAYDAY RELAY","PAN PAN","SÉCURITÉ","ROUTINE"];
  const draw = () => {
    if (i === list.length) { main.innerHTML = `<section class="band"><h2>${T("Risultato","Result")}</h2><p class="result ${ok / list.length >= .75 ? "pass" : "fail"}">${ok} / ${list.length}</p><p>${T("Prima classifica la situazione, poi scegli la parola: grave e imminente = MAYDAY; vedi un pericolo e nessuno conferma = MAYDAY RELAY; urgente ma non immediato = PAN PAN; informazione di sicurezza = SÉCURITÉ.","First classify the situation, then choose the word: grave and imminent = MAYDAY; you see danger and nobody acknowledges = MAYDAY RELAY; urgent but not immediate = PAN PAN; safety information = SÉCURITÉ.")}</p><div class="row"><button class="btn" id="again">${T("Rifai","Again")}</button><a class="btn ghost" href="#pratica">${T("Pratica","Practice")}</a></div></section>`; $("#again").onclick = quale; return; }
    const [sit, ans] = list[i];
    main.innerHTML = `<section class="band"><div class="prog"><span>${T("Situazione","Situation")} ${i + 1} ${T("di","of")} ${list.length}</span><span>${ok} ${T("giuste","right")}</span></div><p class="q">${sit}</p><div class="kind">${K.map(k => `<button class="opt" data-k="${k}">${k}</button>`).join("")}</div><div id="fb"></div></section>`;
    document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const g = b.dataset.k === ans; if (g) ok++;
      document.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if (x.dataset.k === ans) x.classList.add("ok"); else if (x === b) x.classList.add("ko"); });
      $("#fb").innerHTML = `<div class="row" style="margin-top:16px"><button class="btn" id="nx">${T("Avanti","Next")}</button></div>`;
      $("#nx").onclick = () => { i++; draw(); };
    });
  };
  draw();
}
function scenari() {
  main.innerHTML = `<section class="band"><h2>${T("Scenari d'esame","Exam scenarios")}</h2><p>${T("Per ogni situazione: <b>leggi</b> lo scenario, <b>recita</b> la chiamata ad alta voce senza guardare, poi <b>confronta</b> con la soluzione. Non serve ripeterla parola per parola, ma ordine e prowords devono essere giusti.","For each situation: <b>read</b> the scenario, <b>say</b> the call aloud without looking, then <b>compare</b> with the solution. It need not be word for word, but the order and the prowords must be right.")}</p>` +
    D.scenarios.map((s, i) => `<div class="sec"><span class="tag">${s.k}</span><h3 style="margin-top:6px">${i + 1}. ${s.t}</h3><p>${s.sc}</p><details><summary class="btn ghost" style="list-style:none">${T("Mostra la soluzione","Show the solution")}</summary><pre class="sol">${s.sol}</pre></details></div>`).join("") +
    `<div class="sec"><h3>${T("Autovalutazione","Self-check")}</h3><div class="check">${D.selfCheck.map((c, i) => `<label><input type="checkbox" id="sc${i}">${c}</label>`).join("")}</div></div></section>`;
}

/* ---------- FONETICO ---------- */
const word = ch => /\d/.test(ch) ? D.digits[+ch] : (D.phonetic.find(p => p[0] === ch) || [, ch])[1];
const spell = s => s.split("").map(word).join(" ");
const rndCall = () => { const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; const f = pick(["LLLLd","LLLLd","dLLLd","LLLdd","LLLL"]); return f.split("").map(c => c === "L" ? pick(L) : String(Math.floor(Math.random() * 10))).join(""); };
const badSpell = s => { const v = [
  s.split("").map(c => /\d/.test(c) ? c : c).join(" "),
  s.split("").map((c, i) => i === 1 && /[A-Z]/.test(c) ? pick(D.phonetic.filter(p => p[0] !== c))[1] : word(c)).join(" "),
  s.split("").map(c => ({ J:"Juliet Bravo", A:"Alpha", X:"Ex-ray", Y:"Yellow", Z:"Zed", I:"Italy", P:"Peter", M:"Mary", H:"Henry", R:"Roger", S:"Sugar", T:"Tommy", C:"Charles", D:"David", E:"Edward", G:"George", K:"King", N:"Nancy", O:"Oboe", Q:"Queen", U:"Uncle", V:"Victory", W:"William", B:"Baker", F:"Fox", L:"Love" }[c] || word(c))).join(" "),
  s.split("").reverse().map(word).join(" ")];
  return [...new Set(v.filter(x => x !== spell(s)))].slice(0, 3); };
const numSay = n => { const w = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"], t = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"]; return n < 20 ? w[n] : t[Math.floor(n / 10)] + (n % 10 ? "-" + w[n % 10] : ""); };
const capz = s => s.charAt(0).toUpperCase() + s.slice(1);
function coordQ() {
  const la = 30 + Math.floor(Math.random() * 30), lm = Math.floor(Math.random() * 60), ld = Math.floor(Math.random() * 100);
  const lo = Math.floor(Math.random() * 20), om = Math.floor(Math.random() * 60), od = Math.floor(Math.random() * 10);
  const ns = String(la), ms = String(lm).padStart(2, "0"), ds = String(ld).padStart(2, "0"), los = String(lo).padStart(3, "0"), oms = String(om).padStart(2, "0");
  const dg = s => s.split("").map(c => D.digits[+c].toLowerCase()).join(" ");
  const prompt = `${ns}°${ms}.${ds}′N  ${los}°${oms}.${od}′W`;
  const ok = `${capz(dg(ns))} degrees ${dg(ms)} decimal ${dg(ds)} minutes north, ${dg(los)} degrees ${dg(oms)} decimal ${dg(String(od))} minutes west`;
  const bad = [
    `${capz(numSay(la))} degrees ${numSay(lm)} point ${numSay(ld)} minutes north, ${numSay(lo)} degrees ${numSay(om)} point ${numSay(od)} minutes west`,
    `${capz(dg(ns))} degrees ${dg(ms)} decimal ${dg(ds)} minutes north, ${dg(String(lo))} degrees ${dg(oms)} decimal ${dg(String(od))} minutes east`,
    `${capz(dg(ns))} degrees ${dg(ms)} tenths ${dg(ds)} minutes north, ${dg(los)} degrees ${dg(oms)} tenths ${dg(String(od))} minutes west`];
  return { prompt, ok, bad, small:true };
}
const PH = {
  lettere: { t:T("Lettere","Letters"), gen: () => { const p = pick(D.phonetic); return { prompt: p[0], ok: p[1], bad: shuf(D.phonetic.filter(x => x !== p)).slice(0, 3).map(x => x[1]) }; } },
  callsign: { t:"Call sign", gen: () => { const c = rndCall(); return { prompt: c, ok: spell(c), bad: badSpell(c), small:true }; } },
  mmsi: { t:T("MMSI e canali","MMSI and channels"), gen: () => {
    if (Math.random() < .35) { const c = pick([16, 13, 67, 72, 77, 80, 12, 14]); return { prompt: T("Canale ","Channel ") + c, ok: spell(String(c)), bad: [capz(numSay(c)), "Channel " + numSay(c), String(c).split("").reverse().map(word).join(" ")], small:true }; }
    const m = pick(["247", "235", "232", "002", "024"]) + String(Math.floor(Math.random() * 1e6)).padStart(6, "0");
    const g = m.match(/.{3}/g).map(x => +x);
    return { prompt: m, ok: spell(m), bad: [g.map(x => numSay(x)).join(" "), m.slice(0, 8).split("").map(word).join(" "), m.split("").map((c, i) => i === 4 ? word(String((+c + 1) % 10)) : word(c)).join(" ")], small:true }; } },
  coord: { t:T("Coordinate","Coordinates"), gen: () => { const q = coordQ(); return q; } }
};
let phMode = "lettere", phOk = 0, phN = 0;
function fonetico() {
  const q = PH[phMode].gen(), opts = shuf([q.ok].concat(q.bad.slice(0, 3)));
  main.innerHTML = `<section class="band"><div class="seg" role="tablist">${Object.keys(PH).map(k => `<button class="${k === phMode ? "on" : ""}" data-m="${k}">${PH[k].t}</button>`).join("")}</div>
    <div class="flash" style="${q.small ? "font-size:clamp(28px,7vw,52px)" : ""}">${q.prompt}</div>
    <p class="mute small" style="text-align:center">${T("Come si dice in radio?","How do you say it on the radio?")} ${phN ? `${phOk} ${T("giuste su","right out of")} ${phN}` : ""}</p>
    <div class="opts">${opts.map(o => `<button class="opt" data-o="${encodeURIComponent(o)}">${o}</button>`).join("")}</div><div id="fb"></div>
    <details style="margin-top:22px"><summary class="btn ghost" style="list-style:none">${T("Tabella dell'alfabeto","Alphabet table")}</summary><div class="phon" style="margin-top:10px">${D.phonetic.map(p => `<div><b>${p[0]}</b>${p[1]}</div>`).join("")}${D.digits.map((d, i) => `<div><b>${i}</b>${d}</div>`).join("")}</div></details></section>`;
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { phMode = b.dataset.m; phOk = phN = 0; fonetico(); });
  document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const g = decodeURIComponent(b.dataset.o) === q.ok; phN++; if (g) phOk++;
    document.querySelectorAll("[data-o]").forEach(x => { x.disabled = true; if (decodeURIComponent(x.dataset.o) === q.ok) x.classList.add("ok"); else if (x === b) x.classList.add("ko"); });
    $("#fb").innerHTML = `<div class="why">${g ? T("Giusto.","Right.") : T("Attenzione:","Careful:")} ${T("ogni lettera con l'alfabeto fonetico, ogni cifra da sola","every letter with the phonetic alphabet, every digit on its own")}${phMode === "coord" ? T("; «decimal» per il punto, latitudine con due cifre e longitudine con tre","; «decimal» for the point, latitude with two digits and longitude with three") : ""}.</div><div class="row" style="margin-top:14px"><button class="btn" id="nx">${T("Avanti","Next")}</button></div>`;
    $("#nx").onclick = fonetico;
  });
}

/* ---------- RADIO (il simulatore è in inglese, le istruzioni degli esercizi in due lingue) ---------- */
function radio() {
  main.innerHTML = `<section class="band rband"><div class="rtools"><p class="rtip">📱↻ ${T2("Gira il telefono in orizzontale: la radio diventa più grande.","Turn your phone sideways: the radio gets bigger.")}</p><div class="rbar"><div class="seg modes" id="mode"><button data-mode="mis" class="on">Exercises</button><button data-mode="net">🌐 Online</button></div><button class="btn ghost" id="rpos" aria-label="Position: GPS or simulated"></button><button class="btn ghost" id="rfs">⛶ Full screen</button></div></div><div id="rad"></div><div class="rlay2"><div>
    <div id="pnet" hidden></div>
    <div id="pmis"><h2>Missions</h2><div class="seg" id="ms" style="margin-bottom:12px">${Radio.MISSIONS.map((m, i) => `<button data-mi="${m.id}">${i + 1}${store.radio[m.id] ? " ✓" : ""}</button>`).join("")}<button data-mi="">Free</button></div>
    <div class="mission" id="mis"></div>
    <details style="margin-top:14px"><summary class="mute" style="cursor:pointer;min-height:40px">How to use · Come si usa</summary><ul class="small bil">
      <li>${T2("<b>ON/OFF</b> (⏻) accende e spegne. <b>VOL</b> e <b>SQL</b> sono le due manopole: con lo squelch sotto 3 senti il fruscio.","<b>ON/OFF</b> (⏻) switches on and off. <b>VOL</b> and <b>SQL</b> are the two knobs: with the squelch below 3 you hear the hiss.")}</li>
      <li>${T2("<b>CH ▲▼</b> cambia canale; nei menu scorre le voci. <b>16/9</b> va al 16 e torna indietro.","<b>CH ▲▼</b> changes channel; in the menus it scrolls the items. <b>16/9</b> goes to 16 and back.")}</li>
      <li>${T2("<b>H/L</b> alterna 25 W e 1 W. <b>DW</b> attiva il Dual Watch.","<b>H/L</b> switches between 25 W and 1 W. <b>DW</b> turns on Dual Watch.")}</li>
      <li>${T2("<b>MENU</b> apre il menu DSC, <b>ENTER</b> o <b>▶</b> conferma e passa alla schermata dopo, <b>BACK</b> o <b>◀</b> torna indietro.","<b>MENU</b> opens the DSC menu, <b>ENTER</b> or <b>▶</b> confirms and goes to the next screen, <b>BACK</b> or <b>◀</b> goes back.")}</li>
      <li>${T2("<b>DISTRESS</b>: tocca il coperchio rosso per sollevarlo, poi tieni premuto 5 secondi: senti un bip a ogni secondo e poi l'allarme, segno che l'allerta è partita.","<b>DISTRESS</b>: tap the red cover to lift it, then hold for 5 seconds: you hear a beep every second and then the alarm, which means the alert has gone.")}</li>
      <li>${T2("<b>Microfono</b>: tieni premuto per parlare (tasto PTT) e rilascia; nelle missioni ti chiede che cosa dici.","<b>Microphone</b>: hold to talk (PTT button) and release; in the missions it asks you what you say.")}</li>
      <li>${T2("Il canale 70 non compare: è solo per il DSC, mai per la voce.","Channel 70 does not appear: it is for DSC only, never for voice.")}</li>
      <li>${T2("<b>📍 SIM</b> (predefinito): posizione simulata nel Solent. <b>📍 GPS</b>: negli Esercizi il display mostra la posizione vera del telefono o del computer, solo a te. Online la posizione è sempre simulata e quella vera non viene mai inviata.","<b>📍 SIM</b> (default): simulated position in the Solent. <b>📍 GPS</b>: in Exercises the display shows the real position of your phone or computer, to you only. Online the position is always simulated and the real one is never sent.")}</li>
      <li>${T2("Online la portata dipende da distanza e potenza: circa 25 miglia a 25 W, circa 8 a 1 W. Vicino al limite la voce arriva debole e a pezzi, oltre non arriva; il DSC arriva un po' più lontano. La distanza è quella tra le posizioni simulate delle barche.","Online, range depends on distance and power: about 25 miles at 25 W, about 8 at 1 W. Near the limit the voice is weak and broken, beyond it nothing arrives; DSC reaches a little further. The distance is between the boats' simulated positions.")}</li></ul></details>
  </div></div></div></section>`;
  bindOnline();
  /* posizione: GPS vero o simulata */
  const rp = $("#rpos"), rpLabel = () => { rp.textContent = Radio.posMode() === "gps" ? "📍 GPS" : "📍 SIM"; };
  rp.onclick = () => { Radio.setPosMode(Radio.posMode() === "gps" ? "sim" : "gps"); rpLabel(); if (Radio.posMode() === "gps" && !document.querySelector("#pnet").hidden) Radio.toast(T("Online la posizione resta simulata: il GPS vale solo negli Esercizi","Online the position stays simulated: GPS works only in Exercises")); }; rpLabel();
  /* schermo intero: vero fullscreen se il browser lo permette, altrimenti la radio copre tutta la pagina */
  const fs = $("#rfs"), rad = $("#rad");
  const tools = document.querySelector(".rbar");
  const fsLabel = () => { const on = !!document.fullscreenElement || rad.classList.contains("fsm"); (on ? rad : tools).appendChild(fs); fs.textContent = on ? "✕ Exit full screen" : "⛶ Full screen"; fs.classList.toggle("fsx", on); };
  const exitFs = () => { rad.classList.remove("fsm"); document.body.classList.remove("fsm-on"); fsLabel(); };
  fs.onclick = async () => {
    if (document.fullscreenElement) { try { screen.orientation?.unlock?.(); } catch (e) {} await document.exitFullscreen(); return; }
    if (rad.classList.contains("fsm")) return exitFs();
    try { await rad.requestFullscreen(); try { await screen.orientation?.lock?.("landscape"); } catch (e) {} }
    catch (e) { rad.classList.add("fsm"); document.body.classList.add("fsm-on"); }
    fsLabel();
  };
  document.onfullscreenchange = () => { fsLabel(); const nx = document.getElementById("navtex"); if (nx) (document.fullscreenElement || document.body).appendChild(nx); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && rad.classList.contains("fsm")) exitFs(); });
  const sel = id => { document.querySelectorAll("#ms button").forEach(b => b.classList.toggle("on", b.dataset.mi === id)); Radio.start(id || null); };
  Radio.mount($("#rad"), $("#mis"), id => { store.radio[id] = 1; save(); const b = document.querySelector(`#ms [data-mi="${id}"]`); if (b && !b.textContent.includes("✓")) b.textContent += " ✓"; });
  document.querySelectorAll("#ms button").forEach(b => b.onclick = () => sel(b.dataset.mi));
  const next = Radio.MISSIONS.find(m => !store.radio[m.id]);
  const go = sessionStorage.getItem("src-goto"); sessionStorage.removeItem("src-goto");
  if (go === "net") { sel(""); document.querySelector('#mode [data-mode="net"]').click(); }
  else sel(go && Radio.MISSIONS.some(m => m.id === go) ? go : next ? next.id : "");
}

/* ---------- RADIO ONLINE ---------- */
const NKEY = "src-radio-net-v1";
function bindOnline() {
  const P = $("#pnet"), M = $("#pmis");
  let cfg = { room:"", name:"", mmsi:"", ok:false }; try { cfg = Object.assign(cfg, JSON.parse(localStorage.getItem(NKEY) || "{}")); } catch (e) {}
  const mode = m => {
    document.querySelectorAll("#mode button").forEach(b => b.classList.toggle("on", b.dataset.mode === m));
    P.hidden = m !== "net"; M.hidden = m === "net";
    if (m === "mis") { Online.leave(); Radio.start(null); const nx = Radio.MISSIONS.find(x => !store.radio[x.id]); document.querySelector(`#ms [data-mi="${nx ? nx.id : ""}"]`)?.click(); }
    else { form(); if (matchMedia("(max-width:760px)").matches) setTimeout(() => P.scrollIntoView({ behavior: "smooth", block: "start" }), 50); }
  };
  document.querySelectorAll("#mode button").forEach(b => b.onclick = () => mode(b.dataset.mode));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  function form(err = "") {
    if (!Online.ready()) { P.innerHTML = `<div class="mission"><h3>Online radio</h3><p>The connection to the server is not set up yet.</p></div>`; return; }
    P.innerHTML = `<div class="mission"><h3>Talk to another radio</h3>
      <p class="small">${T2("Entrate nella stessa stanza con lo stesso codice. Vi sentite solo se siete sullo stesso canale. Tieni premuto il microfono per registrare: quando lo rilasci il messaggio parte.","Join the same room with the same code. You hear each other only on the same channel. Hold the microphone to record: when you release it the message goes.")}</p>
      <label class="fl">Room code<input id="nroom" type="text" autocomplete="off" maxlength="20" value="${esc(cfg.room)}" placeholder="e.g. SRC-JANUARY"></label>
      <label class="fl">Boat name<input id="nname" type="text" autocomplete="off" maxlength="10" value="${esc(cfg.name)}" placeholder="e.g. ALBA"></label>
      <label class="fl">MMSI (9 digits)<input id="nmmsi" type="text" inputmode="numeric" maxlength="9" autocomplete="off" value="${esc(cfg.mmsi)}" placeholder="e.g. 247123456"></label>
      <label class="ck"><input id="nok" type="checkbox" ${cfg.ok ? "checked" : ""}> <span>${T2("Ho capito: la mia voce arriva a chi è nella stanza. Non viene salvata sul server. La posizione inviata è simulata, mai quella vera. Non dire dati personali.","I understand: my voice reaches whoever is in the room. It is not stored on the server. The position sent is simulated, never the real one. Do not say personal details.")}</span></label>
      ${err ? `<p class="fail small">${esc(err)}</p>` : ""}
      <button class="btn" id="njoin">Join the room</button></div>`;
    $("#njoin").onclick = async () => {
      const room = $("#nroom").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), name = $("#nname").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), mmsi = $("#nmmsi").value.trim();
      if (room.length < 4) return form("The room code needs at least 4 characters.");
      if (!name) return form("Type the boat's name.");
      if (!/^[1-9]\d{8}$/.test(mmsi)) return form("A boat's MMSI has 9 digits and does not start with 0.");
      if (!$("#nok").checked) return form("Tick the box to join.");
      cfg = { room, name, mmsi, ok:true }; localStorage.setItem(NKEY, JSON.stringify(cfg));
      P.innerHTML = `<div class="mission"><p>Connecting to room ${esc(room)}…</p></div>`;
      try { await Online.join(room, name, mmsi, panel); } catch (e) { form(e.message); }
    };
  }
  function panel(st) {
    if (P.hidden) return;
    if (st.status === "off") return;
    if (st.status === "err") return form(st.msg || "Connection lost. Try again.");
    const rc = st.status === "reconnecting";
    P.innerHTML = `<div class="mission"><h3>🌐 Room ${esc(cfg.room)}</h3>${rc ? `<p class="fail"><b>⚠ ${T2("Connessione persa: mi ricollego da solo, resta nella stanza.","Connection lost: reconnecting by itself, stay in the room.")}</b></p>` : ""}
      <p class="small">You are <b>${esc(cfg.name)}</b> · MMSI ${esc(cfg.mmsi)}. Switch on the radio and choose the channel.</p>
      <h3 style="margin-top:12px">Boats in the room</h3>
      ${st.peers.length ? `<ul class="peers">${st.peers.map(p => `<li><b>${esc(p[0])}</b> · ${esc(p[1])}</li>`).join("")}</ul>` : `<p class="mute small">${T2("Nessun altro per ora. Dai il codice della stanza all'altra persona.","Nobody else yet. Give the room code to the other person.")}</p>`}
      <ul class="small bil">
        <li>${T2("Voce: tieni premuto il microfono, parla (massimo 20 secondi), rilascia.","Voice: hold the microphone, speak (20 seconds at most), release.")}</li>
        <li>${T2("Chiamata DSC: MENU → DSC CALL → INDIVIDUAL → scegli la barca. Chi riceve conferma con ENTER.","DSC call: MENU → DSC CALL → INDIVIDUAL → choose the boat. The receiver acknowledges with ENTER.")}</li>
        <li>${T2("Mentre trasmetti non senti gli altri: è simplex, come in mare.","While you transmit you cannot hear the others: it is simplex, as at sea.")}</li></ul>
      <button class="btn ghost" id="nleave">Leave the room</button></div>`;
    $("#nleave").onclick = () => { Online.leave(); form(); };
  }
}

/* ---------- lingua ---------- */
function langUI() {
  const b = $("#lang");
  if (b) { b.querySelectorAll("[data-l]").forEach(x => x.classList.toggle("on", x.dataset.l === window.LANG)); b.onclick = () => window.setLang(EN ? "it" : "en"); }
  const NAV = { "#home":"Home", "#studio":T("Studio","Study"), "#quiz":"Quiz", "#pratica":T("Pratica","Practice"), "#radio":"RADIO" };
  document.querySelectorAll("nav.tabs a").forEach(a => { const s = a.querySelector("span"); if (s && NAV[a.getAttribute("href")]) s.textContent = NAV[a.getAttribute("href")]; });
  document.querySelector("nav.tabs")?.setAttribute("aria-label", T("Sezioni","Sections"));
  $("#back")?.setAttribute("aria-label", T("Indietro","Back"));
  if (window.LANG_CHOSEN) return;
  /* primo avvio: scelta della lingua */
  const d = document.createElement("dialog"); d.className = "langpick";
  d.innerHTML = `<img src="icons/icon-192.png" alt="" width="72" height="72"><h2>${APP}</h2><p class="mute">Get ready for the exam · Preparati all'esame</p>
    <p><b>Choose your language</b><br><b>Scegli la lingua</b></p>
    <div class="lp"><button class="btn" data-l="en">${FL("UK")} English</button><button class="btn" data-l="it">${FL("IT")} Italiano</button></div>
    <p class="small mute">You can change it any time with EN | IT at the top.<br>Puoi cambiarla quando vuoi con EN | IT in alto.</p>`;
  document.body.append(d); d.showModal();
  d.addEventListener("cancel", e => e.preventDefault());
  d.querySelectorAll("[data-l]").forEach(x => x.onclick = () => { window.LANG_CHOSEN = true; d.close(); d.remove(); window.setLang(x.dataset.l); });
}

/* ---------- router ---------- */
function route() {
  const r = (location.hash || "#home").slice(1) || "home";
  if (r !== "radio") { document.body.classList.remove("fsm-on"); Radio.stopAudio(); if (window.Online && r !== "istruttore") Online.leave(); }
  document.body.classList.toggle("on-radio", r === "radio");
  if (r !== "esame" && Q && Q.exam) { /* esame in corso: lo lasci */ }
  head(r); window.scrollTo(0, 0);
  if (r.startsWith("cap-")) return chapter(+r.slice(4));
  if (r.startsWith("proc-")) return proc(r.slice(5));
  if (r.startsWith("paese-")) return paese(r.slice(6));
  if (r !== "istruttore") document.body.classList.remove("cgc-on");
  if (r === "istruttore") return CG.render(main);
  ({ home, studio, schede, quiz: quizHome, esame, ripasso, pratica, quale, scenari, fonetico, radio, paesi }[r] || home)();
}
addEventListener("hashchange", route);
$("#back").onclick = () => history.length > 1 ? history.back() : (location.hash = "#home");
langUI();
route();

if ("serviceWorker" in navigator && location.protocol === "https:" && !window.Capacitor) {
  try {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(r => r.update()).catch(() => {});
    /* quando arriva una versione nuova, la pagina si ricarica da sola una volta */
    let done = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !done && !document.querySelector(".ptt.tx, .cgptt.tx")) { done = true; location.reload(); } });
  } catch (e) {}
}
}
