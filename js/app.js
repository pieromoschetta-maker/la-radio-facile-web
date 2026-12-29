{
const D = window.DATA, $ = s => document.querySelector(s), main = $("#main");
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

/* ---------- testata ---------- */
const TITLES = { radio:"RADIO · simulatore", istruttore:"Guardia Costiera", home:"La radio facile", studio:"Studio", schede:"Schede rapide", quiz:"Quiz", esame:"Simulazione d'esame", pratica:"Pratica", quale:"Quale procedura?", scenari:"Scenari d'esame", fonetico:"Alfabeto fonetico", ripasso:"Ripasso errori" };
function head(r) {
  const t = r.startsWith("cap-") ? "Capitolo " + r.slice(4) : r.startsWith("proc-") ? "Procedura" : TITLES[r] || "La radio facile";
  $("#ttl").textContent = t;
  $("#back").hidden = r === "home" || ["studio","quiz","pratica","radio"].includes(r);
  const tab = r.startsWith("cap-") || r === "schede" ? "studio" : r === "esame" || r === "ripasso" ? "quiz" : r.startsWith("proc-") || ["quale","scenari","fonetico"].includes(r) ? "pratica" : r;
  document.querySelectorAll("nav.tabs a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + tab));
  const st = chStats(); $("#pill").textContent = st.pct + "% quiz";
}

/* ---------- IMMAGINI (dal libro «La radio facile») ---------- */
const FIG = {
  "Chi regola la radio di bordo": ["itu-imo", "ITU e IMO: chi fa le regole nel mondo"],
  "A bordo servono tre cose": ["a-bordo", "Radio omologata, licenza di stazione e certificato dell'operatore"],
  "Call sign e licenza portatile": ["callsign", "Il nome della barca può ripetersi, il call sign no"],
  "Il certificato SRC": ["certificato", "Esempio di certificato SRC (illustrazione)"],
  "Chi usa la VHF": ["chi-usa", "In mare le ship stations, a terra le coast stations"],
  "Bande e frequenze": ["bande", "Le bande radio: la tua radio lavora in VHF"],
  "Come viaggiano le onde": ["onde", "VHF line of sight: oltre l'orizzonte radio il segnale non arriva"],
  "La portata: 3 × √h": ["portata", "Si sommano gli orizzonti delle due antenne"],
  "Le classi delle radio VHF-DSC": ["classi", "Classe A, B e D: per l'esame SRC conta la D"],
  "Cos'è il Distress": ["distress", "Pericolo grave e imminente: serve aiuto immediato"],
  "Il Mayday a voce: MIRPDANIO": ["mirpdanio", "MIRPDANIO: la sequenza del Mayday"],
  "I quattro tipi di chiamata": ["priorita", "Azione DSC e azione voce, in ordine di priorità"],
  "Potenza e capture effect": ["capture", "Sullo stesso canale vince il segnale più forte"],
  "Antenna e batteria": ["antenne", "Vela: 3 dBi fascio largo. Motore: 6 dBi fascio stretto"],
  "Il set-up della radio": ["setup", "Comandi della radio VHF-DSC"],
  "La posizione": ["rilevamento", "Stessa barca: rilevamento dal faro e coordinate"],
  "I canali": ["simplex", "Simplex: una frequenza. Duplex: due frequenze"],
  "Chiamare sul 16": ["marina", "Ogni marina ha il suo canale: lo trovi sul portolano"],
  "GMDSS in breve": ["gmdss-schema", "Due mezzi indipendenti per dare l'allarme"],
  "DSC: Digital Selective Calling": ["dsc-menu", "Il menu DSC: scegli il tipo di chiamata"],
  "MMSI: Maritime Mobile Service Identity": ["mmsi", "Le prime tre cifre (MID) indicano lo Stato"],
  "La gerarchia delle chiamate": ["gerarchia", "Prima il DSC, poi la voce"],
  "Chiamata individuale di routine con DSC": ["dsc-invia", "Dove sono il menu DSC e il tasto DISTRESS"],
  "Chiamata di gruppo": ["gruppo", "Suonano solo le radio del gruppo"],
  "Come inviare l'allerta DSC": ["distress-seq", "Prima l'allerta DSC, poi il Mayday a voce"],
  "Cosa succede dopo": ["dopo", "Tu e la Guardia Costiera, passo per passo"],
  "Silenzio radio": ["silenzio", "Seelonce Mayday: tutte le altre stazioni tacciono"],
  "Falso allarme": ["falso", "Spegni, riaccendi sul 16, trasmetti la cancellazione"],
  "Mayday relay": ["relay", "Nessun acknowledgement: dopo 5 minuti lanci tu il relay"],
  "DSC «All Ships»: stessa procedura per entrambe": ["urgency", "Urgency e Safety: stessa sequenza"],
  "Sicurezza: SÉCURITÉ": ["securite", "Un container alla deriva: messaggio di Sécurité"],
  "Le 4 aree GMDSS": ["aree", "Da A1 (VHF) ad A4 (poli)"],
  "EPIRB": ["epirb", "Le parti di un EPIRB"],
  "Registrare l'EPIRB": ["epirb-hex", "L'Hex ID di 15 caratteri è sull'etichetta"],
  "PLB": ["plb", "Il PLB si porta addosso"],
  "SART": ["sart", "Il SART si vede a circa 5 nm da una nave e 30 nm da un elicottero"],
  "NAVTEX": ["navtex", "Ricevitore NAVTEX con un avviso di burrasca"],
  "AIS": ["ais", "Sul plotter vedi le navi vicine con nome, rotta e velocità"],
  "Soccorso organizzato": ["allerta", "Dall'EPIRB ai soccorsi: satelliti, stazione a terra, MCC, RCC"]
};
const EXTRA = { "SART": ["sart-radar", "Sul radar: 12 puntini, poi archi, poi cerchi"], "EPIRB": ["epirb-cat", "Categoria 1 (float-free): si sgancia e si attiva da sola"] };
const IMG = n => `img/${n}.webp`;
/* Link al libro su Amazon: sostituire con la pagina del libro quando esce (ASIN). */
const BOOK_URL = "https://www.amazon.it/s?k=La+radio+facile+Piero+Moschetta";
const amz = (t = "Acquista su Amazon", cls = "") => `<a class="btn amz ${cls}" href="${BOOK_URL}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19c4.5 2.6 11.5 2.6 16 0M17 17.5l3 1.5-.6-3.3"/><path d="M6 5h12v9H6z"/><path d="M9 5V3h6v2"/></svg>${t}</a>`;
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
const fig = (f, cls = "") => f ? `<figure class="fig ${cls} ${SMALL.includes(f[0]) ? "small" : ""}"><button class="zoom" data-z="${f[0]}" data-c="${f[1].replace(/"/g, "&quot;")}" aria-label="Ingrandisci: ${f[1].replace(/"/g, "&quot;")}"><img src="${IMG(f[0])}" alt="${f[1].replace(/"/g, "&quot;")}" loading="lazy"></button><figcaption>${f[1]}</figcaption></figure>` : "";
function bindZoom() {
  document.querySelectorAll(".zoom").forEach(b => b.onclick = () => {
    const d = document.createElement("dialog"); d.className = "lb";
    d.innerHTML = `<img src="${IMG(b.dataset.z)}" alt=""><p>${b.dataset.c}</p><button class="btn" autofocus>Chiudi</button>`;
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
  fon: '<path d="M4 18 8 6l4 12M5.5 14h5M14 6h4a3 3 0 0 1 0 6h-4zm0 6h4.5a3 3 0 0 1 0 6H14z"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;

/* ---------- HOME ---------- */
/* disegno della radio per la «porta» del simulatore */
const RADIO_ART = `<svg viewBox="0 0 320 200" role="img" aria-label="Radio VHF DSC del simulatore">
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

function home() {
  const st = chStats(), w = wrongs().length, last = store.exams.at(-1);
  const lc = store.lastCh || 1, c = D.chapters.find(x => x.n === lc), cr = chRead(lc);
  const totR = D.chapters.reduce((a, x) => a + chRead(x.n).r, 0), totT = D.chapters.reduce((a, x) => a + D.study[x.n].length, 0);
  const mDone = Radio.MISSIONS.filter(m => store.radio[m.id]).length, mTot = Radio.MISSIONS.length;
  const nextM = Radio.MISSIONS.filter(m => !store.radio[m.id]).slice(0, 3);
  main.innerHTML = `<div class="hello"><h1>Esame SRC</h1><p>Scegli cosa fare oggi.</p></div>
  <div class="doors">
    <a class="door dstudy" href="#studio"><span class="dimg"><img src="${IMG("scena")}" alt="" loading="lazy"></span><span class="dk">Lo studio</span><b>STUDIA</b>
      <span class="dp">Capitoli illustrati, quiz e simulazione d'esame</span>
      <span class="dbar"><i style="width:${Math.round(totR / totT * 100)}%"></i></span><span class="dmeta">${totR} di ${totT} schede · ${st.pct}% quiz</span>
      <span class="dgo">${store.lastCh ? "Continua" : "Inizia"} ›</span></a>
    <a class="door dradio" href="#radio"><span class="dart">${RADIO_ART}</span><span class="dk">Il simulatore</span><b>RADIO</b>
      <span class="dp">Usa una vera radio VHF-DSC: missioni, Mayday e chiamate online</span>
      <span class="dbar"><i style="width:${Math.round(mDone / mTot * 100)}%"></i></span><span class="dmeta">${mDone} di ${mTot} missioni</span>
      <span class="dgo">▶ Inizia</span></a>
  </div>

  <section class="zone zstudy" aria-labelledby="zs"><div class="zhead"><span class="zico">${ico("studio")}</span><h2 id="zs">Studia</h2></div>
    <a class="cont" href="#cap-${lc}"><span class="cthumb">${chCover(lc, "xMaxYMid slice")}</span><div><span class="kick">${store.lastCh ? "Riprendi da qui" : "Inizia da qui"} · Capitolo ${lc}</span><h3>${c.t}</h3>
      <div class="bar"><i style="width:${cr.pct}%;background:var(--or)"></i></div><span class="small mute">${cr.r} di ${cr.t} schede</span></div><span class="go" aria-hidden="true">›</span></a>
    <div class="statrow">
      <div>${ring(Math.round(totR / totT * 100), "Schede lette", "var(--sea-l)")}<b>Schede</b><span>${totR} di ${totT}</span></div>
      <div>${ring(st.pct, "Domande giuste", "var(--ok)")}<b>Quiz</b><span>${st.done} giuste</span></div>
      <div>${ring(last ? last.pct : 0, "Ultima simulazione", "var(--or)")}<b>Esame</b><span>${last ? (last.pct >= 75 ? "superato" : "da rifare") : "non ancora"}</span></div>
    </div>
    <div class="quick">
      <a href="#quiz"><i>${ico("quiz")}</i>Quiz</a><a href="#esame"><i>${ico("esame")}</i>Esame</a>
      <a href="#pratica"><i>${ico("prat")}</i>Procedure</a><a href="#fonetico"><i>${ico("fon")}</i>Fonetico</a></div>
    ${w ? `<a class="alert" href="#ripasso"><b>${w}</b> ${w === 1 ? "domanda sbagliata" : "domande sbagliate"} da ripassare ›</a>` : ""}
    <div class="hrow"><h3>Gli 8 capitoli</h3><a href="#studio" class="small">Vedi tutti</a></div>
    <div class="carousel">${D.chapters.map(x => chCard(x)).join("")}</div>
    <div class="ptiles">
      ${ptile("#pratica", "distress-seq", "Procedure", "Metti in ordine Mayday, Pan Pan, Sécurité e Relay")}
      ${ptile("#quale", "gerarchia", "Quale procedura?", "20 situazioni: Mayday, Pan Pan o Sécurité?")}
      ${ptile("#schede", "a-bordo", "Schede rapide", "Le procedure in sintesi da tenere a bordo")}
    </div>
    <div class="bookbox"><a class="bbc" href="${BOOK_URL}" target="_blank" rel="noopener" aria-label="Il libro La radio facile su Amazon"><img src="${IMG("copertina")}" alt="Copertina del libro La radio facile" loading="lazy"></a>
      <div><span class="kick">Il libro dell'app</span><h3>«La radio facile»</h3><p>Il manuale completo per l'esame SRC di Piero Moschetta: procedure passo per passo, esempi in inglese radio ed esercizi.</p>${amz("Vedi su Amazon")}</div></div>
  </section>

  <section class="zone zradio" aria-labelledby="zr"><div class="zhead"><span class="zico">${ico("radio")}</span><h2 id="zr">Radio</h2><span class="zsub">simulatore VHF-DSC</span></div>
    <a class="rplay" href="#radio"><span class="rart">${RADIO_ART}</span><span><b>▶ Accendi la radio</b><span>${mDone ? `${mDone} di ${mTot} missioni completate` : `${mTot} missioni come all'esame pratico`}</span></span></a>
    ${nextM.length ? `<h3>Prossime missioni</h3><ol class="mlist">${nextM.map(m => `<li><a href="#radio" data-goto="${m.id}"><b>${m.t}</b><span>${m.d}</span></a></li>`).join("")}</ol>` : `<p class="rdone">Tutte le missioni completate. Ora prova la radio online.</p>`}
    <div class="rmodes"><a href="#radio" data-net="1"><b>🌐 Online</b><span>Parla con un'altra radio, in una stanza con il codice</span></a></div>
  </section>

`;
  main.querySelectorAll("[data-goto]").forEach(a => a.onclick = () => { sessionStorage.setItem("src-goto", a.dataset.goto); });
  main.querySelectorAll("[data-net]").forEach(a => a.onclick = () => { sessionStorage.setItem("src-goto", "net"); });
}
const chCard = x => { const r = chRead(x.n), q = chStats(x.n); return `<a class="ccard" href="#cap-${x.n}"><div class="cimg">${chCover(x.n)}${r.r === r.t ? '<span class="done" aria-label="Capitolo letto">✓</span>' : ""}</div>
  <div class="cb"><h3>${x.t}</h3><p>${x.s}</p><div class="mini"><span>📖 ${r.r}/${r.t}</span><span>✔ ${q.pct}% quiz</span></div><div class="bar"><i style="width:${r.pct}%;background:var(--or)"></i></div></div></a>`; };
const ptile = (h, im, t, p) => `<a class="ptile" href="${h}"><img src="${IMG(im)}" alt="" loading="lazy"><div><h3>${t}</h3><p>${p}</p></div></a>`;

/* ---------- STUDIO ---------- */
function studio() {
  main.innerHTML = `<section class="band"><h2>I capitoli</h2><p class="mute">Ogni capitolo è fatto di schede brevi con un disegno. Segna «Ho capito» quando hai finito una scheda.</p>
    <div class="cgrid">${D.chapters.map(x => chCard(x)).join("")}
    <a class="ccard" href="#schede"><div class="cimg">${chCover(9)}</div><div class="cb"><h3>Schede rapide e glossario</h3><p>Le procedure in sintesi, i canali e le parole inglesi da sapere.</p></div></a></div></section>`;
}
const table = (rows, h) => `<div class="scroll"><table><thead><tr><th>${h[0]}</th><th>${h[1]}</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join("")}</tbody></table></div>`;
const point = x => { const m = x.match(/^([^:]{2,48}):\s(.+)$/); return m ? `<li><b class="term">${m[1]}</b><span>${m[2]}</span></li>` : `<li><span>${x}</span></li>`; };
function chapter(n) {
  const c = D.chapters.find(x => x.n === n); if (!c) return home();
  store.lastCh = n; store.seen = store.seen || {}; save();
  const blocks = D.study[n].map((b, i) => { const f = FIG[b.h], ex = EXTRA[b.h], ok = store.seen[seenKey(n, i)];
    const first = b.p.slice(0, 3), rest = b.p.slice(3);
    return `<article class="sx${ok ? " read" : ""}" id="s${i}"><header><span class="sn">${i + 1}</span><h3>${b.h}</h3></header>
    ${fig(f)}
    <ul class="pts">${first.map(point).join("")}</ul>
    ${rest.length ? `<details class="more"><summary>${rest.length === 1 ? "Un altro punto" : "Altri " + rest.length + " punti"}</summary><ul class="pts">${rest.map(point).join("")}</ul></details>` : ""}
    ${ex ? fig(ex, "small") : ""}
    ${b.calc ? calcHTML() : ""}${b.phon ? `<div class="phon">${D.phonetic.map(p => `<div><b>${p[0]}</b>${p[1]}</div>`).join("")}${D.digits.map((d, k) => `<div><b>${k}</b>${d}</div>`).join("")}</div><p><a class="btn sea" href="#fonetico">Allenati con l'alfabeto</a></p>` : ""}
    ${b.chan ? table(D.channels, ["Canale","Uso"]) : ""}${b.pw ? table(D.prowords, ["Proword","Significato"]) : ""}
    ${b.mmsi ? mmsiHTML() : ""}${b.mirp ? `<p><a class="btn sea" href="#proc-mayday">Allenati a mettere in ordine il Mayday</a></p>` : ""}
    <button class="got" data-i="${i}" aria-pressed="${ok ? "true" : "false"}">${ok ? "✓ Letta" : "Ho capito"}</button></article>`; }).join("");
  const nx = D.chapters.find(x => x.n === n + 1), r = chRead(n);
  main.innerHTML = `<div class="chcover" style="--ca:${CH_COL[n][0]};--cb:${CH_COL[n][1]}"><div class="cvart">${chCover(n)}</div><div class="ov"><span class="kick">Capitolo ${n}</span><h1>${c.t}</h1><p>${c.s}</p>
    <div class="cbar"><div class="bar"><i id="cbar" style="width:${r.pct}%;background:var(--or)"></i></div><span id="cread">${r.r} di ${r.t} schede</span></div></div></div>
    <nav class="toc" aria-label="Schede del capitolo">${D.study[n].map((b, i) => `<a href="#cap-${n}" data-s="${i}" class="${store.seen[seenKey(n, i)] ? "ok" : ""}">${i + 1}. ${b.h.replace(/:.*/, "")}</a>`).join("")}</nav>
    <section class="band" style="padding-top:8px">${blocks}
    <div class="endch"><h3>Fine del capitolo ${n}</h3><p class="mute">Verifica subito cosa ricordi.</p><div class="row"><a class="btn" href="#quiz" id="qch">Quiz sul capitolo</a>${nx ? `<a class="btn ghost" href="#cap-${n + 1}">Capitolo ${n + 1}: ${nx.t} ›</a>` : ""}</div></div>
    <p class="bookfoot">Esempi completi ed esercizi di questo capitolo: libro <a href="${BOOK_URL}" target="_blank" rel="noopener">«La radio facile»</a>.</p></section>`;
  $("#qch").onclick = e => { e.preventDefault(); startQuiz(D.quiz.filter(q => q.ch === n), "Capitolo " + n); };
  document.querySelectorAll(".toc a").forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById("s" + a.dataset.s).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
  document.querySelectorAll(".got").forEach(b => b.onclick = () => {
    const k = seenKey(n, b.dataset.i), on = !store.seen[k]; store.seen[k] = on; save();
    b.textContent = on ? "✓ Letta" : "Ho capito"; b.setAttribute("aria-pressed", on); b.closest(".sx").classList.toggle("read", on);
    document.querySelector(`.toc a[data-s="${b.dataset.i}"]`).classList.toggle("ok", on);
    const rr = chRead(n); $("#cbar").style.width = rr.pct + "%"; $("#cread").textContent = `${rr.r} di ${rr.t} schede`;
    if (on) { const nxt = document.getElementById("s" + (+b.dataset.i + 1)); if (nxt) nxt.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
  });
  bindZoom();
  if (D.study[n].some(b => b.calc)) bindCalc();
  if (D.study[n].some(b => b.mmsi)) bindMmsi();
}
const calcHTML = () => `<div class="calc"><h3>Calcola la portata</h3>
  <label for="h1">Antenna A: <b id="h1v"></b> m</label><input id="h1" type="range" min="1" max="100" value="16">
  <label for="h2">Antenna B: <b id="h2v"></b> m</label><input id="h2" type="range" min="1" max="100" value="25">
  <div id="cbars" style="margin-top:12px"></div></div>`;
function bindCalc() {
  const f = () => { const a = +$("#h1").value, b = +$("#h2").value, ra = 3 * Math.sqrt(a), rb = 3 * Math.sqrt(b), t = ra + rb;
    $("#h1v").textContent = a; $("#h2v").textContent = b;
    const w = x => (x / 60 * 100).toFixed(1) + "%", r = x => Math.round(x * 10) / 10;
    $("#cbars").innerHTML = `<div class="small">A: 3 × √${a} = <b>${r(ra)} nm</b></div><div class="bar" style="height:14px"><i style="width:${w(ra)};background:var(--sea)"></i></div>
      <div class="small" style="margin-top:8px">B: 3 × √${b} = <b>${r(rb)} nm</b></div><div class="bar" style="height:14px"><i style="width:${w(rb)};background:var(--or)"></i></div>
      <p style="margin-top:12px">Portata teorica: <span class="big">${r(t)} nm</span></p>`; };
  $("#h1").oninput = f; $("#h2").oninput = f; f();
}
const mmsiHTML = () => `<div class="calc"><h3>Decodifica un MMSI</h3><label for="mm">Scrivi 9 cifre</label><input id="mm" type="text" inputmode="numeric" maxlength="9" value="002320011" autocomplete="off"><div id="mmo" style="margin-top:10px"></div>
  <div class="chips" style="margin-top:8px">${["247123456","024712345","002470001","235912345","824712345","970123456"].map(x => `<button class="chip" data-m="${x}">${x}</button>`).join("")}</div></div>`;
function decode(m) {
  if (!/^\d{9}$/.test(m)) return "Servono 9 cifre.";
  const mid = (x) => D.mids[x] ? `${x} = ${D.mids[x]}` : `MID ${x}`;
  if (m.startsWith("970")) return "<b>AIS-SART</b>: identità che inizia con 970.";
  if (m.startsWith("972")) return "<b>MOB AIS/DSC</b>: identità che inizia con 972.";
  if (m.startsWith("00")) return `<b>Stazione costiera</b> (00 + MID): ${mid(m.slice(2, 5))}.`;
  if (m.startsWith("0")) return `<b>Gruppo di barche</b> (0 + MID): ${mid(m.slice(1, 4))}.`;
  if (m.startsWith("8")) return `<b>Portatile DSC</b> con MMSI dedicato (8 + MID): ${mid(m.slice(1, 4))}.`;
  if (/^23[2-5]9/.test(m)) return `<b>Portatile DSC britannico</b>: ${mid(m.slice(0, 3))}, il 9 identifica il portatile.`;
  return `<b>Barca</b>: ${mid(m.slice(0, 3))}, poi 6 cifre che identificano la barca.`;
}
function bindMmsi() {
  const f = () => $("#mmo").innerHTML = decode($("#mm").value.trim());
  $("#mm").oninput = f; document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { $("#mm").value = b.dataset.m; f(); }); f();
}
function schede() {
  main.innerHTML = `<section class="band"><h2>Schede rapide</h2>` +
    D.cards.map(c => `<div class="qc" style="--c:${c.col}"><h3>${c.t}</h3><ol>${c.s.map(x => `<li>${x}</li>`).join("")}</ol></div>`).join("") +
    `<h2 style="margin-top:24px">Canali essenziali</h2>${table(D.channels, ["Canale","Uso"])}
    <h2 style="margin-top:24px">Prowords</h2>${table(D.prowords, ["Proword","Significato"])}
    <h2 style="margin-top:24px">Glossario inglese-italiano</h2>${table(D.glossary, ["Inglese","Italiano"])}</section>`;
}

/* ---------- QUIZ ---------- */
let Q = null;
function quizHome() {
  const w = wrongs().length;
  main.innerHTML = `<section class="band"><h2>Quiz</h2><p class="mute">${D.quiz.length} domande: le 40 del libro più altre scritte a partire dai capitoli.</p>
    <div class="tiles">
      <a class="tile" href="#esame"><span class="num">20 domande · 25 minuti</span><h3>Simulazione d'esame</h3><p>Nessun aiuto durante la prova, correzione alla fine.</p></a>
      <a class="tile" href="#" id="qall"><span class="num">${D.quiz.length} domande</span><h3>Allenamento libero</h3><p>15 domande a caso, con la spiegazione subito.</p></a>
      <a class="tile" href="#" id="qbook"><span class="num">40 domande</span><h3>Le domande del libro</h3><p>Il quiz del capitolo 10, nell'ordine del libro.</p></a>
      <a class="tile" href="#ripasso"><span class="num">${w} domande</span><h3>Ripasso errori</h3><p>Solo le domande che hai sbagliato l'ultima volta.</p></a>
    </div><h3 style="margin-top:24px">Per capitolo</h3><div class="tiles">` +
    D.chapters.map(c => { const s = chStats(c.n); return `<a class="tile" href="#" data-qc="${c.n}"><span class="num">Capitolo ${c.n} · ${s.tot} domande</span><h3>${c.t}</h3><div class="bar"><i style="width:${s.pct}%"></i></div></a>`; }).join("") + `</div></section>`;
  $("#qall").onclick = e => { e.preventDefault(); startQuiz(shuf(D.quiz).slice(0, 15), "Allenamento"); };
  $("#qbook").onclick = e => { e.preventDefault(); startQuiz(D.quiz.filter(q => q.src === "libro"), "Quiz del libro", { keep:true }); };
  document.querySelectorAll("[data-qc]").forEach(a => a.onclick = e => { e.preventDefault(); const n = +a.dataset.qc; startQuiz(D.quiz.filter(q => q.ch === n), "Capitolo " + n); });
}
function ripasso() {
  const w = wrongs();
  if (!w.length) { main.innerHTML = `<section class="band"><h2>Nessun errore da ripassare</h2><p>Quando sbagli una domanda la trovi qui, finché non la azzecchi.</p><a class="btn" href="#quiz">Vai ai quiz</a></section>`; return; }
  startQuiz(shuf(w), "Ripasso errori");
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
  main.innerHTML = `<section class="band"><div class="prog"><span>${Q.name} · ${Q.i + 1} di ${Q.qs.length}</span>${Q.exam ? '<span class="timer" id="tm"></span>' : `<span class="tag">Cap. ${q.ch}${q.src === "libro" ? " · dal libro" : ""}</span>`}</div>
    <div class="bar"><i style="width:${(Q.i) / Q.qs.length * 100}%;background:var(--sea)"></i></div>
    <p class="q">${q.q}</p><div class="opts">${it.ord.map((oi, k) => {
      let cl = ""; if (answered) cl = oi === q.c ? "ok" : oi === it.pick ? "ko" : ""; else if (Q.exam && it.pick === oi) cl = "ok";
      return `<button class="opt ${cl}" data-o="${oi}" ${answered ? "disabled" : ""}><span class="k">${L[k]}</span><span>${q.a[oi]}</span></button>`; }).join("")}</div>
    ${answered ? `<div class="why"><b>${it.pick === q.c ? "Giusto." : "Sbagliato."}</b> ${q.why}</div>` : ""}
    <div class="row" style="margin-top:18px">${Q.i > 0 && Q.exam ? '<button class="btn ghost" id="prev">Indietro</button>' : ""}
    <button class="btn" id="next" ${(!answered && !Q.exam) || (Q.exam && it.pick === null) ? "disabled" : ""}>${Q.i === Q.qs.length - 1 ? "Fine" : "Avanti"}</button>
    ${Q.exam ? '<button class="btn ghost" id="stop">Consegna</button>' : '<button class="btn ghost" id="stop">Esci</button>'}</div></section>`;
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
  main.innerHTML = `<section class="band"><h2>${Q.name}: risultato</h2><p class="result ${pass ? "pass" : "fail"}">${pct}%</p>
    <p>${ok} risposte giuste su ${Q.qs.length}. ${Q.exam ? (pass ? "Ci sei: ripassa gli errori e prova la parte pratica con la radio." : "Sotto il 75%: ripassa i capitoli dove hai sbagliato e riprova.") : ""}</p>
    ${Q.exam ? '<p class="small mute">La soglia del 75% è un riferimento dell\'app, non il criterio ufficiale dell\'esame.</p>' : ""}
    <div class="row"><a class="btn" href="#quiz">Altri quiz</a>${wrongs().length ? '<a class="btn ghost" href="#ripasso">Ripassa gli errori</a>' : ""}</div>
    ${Q.exam ? `<h3 style="margin-top:24px">Correzione</h3>` + Q.qs.map((x, i) => `<div class="sec"><p><b>${i + 1}. ${x.q.q}</b></p><p class="${x.pick === x.q.c ? "pass" : "fail"}">${x.pick === null ? "Non risposta" : "La tua risposta: " + x.q.a[x.pick]}</p>${x.pick !== x.q.c ? `<p>Giusta: <b>${x.q.a[x.q.c]}</b></p>` : ""}<p class="mute small">${x.q.why}</p></div>`).join("") : ""}</section>`;
  Q = null;
}
function esame() {
  if (Q && Q.exam) return drawQ();
  main.innerHTML = `<section class="band"><h2>Simulazione d'esame</h2><p>20 domande a caso da tutti i capitoli, 25 minuti. Durante la prova non vedi le soluzioni: le trovi alla fine, con la spiegazione.</p>
    <p class="mute small">Durata, numero di domande e soglia del 75% sono impostazioni dell'app per allenarti, non le regole ufficiali dell'esame.</p>
    <button class="btn" id="go">Inizia</button>${store.exams.length ? `<h3 style="margin-top:24px">Le tue prove</h3>` + store.exams.slice(-8).reverse().map(e => `<div class="row"><span style="width:7em">${new Date(e.at).toLocaleDateString("it-IT")}</span><div class="bar" style="flex:1;margin:0"><i style="width:${e.pct}%;background:${e.pct >= 75 ? "var(--ok)" : "var(--ko)"}"></i></div><b>${e.pct}%</b></div>`).join("") : ""}</section>`;
  $("#go").onclick = () => {
    const by = D.chapters.flatMap(c => shuf(D.quiz.filter(q => q.ch === c.n)).slice(0, 2));
    const rest = shuf(D.quiz.filter(q => !by.includes(q))).slice(0, 20 - by.length);
    startQuiz(shuf(by.concat(rest)), "Simulazione", { exam:true });
  };
}

/* ---------- PRATICA ---------- */
function pratica() {
  main.innerHTML = `<section class="band"><h2>Pratica</h2><p class="mute">All'esame contano priorità giusta, procedura giusta, frasi chiare e brevi. Ripeti ogni chiamata ad alta voce.</p>
    <h3>Metti in ordine le frasi</h3><div class="tiles">${D.procedures.map(p => `<a class="tile" href="#proc-${p.id}" style="border-left:6px solid ${p.col}"><h3>${p.t}</h3><p>${p.s}</p>${store.radio["p-" + p.id] ? '<p class="small pass">Completata</p>' : ""}</a>`).join("")}</div>
    <h3 style="margin-top:24px">Altri esercizi</h3><div class="tiles">
      <a class="tile" href="#quale"><span class="num">${D.which.length} situazioni</span><h3>Quale procedura uso?</h3><p>Mayday, Mayday relay, Pan Pan, Sécurité o routine.</p></a>
      <a class="tile" href="#scenari"><span class="num">${D.scenarios.length} scenari</span><h3>Scenari d'esame</h3><p>Leggi, recita a voce, poi confronta con la soluzione.</p></a>
      <a class="tile" href="#fonetico"><span class="num">4 esercizi</span><h3>Alfabeto fonetico</h3><p>Lettere, call sign, MMSI e coordinate.</p></a>
    </div></section>`;
}
function proc(id) {
  const p = D.procedures.find(x => x.id === id); if (!p) return pratica();
  const pool = shuf(p.lines.map((l, i) => ({ t: l[1], i })).concat((p.wrong || []).map(t => ({ t, i: -1 }))));
  let n = 0, err = 0;
  main.innerHTML = `<section class="band" style="--c:${p.col}"><span class="tag">Procedura</span><h1>${p.t}</h1><p>${p.s}. <span class="mute">${p.pre}</span></p>
    <p class="small mute">Tocca le frasi nell'ordine giusto. Attenzione: alcune non fanno parte della chiamata.</p>
    <div class="script" id="done"></div><div class="slot" id="slot">Frase ${1} di ${p.lines.length}</div><div class="pool" id="pool"></div><div id="end"></div></section>`;
  const draw = () => { $("#pool").innerHTML = pool.map((x, k) => x.used ? "" : `<button class="chip" data-k="${k}">${x.t}</button>`).join("");
    document.querySelectorAll("#pool .chip").forEach(b => b.onclick = () => {
      const x = pool[+b.dataset.k];
      if (x.i === n || (x.i >= 0 && p.lines[x.i][1] === p.lines[n][1])) {
        x.used = true; const l = p.lines[n]; n++;
        $("#done").insertAdjacentHTML("beforeend", `<div class="ln"><b>${l[0]}</b><span>${l[1]}</span></div>`);
        if (n === p.lines.length) { $("#slot").remove(); $("#pool").remove(); store.radio["p-" + p.id] = 1; save();
          $("#end").innerHTML = `<div class="why"><b>${err ? "Completata con " + err + " errori." : "Perfetta, nessun errore."}</b> Ora recitala ad alta voce, senza guardare.</div><div class="row" style="margin-top:14px"><button class="btn" id="again">Rifai</button><a class="btn ghost" href="#pratica">Altre procedure</a></div>`;
          $("#again").onclick = () => proc(id); return; }
        $("#slot").textContent = "Frase " + (n + 1) + " di " + p.lines.length; draw();
      } else { err++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
    }); };
  draw();
}
function quale() {
  const list = shuf(D.which); let i = 0, ok = 0;
  const K = ["MAYDAY","MAYDAY RELAY","PAN PAN","SÉCURITÉ","ROUTINE"];
  const draw = () => {
    if (i === list.length) { main.innerHTML = `<section class="band"><h2>Risultato</h2><p class="result ${ok / list.length >= .75 ? "pass" : "fail"}">${ok} / ${list.length}</p><p>Prima classifica la situazione, poi scegli la parola: grave e imminente = MAYDAY; vedi un pericolo e nessuno conferma = MAYDAY RELAY; urgente ma non immediato = PAN PAN; informazione di sicurezza = SÉCURITÉ.</p><div class="row"><button class="btn" id="again">Rifai</button><a class="btn ghost" href="#pratica">Pratica</a></div></section>`; $("#again").onclick = quale; return; }
    const [sit, ans] = list[i];
    main.innerHTML = `<section class="band"><div class="prog"><span>Situazione ${i + 1} di ${list.length}</span><span>${ok} giuste</span></div><p class="q">${sit}</p><div class="kind">${K.map(k => `<button class="opt" data-k="${k}">${k}</button>`).join("")}</div><div id="fb"></div></section>`;
    document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const g = b.dataset.k === ans; if (g) ok++;
      document.querySelectorAll("[data-k]").forEach(x => { x.disabled = true; if (x.dataset.k === ans) x.classList.add("ok"); else if (x === b) x.classList.add("ko"); });
      $("#fb").innerHTML = `<div class="row" style="margin-top:16px"><button class="btn" id="nx">Avanti</button></div>`;
      $("#nx").onclick = () => { i++; draw(); };
    });
  };
  draw();
}
function scenari() {
  main.innerHTML = `<section class="band"><h2>Scenari d'esame</h2><p>Per ogni situazione: <b>leggi</b> lo scenario, <b>recita</b> la chiamata ad alta voce senza guardare, poi <b>confronta</b> con la soluzione. Non serve ripeterla parola per parola, ma ordine e prowords devono essere giusti.</p>` +
    D.scenarios.map((s, i) => `<div class="sec"><span class="tag">${s.k}</span><h3 style="margin-top:6px">${i + 1}. ${s.t}</h3><p>${s.sc}</p><details><summary class="btn ghost" style="list-style:none">Mostra la soluzione</summary><pre class="sol">${s.sol}</pre></details></div>`).join("") +
    `<div class="sec"><h3>Autovalutazione</h3><div class="check">${D.selfCheck.map((c, i) => `<label><input type="checkbox" id="sc${i}">${c}</label>`).join("")}</div></div></section>`;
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
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function coordQ() {
  const la = 30 + Math.floor(Math.random() * 30), lm = Math.floor(Math.random() * 60), ld = Math.floor(Math.random() * 100);
  const lo = Math.floor(Math.random() * 20), om = Math.floor(Math.random() * 60), od = Math.floor(Math.random() * 10);
  const ns = String(la), ms = String(lm).padStart(2, "0"), ds = String(ld).padStart(2, "0"), los = String(lo).padStart(3, "0"), oms = String(om).padStart(2, "0");
  const dg = s => s.split("").map(c => D.digits[+c].toLowerCase()).join(" ");
  const prompt = `${ns}°${ms}.${ds}′N  ${los}°${oms}.${od}′W`;
  const ok = `${cap(dg(ns))} degrees ${dg(ms)} decimal ${dg(ds)} minutes north, ${dg(los)} degrees ${dg(oms)} decimal ${dg(String(od))} minutes west`;
  const bad = [
    `${cap(numSay(la))} degrees ${numSay(lm)} point ${numSay(ld)} minutes north, ${numSay(lo)} degrees ${numSay(om)} point ${numSay(od)} minutes west`,
    `${cap(dg(ns))} degrees ${dg(ms)} decimal ${dg(ds)} minutes north, ${dg(String(lo))} degrees ${dg(oms)} decimal ${dg(String(od))} minutes east`,
    `${cap(dg(ns))} degrees ${dg(ms)} tenths ${dg(ds)} minutes north, ${dg(los)} degrees ${dg(oms)} tenths ${dg(String(od))} minutes west`];
  return { prompt, ok, bad, small:true };
}
const PH = {
  lettere: { t:"Lettere", gen: () => { const p = pick(D.phonetic); return { prompt: p[0], ok: p[1], bad: shuf(D.phonetic.filter(x => x !== p)).slice(0, 3).map(x => x[1]) }; } },
  callsign: { t:"Call sign", gen: () => { const c = rndCall(); return { prompt: c, ok: spell(c), bad: badSpell(c), small:true }; } },
  mmsi: { t:"MMSI e canali", gen: () => {
    if (Math.random() < .35) { const c = pick([16, 13, 67, 72, 77, 80, 12, 14]); return { prompt: "Canale " + c, ok: spell(String(c)), bad: [cap(numSay(c)), "Channel " + numSay(c), String(c).split("").reverse().map(word).join(" ")], small:true }; }
    const m = pick(["247", "235", "232", "002", "024"]) + String(Math.floor(Math.random() * 1e6)).padStart(6, "0");
    const g = m.match(/.{3}/g).map(x => +x);
    return { prompt: m, ok: spell(m), bad: [g.map(x => numSay(x)).join(" "), m.slice(0, 8).split("").map(word).join(" "), m.split("").map((c, i) => i === 4 ? word(String((+c + 1) % 10)) : word(c)).join(" ")], small:true }; } },
  coord: { t:"Coordinate", gen: () => { const q = coordQ(); return q; } }
};
let phMode = "lettere", phOk = 0, phN = 0;
function fonetico() {
  const q = PH[phMode].gen(), opts = shuf([q.ok].concat(q.bad.slice(0, 3)));
  main.innerHTML = `<section class="band"><div class="seg" role="tablist">${Object.keys(PH).map(k => `<button class="${k === phMode ? "on" : ""}" data-m="${k}">${PH[k].t}</button>`).join("")}</div>
    <div class="flash" style="${q.small ? "font-size:clamp(28px,7vw,52px)" : ""}">${q.prompt}</div>
    <p class="mute small" style="text-align:center">Come si dice in radio? ${phN ? `${phOk} giuste su ${phN}` : ""}</p>
    <div class="opts">${opts.map(o => `<button class="opt" data-o="${encodeURIComponent(o)}">${o}</button>`).join("")}</div><div id="fb"></div>
    <details style="margin-top:22px"><summary class="btn ghost" style="list-style:none">Tabella dell'alfabeto</summary><div class="phon" style="margin-top:10px">${D.phonetic.map(p => `<div><b>${p[0]}</b>${p[1]}</div>`).join("")}${D.digits.map((d, i) => `<div><b>${i}</b>${d}</div>`).join("")}</div></details></section>`;
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { phMode = b.dataset.m; phOk = phN = 0; fonetico(); });
  document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const g = decodeURIComponent(b.dataset.o) === q.ok; phN++; if (g) phOk++;
    document.querySelectorAll("[data-o]").forEach(x => { x.disabled = true; if (decodeURIComponent(x.dataset.o) === q.ok) x.classList.add("ok"); else if (x === b) x.classList.add("ko"); });
    $("#fb").innerHTML = `<div class="why">${g ? "Giusto." : "Attenzione:"} ogni lettera con l'alfabeto fonetico, ogni cifra da sola${phMode === "coord" ? "; «decimal» per il punto, latitudine con due cifre e longitudine con tre" : ""}.</div><div class="row" style="margin-top:14px"><button class="btn" id="nx">Avanti</button></div>`;
    $("#nx").onclick = fonetico;
  });
}

/* ---------- RADIO ---------- */
function radio() {
  main.innerHTML = `<section class="band rband"><div class="rtools"><p class="rtip">📱↻ Gira il telefono in orizzontale: la radio diventa più grande.</p><div class="rbar"><div class="seg modes" id="mode"><button data-mode="mis" class="on">Esercizi</button><button data-mode="net">🌐 Online</button></div><button class="btn ghost" id="rfs">⛶ Schermo intero</button></div></div><div id="rad"></div><div class="rlay2"><div>
    <div id="pnet" hidden></div>
    <div id="pmis"><h2>Missioni</h2><div class="seg" id="ms" style="margin-bottom:12px">${Radio.MISSIONS.map((m, i) => `<button data-mi="${m.id}">${i + 1}${store.radio[m.id] ? " ✓" : ""}</button>`).join("")}<button data-mi="">Libera</button></div>
    <div class="mission" id="mis"></div>
    <details style="margin-top:14px"><summary class="mute" style="cursor:pointer;min-height:40px">Come si usa</summary><ul class="small">
      <li><b>ON/OFF</b> (⏻) accende e spegne. <b>VOL</b> e <b>SQL</b> sono le due manopole: con lo squelch sotto 3 senti il fruscio.</li>
      <li><b>CANALE ▲▼</b> cambia canale; nei menu scorre le voci. <b>16/9</b> va al 16 e torna indietro.</li>
      <li><b>H/L</b> alterna 25 W e 1 W. <b>DW</b> attiva il Dual Watch.</li>
      <li><b>MENU</b> apre il menu DSC, <b>ENTER</b> o <b>▶</b> conferma e passa alla schermata dopo, <b>BACK</b> o <b>◀</b> torna indietro.</li>
      <li><b>DISTRESS</b>: tocca il coperchio rosso per sollevarlo, poi tieni premuto 5 secondi: senti un bip a ogni secondo e poi l'allarme, segno che l'allerta è partita.</li>
      <li><b>Microfono</b>: tieni premuto per parlare (tasto PTT) e rilascia; nelle missioni ti chiede che cosa dici.</li>
      <li>Il canale 70 non compare: è solo per il DSC, mai per la voce.</li></ul></details>
  </div></div></div></section>`;
  bindOnline();
  /* schermo intero: vero fullscreen se il browser lo permette, altrimenti la radio copre tutta la pagina */
  const fs = $("#rfs"), rad = $("#rad");
  const tools = document.querySelector(".rbar");
  const fsLabel = () => { const on = !!document.fullscreenElement || rad.classList.contains("fsm"); (on ? rad : tools).appendChild(fs); fs.textContent = on ? "✕ Esci da schermo intero" : "⛶ Schermo intero"; fs.classList.toggle("fsx", on); };
  const exitFs = () => { rad.classList.remove("fsm"); document.body.classList.remove("fsm-on"); fsLabel(); };
  fs.onclick = async () => {
    if (document.fullscreenElement) { try { screen.orientation?.unlock?.(); } catch (e) {} await document.exitFullscreen(); return; }
    if (rad.classList.contains("fsm")) return exitFs();
    try { await rad.requestFullscreen(); try { await screen.orientation?.lock?.("landscape"); } catch (e) {} }
    catch (e) { rad.classList.add("fsm"); document.body.classList.add("fsm-on"); }
    fsLabel();
  };
  document.onfullscreenchange = fsLabel;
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
    if (!Online.ready()) { P.innerHTML = `<div class="mission"><h3>Radio online</h3><p>La connessione al server non è ancora configurata.</p></div>`; return; }
    P.innerHTML = `<div class="mission"><h3>Parla con un'altra radio</h3>
      <p class="small">Entrate nella stessa stanza con lo stesso codice. Vi sentite solo se siete sullo stesso canale. Tieni premuto il microfono per registrare: quando lo rilasci il messaggio parte.</p>
      <label class="fl">Codice stanza<input id="nroom" type="text" autocomplete="off" maxlength="20" value="${esc(cfg.room)}" placeholder="es. SRC-GENNAIO"></label>
      <label class="fl">Nome della barca<input id="nname" type="text" autocomplete="off" maxlength="10" value="${esc(cfg.name)}" placeholder="es. ALBA"></label>
      <label class="fl">MMSI (9 cifre)<input id="nmmsi" type="text" inputmode="numeric" maxlength="9" autocomplete="off" value="${esc(cfg.mmsi)}" placeholder="es. 247123456"></label>
      <label class="ck"><input id="nok" type="checkbox" ${cfg.ok ? "checked" : ""}> Ho capito: la mia voce arriva a chi è nella stanza. Non viene salvata sul server. Non dire dati personali.</label>
      ${err ? `<p class="fail small">${esc(err)}</p>` : ""}
      <button class="btn" id="njoin">Entra nella stanza</button></div>`;
    $("#njoin").onclick = async () => {
      const room = $("#nroom").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), name = $("#nname").value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ""), mmsi = $("#nmmsi").value.trim();
      if (room.length < 4) return form("Il codice stanza deve avere almeno 4 caratteri.");
      if (!name) return form("Scrivi il nome della barca.");
      if (!/^[1-9]\d{8}$/.test(mmsi)) return form("L'MMSI di una barca ha 9 cifre e non inizia con 0.");
      if (!$("#nok").checked) return form("Spunta la casella per entrare.");
      cfg = { room, name, mmsi, ok:true }; localStorage.setItem(NKEY, JSON.stringify(cfg));
      P.innerHTML = `<div class="mission"><p>Connessione alla stanza ${esc(room)}…</p></div>`;
      try { await Online.join(room, name, mmsi, panel); } catch (e) { form(e.message); }
    };
  }
  function panel(st) {
    if (P.hidden) return;
    if (st.status === "off") return;
    if (st.status === "err") return form("Connessione persa. Riprova.");
    P.innerHTML = `<div class="mission"><h3>🌐 Stanza ${esc(cfg.room)}</h3>
      <p class="small">Tu sei <b>${esc(cfg.name)}</b> · MMSI ${esc(cfg.mmsi)}. Accendi la radio e scegli il canale.</p>
      <h3 style="margin-top:12px">Barche collegate</h3>
      ${st.peers.length ? `<ul class="peers">${st.peers.map(p => `<li><b>${esc(p[0])}</b> · ${esc(p[1])}</li>`).join("")}</ul>` : `<p class="mute small">Nessun altro per ora. Dai il codice della stanza all'altra persona.</p>`}
      <ul class="small">
        <li>Voce: tieni premuto il microfono, parla (massimo 20 secondi), rilascia.</li>
        <li>Chiamata DSC: MENU → DSC CALL → INDIVIDUAL → scegli la barca. Chi riceve conferma con ENTER.</li>
        <li>Mentre trasmetti non senti gli altri: è simplex, come in mare.</li></ul>
      <button class="btn ghost" id="nleave">Esci dalla stanza</button></div>`;
    $("#nleave").onclick = () => { Online.leave(); form(); };
  }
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
  if (r === "istruttore") return CG.render(main);
  ({ home, studio, schede, quiz: quizHome, esame, ripasso, pratica, quale, scenari, fonetico, radio }[r] || home)();
}
addEventListener("hashchange", route);
$("#back").onclick = () => history.length > 1 ? history.back() : (location.hash = "#home");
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
