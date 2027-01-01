/* Contenuti dell'app, tratti da «La radio facile» di Piero Moschetta.
   src: "libro" = domanda del capitolo 10 del libro; "nuova" = scritta per l'app dai capitoli, da far verificare all'autore. */
window.DATA = (() => {

const chapters = [
  { n: 1, t: "Licenze e regole", s: "Chi regola la radio, licenza di stazione, call sign, certificato SRC" },
  { n: 2, t: "Come funziona la VHF", s: "Bande, onde, portata, potenza, capture effect, classi" },
  { n: 3, t: "Usare la radio", s: "Set-up, alfabeto fonetico, canali, prowords, chiamate di routine" },
  { n: 4, t: "GMDSS parte 1", s: "GMDSS in breve, DSC e MMSI" },
  { n: 5, t: "Tipi di chiamata e DSC Routine", s: "Gerarchia delle chiamate, chiamata individuale e di gruppo" },
  { n: 6, t: "Distress", s: "Allerta DSC, Mayday, silenzio radio, falso allarme, Mayday relay" },
  { n: 7, t: "Urgency e Safety", s: "Pan Pan, Sécurité e la scelta della procedura" },
  { n: 8, t: "GMDSS parte 2", s: "Aree GMDSS, EPIRB, PLB, SART, NAVTEX, AIS, soccorso" }
];

/* ---------- Schede di studio per capitolo ---------- */
const study = {
  1: [
    { h: "Chi regola la radio di bordo", p: [
      "ITU (International Telecommunication Union): agenzia ONU che stabilisce i canali internazionali VHF e il funzionamento tecnico del GMDSS.",
      "IMO (International Maritime Organization): agenzia ONU per la sicurezza della navigazione; scrive e aggiorna la SOLAS.",
      "Regno Unito: Ofcom rilascia licenze, call sign e MMSI; MCA/HM Coastguard gestisce il soccorso 24 ore su 24; la RYA forma e rilascia l'SRC su delega.",
      "Italia: il MIMIT (ex MiSE) rilascia licenza di esercizio, MMSI e certificati; la Guardia Costiera coordina il soccorso (IMRCC a Roma, numero 1530)."
    ], box: [
      { tag: "La convenzione internazionale", t: "SOLAS", s: "Safety Of Life At Sea", col: "#1d4e89",
        intro: "La convenzione internazionale sulla sicurezza della vita in mare, nata dopo il Titanic (1914); oggi vale la versione del 1974, aggiornata di continuo.",
        p: ["L'IMO la scrive e la aggiorna.",
            "Gli Stati che la firmano la fanno rispettare con le loro autorità marittime e Guardie Costiere.",
            "Il capitolo IV impone radio e GMDSS alle navi SOLAS. Il diporto non commerciale ne è escluso, ma l'IMO lo incoraggia a partecipare al GMDSS."] }
    ]},
    { h: "A bordo servono tre cose", p: [
      "Una radio omologata (VHF-DSC Classe D, CE type-approved).",
      "La licenza di stazione: Ship Radio Licence (UK) o licenza di esercizio (Italia). Resta con la barca.",
      "Il certificato dell'operatore: lo Short Range Certificate. Viene con te.",
      "Errore classico: confondere licenza e certificato."
    ]},
    { h: "Licenza di stazione e certificato dell'operatore", docs: true, countries: true, p: [
      "Ogni Paese ha la sua autorità radio, i suoi moduli e i suoi costi; le procedure in mare invece sono le stesse dappertutto.",
      "Se vendi la barca nel Regno Unito il nuovo proprietario chiede una nuova licenza: call sign e MMSI restano alla barca."
    ], box: [
      { flag: "it", t: "Italia", s: "MIMIT · licenza di esercizio", col: "#1b6e36",
        p: ["Si chiede su nautica.mimit.gov.it ed è legata all'unità da diporto.", "Vale 10 anni; va aggiornata se cambiano dati o apparati.", "Call sign che inizia con I, MMSI che inizia con 247."] },
      { flag: "gb", t: "Regno Unito", s: "Ofcom · Ship Radio Licence", col: "#1d4e89",
        p: ["Gratuita online, legata alla barca.", "Dati da confermare ogni 10 anni.", "Call sign come MVYQ8, MMSI che inizia con 232–235."] }
    ]},
    { h: "Call sign e licenza portatile", p: [
      "Il call sign (nominativo internazionale) identifica in modo unico la barca e la sua stazione radio. In radio: «Juliet – Mike Victor Yankee Quebec Eight».",
      "Ship Portable Radio Licence (UK): intestata a una persona e al suo portatile DSC e PLB, vale solo nelle acque territoriali UK, identificativo «T» (es. T12345), MMSI 2359xxxxx.",
      "In Italia non esiste una licenza portatile personale: la licenza resta legata all'unità. Un portatile DSC ha MMSI dedicato che inizia con 8 (8247xxxxx)."
    ]},
    { h: "Il certificato SRC", p: [
      "È la «patente» per la radio VHF-DSC: vale per tutta la vita, segue la persona, è riconosciuto a livello internazionale.",
      "In Italia il certificato limitato RTF (senza esame) non vale con il DSC attivo: serve un certificato GMDSS come l'SRC.",
      "La radio la usa chi ha il certificato, o chi è sotto la sua diretta supervisione."
    ]},
    { h: "I 10 comandamenti: cosa non devi mai fare", ol: true, p: [
      "Non trasmettere senza il permesso del comandante.",
      "Non trasmettere segnali di soccorso, urgenza o sicurezza falsi o ingannevoli.",
      "Non trasmettere senza identificarti.",
      "Non interferire con il traffico prioritario (soccorso, urgenza, sicurezza).",
      "Non trasmettere a tutti senza aspettare risposta, salvo messaggi di soccorso, urgenza o sicurezza.",
      "Non trasmettere musica.",
      "Non fare trasmissioni non necessarie.",
      "Non usare linguaggio volgare, indecente od osceno.",
      "Non usare canali che non sei autorizzato a usare.",
      "Non usare una radio marittima da terra per messaggi che vanno fatti per telefono, salvo che tu sia una stazione costiera autorizzata."
    ], box: [
      { tag: "Da ricordare", t: "Regole d'oro", col: "#1d4e89",
        p: ["Ascolta prima di parlare.", "Non occupare mai il canale 16 senza motivo.", "Non chiamare mai senza identificarti.", "Ascolto radio: in navigazione tieni la radio accesa sul canale 16."] },
      { tag: "Note", t: "Giornale radio", col: "#0b6e8a",
        intro: "Le norme chiedono a ogni nave con impianto radio di annotare i messaggi di soccorso, urgenza e sicurezza inviati o ricevuti. Il diporto non ha un obbligo formale, ma è buona pratica annotare sul giornale di bordo i fatti radio importanti e la posizione del giorno." },
      { tag: "Note", t: "Segretezza", col: "#4f2a7d",
        intro: "Rispetta la riservatezza: è reato intercettare senza autorizzazione comunicazioni radio non destinate al pubblico." }
    ]}
  ],
  2: [
    { h: "Chi usa la VHF", p: [
      "In mare (ship stations): navi, la tua barca, altre barche, radio portatili, elicotteri.",
      "A terra (coast stations): Guardia Costiera e centri di soccorso (MRCC), VTS, marine, circoli velici."
    ]},
    { h: "Bande e frequenze", p: [
      "MF 300 kHz–3 MHz: SSB e NAVTEX, onda di terra. Certificato LRC o GOC.",
      "HF 3–30 MHz: lunga distanza, onda di cielo che rimbalza sulla ionosfera.",
      "VHF 30–300 MHz: la radio marina lavora a circa 156–162 MHz, con DSC e AIS. Certificato SRC.",
      "UHF: EPIRB a 406 MHz, GPS e Inmarsat intorno a 1,5 GHz.",
      "SHF: radar e radar SART a 9 GHz."
    ]},
    { h: "Come viaggiano le onde", p: [
      "VHF è «line of sight»: viaggia quasi in linea retta e non segue la curvatura terrestre.",
      "Oltre l'orizzonte radio il segnale non arriva.",
      "Con alta pressione e mare calmo, a volte la VHF arriva molto più lontano del previsto."
    ], box: [
      { tag: "Due modi di propagazione", t: "MF e HF", col: "#1b6e36",
        p: ["<b>MF — onda di terra:</b> segue la curvatura terrestre; usata per il NAVTEX.",
            "<b>HF — onda di cielo:</b> rimbalza sulla ionosfera e torna a terra molto lontano: portata lunghissima."] },
      { tag: "Da ricordare", t: "Noi lavoriamo con la banda VHF", col: "#b85d00",
        intro: "La definizione è <b>«line of sight»</b>: viaggia quasi in linea retta e non segue la curvatura terrestre. La tua radio VHF lavora a circa <b>156–162 MHz</b>." }
    ]},
    { h: "La portata: 3 × √h", p: [
      "Orizzonte radio in miglia nautiche = 3 × √(altezza dell'antenna in metri).",
      "Due stazioni si parlano se i loro orizzonti si incontrano: si sommano i due orizzonti.",
      "Esempi: portatile 1 m = 3 nm; motoscafo 4 m = 6 nm; barca a vela 16 m = 12 nm; costiera 100 m = 30 nm.",
      "Sono limiti massimi: barca sbandata, colline e bassa potenza riducono la portata."
    ], calc: true },
    { h: "Potenza e capture effect", p: [
      "Bassa potenza 1 W: porto, marina, barche vicine. Alta potenza 25 W: soccorso, urgenza, sicurezza.",
      "Capture effect: se due stazioni trasmettono sullo stesso canale, senti solo la più forte.",
      "Rischio: un Mayday da un portatile a 5 W può essere coperto da chi trasmette a 25 W."
    ]},
    { h: "Cosa riduce la portata", p: [
      "L'orizzonte radio, legato all'altezza dell'antenna.",
      "Posizione dell'antenna: alberi, vele e sovrastrutture schermano il segnale.",
      "Ostacoli: promontori ed edifici. Passare da 1 a 25 W non supera gli ostacoli fisici.",
      "Cavi e connettori rovinati, troppo lunghi o ossidati.",
      "Batteria scarica: la potenza cala o la radio si spegne."
    ]},
    { h: "Antenna e batteria", p: [
      "Barca a vela: antenna 3 dBi a fascio largo, tiene il segnale anche con la barca sbandata.",
      "Barca a motore: antenna 6 dBi a fascio stretto, più lontano con lo scafo dritto.",
      "Solo cavi coassiali nautici, corti, integri, connettori puliti.",
      "Controlla la carica prima di partire e usa 1 W in porto."
    ]},
    { h: "Le classi delle radio VHF-DSC", p: [
      "Classe A: navi SOLAS, tutte le funzioni DSC, ricevitore dedicato sul 70.",
      "Classe B: navi non SOLAS con impianto GMDSS.",
      "Classe D: diporto. Distress, Urgency e Safety a tutte le navi, chiamata individuale. Il Distress Relay si può solo ricevere: per trasmetterlo si parla a voce.",
      "Classe E: MF/HF. Classe H: portatili VHF-DSC. Classe C: dismessa.",
      "Per l'esame SRC conta la Classe D."
    ]}
  ],
  3: [
    { h: "Il set-up della radio", ol: true, p: [
      "<b>Accensione</b> (Power): accendi la radio prima di tutto.",
      "<b>Volume</b>: regolalo con lo squelch aperto, ben udibile sopra motore e vento.",
      "<b>Squelch</b>: alzalo appena finché il fruscio sparisce. Troppo squelch taglia i segnali deboli.",
      "<b>Potenza</b> (H/L): 1 W (Low) in porto; 25 W (High) in mare aperto o in emergenza.",
      "<b>Canale</b>: cambia canale con ▲▼; il tasto 16 ti riporta sul 16, che resta sempre in ascolto.",
      "<b>Microfono e PTT</b>: a 2–5 cm dalla bocca; premi il PTT e parla scandito, senza urlare.",
      "<b>Posizione DSC</b>: controlla che GPS, latitudine/longitudine e ora UTC siano attivi.",
      "<b>Dual Watch</b> (DW): ascolti insieme il 16 e un altro canale."
    ], box: [
      { tag: "DSC Setup", t: "Codice MMSI", col: "#d7261e",
        intro: "Entra nel menu DSC Setup e inserisci il tuo MMSI di 9 cifre. <b>Attenzione:</b> si inserisce una sola volta; un errore richiede l'assistenza." }
    ]},
    { h: "Alfabeto fonetico e numeri", phon: true, p: [
      "Ogni cifra si dice da sola: 16 = One Six, mai «sixteen».",
      "Juliett si scrive con due t, perché chi parla francese non ometta la t finale."
    ]},
    { h: "La posizione", p: [
      "Coordinate in gradi, primi e decimi di primo: 50°13.24′N = «Five zero degrees, one three decimal two four minutes, North».",
      "La latitudine usa due cifre per i gradi, la longitudine tre: 005°17.42′W = «Zero zero five degrees…».",
      "«Decimal» è il punto o la virgola decimale, non «decimi».",
      "Oppure rilevamento e distanza da un punto noto: sempre «from» il punto, rilevamento vero (true). Es. «180 degrees true from Plymouth Lighthouse, 1 mile»."
    ]},
    { h: "I canali", chan: true, p: [
      "La radio mostra numeri di canale, non frequenze. Stesso canale = stessa frequenza = vi parlate.",
      "Canali marittimi internazionali: 1–28 e 60–88, uguali in tutto il mondo (ITU, Appendice 18).",
      "Simplex: una frequenza, si parla uno alla volta (es. 16, 72). Duplex: due frequenze, tipico nave-costa.",
      "Il canale del VTS, della marina o della Guardia Costiera locale non si indovina: lo leggi nel portolano (Pilot Book)."
    ], box: [
      { tag: "Cambia da Paese a Paese", t: "Esempio: Regno Unito", flag: "gb", col: "#1d4e89",
        p: ["<b>67</b>: small craft safety, canale di lavoro di HM Coastguard.",
            "<b>62 · 63 · 64</b>: trasmissioni MSI di HM Coastguard.",
            "<b>80</b>: marine, duplex: due barche non si parlano su questo canale.",
            "<b>M (37) · M2</b>: canali privati di marine e circoli."] },
      { tag: "Lista ufficiale", t: "ITU Radio Regulations", col: "#0b6e8a",
        intro: "La lista completa dei canali marittimi VHF è nell'Appendice 18 dei Radio Regulations ITU (cerca «Appendix 18 Radio Regulations» sul sito itu.int). Prima di partire controlla i canali nazionali del Paese in cui navighi." }
    ]},
    { h: "Prowords", pw: true, p: [
      "«Over and out» non esiste: o Over, o Out.",
      "«Repeat» in inglese marittimo si dice «Say again». Niente «I copy» o «Roger»."
    ]},
    { h: "Routine call sul canale 16", k: "Routine call", p: [
      "Seleziona il canale 16, in bassa potenza (1 W).",
      "Chiama: nome dell'altra stazione (fino a tre volte), «this is», il tuo nome (fino a tre volte), «Over».",
      "Chi risponde propone il canale di lavoro; chi chiama lo ripete. Poi passate entrambi su quel canale e liberate il 16.",
      "Messaggio il più breve possibile; identificati a ogni trasmissione; chiudi con «Out».",
      "Nessuna risposta? Controlla canale, volume, squelch e potenza; ascolta; ripeti dopo una pausa.",
      "Non sei sicuro che chiamino te? «Station calling, this is … Say again your identity, over.»"
    ], box: [
      { tag: "Barca-barca · canali 06, 08, 72, 77", t: "Dialogo tra due barche", col: "#1d4e89", d: [["SPY", "Hideaway, Hideaway this is Spy, Spy. Over."], ["HIDEAWAY", "Spy, this is Hideaway. Go to channel seven two. Over."], ["SPY", "Hideaway, Spy. Going to channel seven two."], ["", "16 → 72"], ["HIDEAWAY", "Spy, this is Hideaway on seven two. Over."], ["SPY", "Hideaway, Spy, what is your present position? Over."], ["HIDEAWAY", "Spy, Hideaway, we are approximately one mile south east of Brambleby Point. Over."], ["SPY", "Hideaway, Spy, where are you spending the night? Over."], ["HIDEAWAY", "Spy, Hideaway, we are going to anchor at Cutter Cove. Over."], ["SPY", "Hideaway, Spy, may we raft up alongside you? Over."], ["HIDEAWAY", "Spy, Hideaway. With pleasure. See you there. Out."]] },
      { tag: "Marina · canale dal portolano", t: "Richiesta di ormeggio", col: "#0b6e8a", d: [["HIDEAWAY", "Haven Marina, this is Hideaway, over."], ["MARINA", "Hideaway, this is Haven Marina. Go ahead, over."], ["HIDEAWAY", "Haven Marina, this is Hideaway, a 12-metre yacht, four persons. Request a berth tonight, ETA 1500, over."], ["MARINA", "Hideaway, this is Haven Marina. Berth C14 (Charlie one four), port side. Out."]],
        intro: "Chiama la marina a voce, sul suo canale: ogni marina ha il suo, scritto sul portolano e sul sito della marina." },
      { tag: "Radio check", t: "Prova radio", col: "#1b6e36", d: [["HIDEAWAY", "Haven Marina, this is Hideaway. Radio check, over."], ["MARINA", "Hideaway, this is Haven Marina. Received loud and clear."], ["HIDEAWAY", "Out."]],
        intro: "Chiedilo a una marina o a un'altra barca, non alla Guardia Costiera." },
      { tag: "Traffico portuale (VTS) · canali 11, 12, 14", t: "Ingresso in porto", col: "#4f2a7d", d: [["HIDEAWAY", "Bayport Harbour Control, this is Hideaway, over."], ["VTS", "Hideaway, this is Bayport Harbour Control. Go ahead, over."], ["HIDEAWAY", "Hideaway is a 12-metre yacht inbound, request permission to enter, over."], ["VTS", "Hideaway, this is Bayport Harbour Control. Permission granted. Use the Small Boat Channel on port side of the main entrance. Out."]],
        intro: "Il canale del VTS si legge sul portolano, alla voce del porto. Esempio: Bayport Harbour Control, canale 11." },
      { tag: "Traffico navale · canale 13", t: "Bridge to bridge", col: "#b85d00", d: [["HIDEAWAY", "Large ship ahead, this is yacht Hideaway. I intend to pass astern of you, over."], ["SHIP", "Yacht Hideaway, this is the large ship ahead. Received. Pass astern of me, I am keeping my course. Over."], ["HIDEAWAY", "Passing astern of you, Hideaway. Thank you. Out."]],
        intro: "Il canale 13 serve per gli accordi tra navi sulla sicurezza della navigazione." },
      { tag: "La notte che cambiò il mare", t: "Titanic, 1912", col: "#d7261e",
        intro: "La Carpathia, a 58 miglia, aveva l'operatore ancora in cuffia: sentì l'SOS e salvò circa 700 persone. Il Californian, a poche miglia, aveva la radio spenta. <b>La lezione:</b> una radio spenta non salva nessuno; in navigazione tieni sempre l'ascolto sul 16." }
    ]}
  ],
  4: [
    { h: "GMDSS in breve", p: [
      "Global Maritime Distress and Safety System: il sistema mondiale che collega barche, satelliti, Guardia Costiera e soccorso, introdotto dall'IMO alla fine degli anni '80.",
      "Scopo: dare a ogni nave almeno due modi indipendenti per inviare e ricevere una chiamata di soccorso, per esempio radio VHF-DSC ed EPIRB 406."
    ]},
    { h: "DSC: Digital Selective Calling", p: [
      "Chiami una stazione precisa (barca, costiera o gruppo) tramite il suo MMSI.",
      "Lanci l'allarme di Distress con un tasto: il messaggio porta MMSI, posizione GPS e natura del pericolo.",
      "Dopo la chiamata digitale si passa alla voce sul canale indicato.",
      "Tutte le chiamate DSC viaggiano sul canale 70, che la radio ascolta in sottofondo: mai usarlo per la voce.",
      "Percorso tipico: MENU → DSC CALL → tipo di chiamata → ENT (i menu variano da radio a radio)."
    ]},
    { h: "MMSI: Maritime Mobile Service Identity", mmsi: true, p: [
      "9 cifre, il «numero di telefono» della barca, assegnato secondo la bandiera e registrato presso l'ITU.",
      "Le prime tre cifre (MID, Maritime Identification Digits) indicano lo Stato: 247 Italia, 232–235 Regno Unito.",
      "Barca: 247xxxxxx. Gruppo: 0 + MID (0247xxxxx). Stazione costiera: 00 + MID (00247xxxx).",
      "Portatile DSC UK: 2359xxxxx. Portatile DSC Italia: 8247xxxxx, oppure lo stesso numero della radio fissa se registrato sulla licenza.",
      "Su molte radio Classe D l'MMSI si inserisce una sola volta. Per cercare un MMSI: banca dati ITU MARS."
   
    ], box: [
      { tag: "MID", t: "Numeri MMSI", col: "#1d4e89",
        intro: "MID = Maritime Identification Digits: le prime tre cifre di un MMSI. Identificano lo Stato di bandiera (lista ITU dei MID).",
        p: ["<b>Barca</b><br><span class=\"mmd\">M I D X X X X X X</span>", "<b>Gruppo di barche</b><br><span class=\"mmd\">0 M I D X X X X X</span>", "<b>Stazione costiera</b><br><span class=\"mmd\">0 0 M I D X X X X</span>", "<b>Portatile DSC</b><br><span class=\"mmd\">M I D X X X X X X</span><br>(numero proprio o lo stesso della radio fissa, secondo l'autorità nazionale)"] },
      { tag: "Attenzione", t: "Si inserisce una sola volta", col: "#d7261e",
        intro: "Su molte radio di Classe D il proprio MMSI si inserisce una sola volta; per correggerlo o azzerarlo può servire il fornitore." },
      { tag: "Lo sapevi?", t: "Cercare un MMSI nel database MARS", col: "#0b6e8a",
        intro: "L'ITU pubblica la banca dati MARS (Maritime mobile Access and Retrieval System): apri la pagina itu.int/en/ITU-R/terrestrial/mars e cerca la stazione per MMSI, nome o nominativo." }
    ]}
  ],
  5: [
    { h: "La gerarchia delle chiamate", p: [
      "Ogni chiamata si fa in due azioni: prima il segnale digitale (DSC, sul 70, non si parla), poi il messaggio a voce (sul 16 o sul canale di lavoro).",
      "Ogni chiamata DSC ha la sua parola a voce: guardala nella tabella qui sotto."
    ], box: [
      { tag: "DSC → VOICE", t: "Che cosa invii, che cosa dici", col: "#0f2a44", rows: [["DISTRESS", "MAYDAY", "Pericolo grave e imminente", "#d7261e"], ["URGENCY · all ships", "PAN PAN", "Urgenza per una persona o la barca", "#1c7ed6"], ["SAFETY · all ships", "SÉCURITÉ", "Sicurezza della navigazione o meteo", "#c99700"], ["INDIVIDUAL · GROUP", "ROUTINE", "Tutte le altre chiamate", "#2b8a3e"]] },
      { tag: "Priorità", t: "Distress > Urgency > Safety > Routine", col: "#d7261e", steps: ["Distress", "Urgency", "Safety", "Routine"],
        intro: "<b>Sbagli priorità, sbagli procedura.</b>" }
    ]},
    { h: "Chiamata individuale di routine con DSC", p: [
      "MENU → DSC CALL → INDIVIDUAL.",
      "Scegli la barca dalla rubrica o digita il suo MMSI; tipo di comunicazione ROUTINE; proponi il canale di lavoro.",
      "Invia: l'altra radio accetta (acknowledgement) e le due radio passano da sole sul canale scelto.",
      "A voce: «Spy, this is Hideaway on channel 72, over.»",
      "Vantaggi: allerta mirata e allarme sonoro anche senza guardia vocale sul 16; meno traffico sul canale di soccorso."
    ]},
    { h: "Chiamata di gruppo", p: [
      "Una chiamata DSC a più barche insieme con un solo messaggio, tramite un MMSI di gruppo (inizia con 0), uguale in tutte le radio.",
      "Suonano solo le radio del gruppo: le altre barche non sentono nulla.",
      "MENU → DSC CALL → GROUP → MMSI di gruppo → ROUTINE → ENT.",
      "L'MMSI di gruppo si chiede a chi assegna gli MMSI: Ofcom («Group MMSI request») o MIMIT/Ispettorato.",
      "Solo per la routine: per un pericolo usa DISTRESS."
    ]}
  ],
  6: [
    { h: "Cos'è il Distress", p: [
      "Parole chiave: <b>grave and imminent danger</b> (pericolo grave e imminente), <b>requires immediate assistance</b> (serve aiuto immediato).",
      "La sequenza è sempre: 1 allerta DSC (pulsante rosso), 2 MAYDAY a voce sul 16."
    ], lead: { tag: "La definizione", t: "Distress", col: "#d7261e", q: "«A ship, aircraft or other vehicle, or a person, is threatened by grave and imminent danger and requires immediate assistance.»", qs: "Una nave, un aereo o un altro mezzo, o una persona, è minacciata da un pericolo grave e imminente e ha bisogno di aiuto immediato." } },
    { h: "Come inviare l'allerta DSC", p: [
      "Radio accesa → scegli la natura del pericolo → solleva la protezione → tieni premuto DISTRESS circa 5 secondi.",
      "L'allerta porta MMSI, posizione, ora e tipo di Distress."
    ], box: [
      { tag: "DSC MENU", t: "Natura del Distress: le scelte del menu", col: "#d7261e",
        intro: "Nel DSC Menu, prima di premere DISTRESS, scegli la natura del pericolo. Le voci possono cambiare un poco da radio a radio.",
        tb: [["Fire, explosion", "Incendio, esplosione"], ["Flooding", "Allagamento, falla"], ["Collision", "Collisione"], ["Grounding", "Incaglio, tocco di fondo"], ["Capsizing", "Rovesciamento"], ["Sinking", "Affondamento"], ["Adrift", "Alla deriva"], ["Abandoning ship", "Abbandono nave"], ["Piracy", "Pirateria"], ["MOB · Man overboard", "Uomo a mare"]], th: ["DISTRESS · la natura", "In italiano"] },
      { tag: "Se hai dubbi", t: "Undesignated distress", col: "#b85d00",
        intro: "Se hai dubbi o non hai tempo, non perdere secondi a scegliere: tieni premuto DISTRESS circa 5 secondi. Parte come Undesignated distress, e poi spieghi tutto a voce nel Mayday." }
    ]},
    { h: "Il Mayday a voce: MIRPDANIO", mirp: true, p: [
      "Canale 16, alta potenza 25 W, lento e chiaro.",
      "M Mayday ×3 · I Identification: nome ×3, call sign e MMSI · R Repetition: Mayday + nome, call sign e MMSI · P Position · D Distress · A Assistance · N Number of persons · I other Information · O Over.",
      "Lanciare un Mayday falso è reato."
   
    ], box: [
      { tag: "Esempio completo", t: "Un Mayday completo", col: "#d7261e", lt: [["M", "MAYDAY, MAYDAY, MAYDAY"], ["I", "This is HIDEAWAY, HIDEAWAY, HIDEAWAY<br>Call sign MNHT2 (Mike November Hotel Tango Two), MMSI 235899980 (two three five eight nine nine nine eight zero)"], ["R", "MAYDAY HIDEAWAY, MNHT2 (Mike November Hotel Tango Two), 235899980 (two three five eight nine nine nine eight zero)"], ["P", "Our position is 50°24.59′N 003°26.30′W (five zero degrees two four decimal five nine minutes north, zero zero three degrees two six decimal three zero minutes west)"], ["D", "We are sinking"], ["A", "We require immediate assistance"], ["N", "There are three persons on board"], ["I", "We have hit a submerged object"], ["O", "Over"]],
        intro: "<b>Imparalo a memoria, ad alta voce.</b> In emergenza non si improvvisa: si recita." },
      { tag: "Lo sapevi?", t: "SOS non significa «Save Our Ship»", col: "#0b6e8a",
        intro: "Non abbrevia nessuna frase: fu scelto nel 1906 perché in Morse è semplicissimo (··· ––– ···). In voce si dice Mayday." }
    ]},
    { h: "Cosa succede dopo", p: [
      "L'allerta DSC si ripete da sola finché non viene confermata.",
      "La Guardia Costiera conferma via DSC (acknowledgement) e poi a voce: «RECEIVED MAYDAY».",
      "Prende il controllo, fa domande, manda mezzi e probabilmente ordina SEELONCE MAYDAY.",
      "Tu rispondi, resti sul 16 e prepari zattera ed EPIRB."
    ]},
    { h: "Silenzio radio", p: [
      "Sul canale del soccorso il silenzio è automatico per chi non è coinvolto.",
      "SEELONCE MAYDAY: silenzio imposto dalla stazione che controlla il soccorso.",
      "SEELONCE FEENEE: fine del silenzio, traffico normale libero."
    ]},
    { h: "Falso allarme", p: [
      "1 Spegni subito la radio: impedisci la ritrasmissione automatica.",
      "2 Riaccendi, canale 16, alta potenza.",
      "3 «All stations ×3, this is [nome ×3], call sign, MMSI. Cancel my distress alert. I say again, cancel my distress alert. Sent in error at [ora]. Out.»"
    ]},
    { h: "Mayday relay", p: [
      "Senti un Mayday: ascolta, trascrivi e avvisa il comandante.",
      "Se la Guardia Costiera conferma: ascolta e resta a disposizione.",
      "Se non conferma: aspetta circa 5 minuti, poi MAYDAY RELAY a voce.",
      "Con la Classe D il relay si fa solo a voce: la funzione DSC Relay non c'è.",
      "Vale anche per un avvistamento visivo, per esempio un razzo, con posizione approssimativa.",
      "Riporti solo i dati che hai sentito: non inventare."
   
    ], box: [
      { tag: "DSC MENU · Class D", t: "Il relay si fa solo a voce", col: "#1b6e36",
        fig: ["relay-menu", "Classe D: la funzione DISTRESS RELAY non c'è. MAYDAY RELAY solo a voce, canale 16, alta potenza", "Class D: no DISTRESS RELAY function. MAYDAY RELAY by voice only, channel 16, high power"],
        p: ["<b>Mayday Relay</b>: un «ponte radio», quando ricevi un Distress che non è arrivato alla Guardia Costiera. Aspetta circa 5 minuti.",
            "<b>Avvistamento di un razzo</b>: probabilmente non c'è un messaggio da ritrasmettere: lancia un Mayday Relay con la tua posizione e il rilevamento del razzo, senza aspettare 5 minuti."] },
      { tag: "Esempio completo", t: "Mayday relay", col: "#d7261e", lt: [["", "MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY"], ["", "ALL STATIONS, ALL STATIONS, ALL STATIONS"], ["", "This is SPY, SPY, SPY, call sign 2NJY (Two November Juliett Yankee), MMSI 235899987 (two three five eight nine nine nine eight seven)"], ["", "MAYDAY motor yacht JAZZ, call sign 2VCX3 (Two Victor Charlie X-ray Three), MMSI 234000679 (two three four zero zero zero six seven nine)"], ["", "Position 50°12.42′N 002°15.73′W (five zero degrees one two decimal four two minutes north, zero zero two degrees one five decimal seven three minutes west)"], ["", "Sinking, require immediate assistance"], ["", "Three persons on board, liferaft launched"], ["", "Over"]] }
    ]}
  ],
  7: [
    { h: "DSC «All Ships»: stessa procedura per entrambe", lead: {"tag": "La definizione", "t": "Urgency: PAN PAN", "col": "#1c7ed6", "q": "Pan Pan is the urgency radio signal that indicates a serious situation concerning the safety of the vessel or of those on board, but without grave and imminent danger requiring immediate assistance as a Mayday does.", "qs": "Pan Pan è il segnale radio di urgenza che indica una situazione seria legata alla sicurezza del mezzo o di chi è a bordo, ma senza un pericolo grave e imminente che richieda un soccorso immediato come il Mayday."}, p: [
      "Radio accesa, alta potenza → MENU → DSC CALL → ALL SHIPS → URGENCY o SAFETY → ENT.",
      "Poi canale 16 e il messaggio a voce: PAN PAN ×3 oppure SÉCURITÉ ×3."
    ]},
    { h: "Urgenza: PAN PAN", lead: { tag: "La definizione", t: "Urgency: PAN PAN", col: "#1c7ed6", q: "Pan Pan is the urgency radio signal that indicates a serious situation concerning the safety of the vessel or of those on board, but without grave and imminent danger requiring immediate assistance as a Mayday does.", qs: "Pan Pan è il segnale radio di urgenza che indica una situazione seria legata alla sicurezza del mezzo o di chi è a bordo, ma senza un pericolo grave e imminente che richieda un soccorso immediato come il Mayday." }, p: [
      "Situazione seria per la sicurezza del mezzo o di chi è a bordo, ma senza pericolo grave e imminente.",
      "PAN PAN ×3 · All ships ×3 · This is ×3 · call sign e MMSI · Position · natura e aiuto richiesto · persone a bordo · Over.",
      "Resta sul canale indicato; spostati solo se la stazione costiera lo chiede.",
      "Consiglio medico: PAN PAN indirizzato alla stazione costiera specifica, non a tutti; ti sposterà su un canale di lavoro (es. 67)."
   
    ], box: [
      { tag: "Esempio · motore in avaria", t: "Messaggio PAN PAN", col: "#1c7ed6", lt: [["", "PAN PAN, PAN PAN, PAN PAN"], ["", "All ships, all ships, all ships"], ["", "This is HIDEAWAY, HIDEAWAY, HIDEAWAY"], ["", "Call sign MYFT7 (Mike Yankee Foxtrot Tango Seven), MMSI 235059834 (two three five zero five nine eight three four)"], ["", "Position 50°24.59′N 003°26.30′W (five zero degrees two four decimal five nine minutes north, zero zero three degrees two six decimal three zero minutes west)"], ["", "We have an engine problem and we require a tow"], ["", "Four persons on board"], ["", "We are a 12-metre sailing yacht"], ["", "Over"]],
        intro: "Dopo l'Announcement DSC di Urgency (ALL SHIPS) segue il messaggio a voce sul 16, indirizzato a All ships." },
      { tag: "Medical advice", t: "Richiesta di consiglio medico", col: "#0b6e8a", lt: [["", "PAN PAN, PAN PAN, PAN PAN"], ["", "Bayport Coastguard, Bayport Coastguard, Bayport Coastguard"], ["", "This is LUCY FIVE, LUCY FIVE, LUCY FIVE"], ["", "Call sign MGL24 (Mike Golf Lima Two Four), MMSI 235012345 (two three five zero one two three four five)"], ["", "Position one mile south of Bayport"], ["", "I require medical advice"], ["", "One person on board with a broken leg"], ["", "Over"]],
        intro: "PAN PAN indirizzato alla stazione costiera specifica, non a tutte le stazioni: ti sposterà su un canale di lavoro." }
    ]},
    { h: "Sicurezza: SÉCURITÉ", lead: { tag: "La definizione", t: "Safety: SÉCURITÉ", col: "#9a7400", q: "Sécurité is the international safety radio signal: it announces that an important message about the safety of navigation or important weather warnings is about to be transmitted.", qs: "Sécurité è il segnale radio internazionale di sicurezza: annuncia che sta per essere trasmesso un messaggio importante sulla sicurezza della navigazione o importanti avvisi meteo." }, p: [
      "Annuncia un messaggio importante sulla sicurezza della navigazione o un avviso meteo.",
      "SÉCURITÉ ×3 · All stations ×3 · This is ×3 · (call sign, MMSI) · Position · il pericolo o l'avviso · Out.",
      "Finisce con OUT, non OVER: non aspetti risposta.",
      "La stazione costiera ha MMSI che inizia con 00 (es. 002320011)."
   
    ], box: [
      { tag: "Esempio · dalla Guardia Costiera", t: "SÉCURITÉ · avviso di burrasca", col: "#9a7400", lt: [["", "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ"], ["", "All stations, all stations, all stations"], ["", "This is BAYPORT COASTGUARD, BAYPORT COASTGUARD, BAYPORT COASTGUARD"], ["", "Gale warning"], ["", "Southwesterly gale force eight expected in sea areas Bayport and Westhaven within the next six hours"], ["", "Out"]],
        intro: "Prima arriva l'Announcement DSC dalla stazione costiera: il suo MMSI inizia con 00 (00 + MID + cifre della stazione)." },
      { tag: "Esempio · da una barca", t: "SÉCURITÉ · avvistamento", col: "#b85d00", lt: [["", "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ"], ["", "All stations, all stations, all stations"], ["", "This is MY SEAGULL, MY SEAGULL, MY SEAGULL"], ["", "Call sign HBY37, MMSI 269123012"], ["", "In position 50°12.3′N 003°45.9′W"], ["", "Time 1245 UT"], ["", "Drifting green container marked TR567"], ["", "Ships in the vicinity, keep a sharp lookout"], ["", "Out"]],
        intro: "Un contenitore alla deriva è un pericolo per la navigazione: va segnalato con un messaggio SÉCURITÉ." },
      { tag: "Attenzione", t: "OUT, non OVER", col: "#d7261e",
        intro: "Il SÉCURITÉ termina con OUT e non con OVER: non aspetti nessuna risposta." }
    ]},
    { h: "I quattro tipi di chiamata", p: [
      "DISTRESS: pericolo grave e imminente, serve assistenza immediata.",
      "URGENCY: messaggio urgente sulla sicurezza di una nave o di una persona, senza assistenza immediata.",
      "SAFETY: avvisi di burrasca e alla navigazione, informazioni di sicurezza.",
      "ROUTINE: da nave a nave su un canale di lavoro.",
      "All'esame prima classifica la situazione, poi scegli la parola."
    ]}
  ],
  8: [
    { h: "Le 4 aree GMDSS", p: [
      "A1: copertura VHF-DSC di almeno una stazione costiera, circa 20 miglia.",
      "A2: oltre A1, copertura MF-DSC, circa 100–150 miglia.",
      "A3: oltre A1/A2, copertura satellitare Inmarsat tra 70°N e 70°S.",
      "A4: le aree polari, oltre 70°N e 70°S (MF/HF-DSC, Iridium).",
      "Il diporto costiero è quasi sempre in A1."
    ], box: [{"tag": "GMDSS", "t": "Che cos'è il GMDSS?", "col": "#1d4e89", "p": ["Global Maritime Distress and Safety System: il sistema internazionale di sicurezza e soccorso in mare.", "Usa diverse tecnologie radio e satellitari automatiche.", "In emergenza invia l'allarme e le coordinate geografiche ai centri di soccorso."]}, {"tag": "Le aree", "t": "Copertura, portata e apparati", "col": "#0b6e8a", "tbl": {"h": ["Area", "Copertura", "Portata", "Apparati tipici"], "r": [["A1", "Copertura VHF-DSC di almeno una stazione costiera", "circa 20 miglia", "VHF-DSC"], ["A2", "Oltre A1, copertura MF-DSC costiera", "circa 100–150 miglia", "MF-DSC"], ["A3", "Oltre A1/A2, copertura satellitare", "oltre A2, tra 70°N e 70°S", "Satellite Inmarsat"], ["A4", "Fuori da A1, A2 e A3: le zone polari", "oltre 70°N e 70°S", "MF/HF-DSC, Iridium"]]}, "intro": "Per la navigazione costiera sei quasi sempre in A1: VHF-DSC, EPIRB e buon senso."}, {"tag": "Nota", "t": "Le aree in pratica", "col": "#1d4e89", "p": ["Le aree le definisce l'IMO. Ogni Paese dichiara quali sue acque costiere sono A1 (VHF-DSC) e A2 (MF-DSC).", "Fuori da A1 la portata della tua radio è molto più corta dell'area: controlla sempre che cosa coprono davvero le stazioni costiere.", "Gli apparati obbligatori dipendono dalla bandiera, dal tipo di unità e dall'area in cui navighi: controlla le regole della tua autorità nazionale."]}, {"tag": "Lo sapevi?", "t": "Aree A2 anche nel Mediterraneo", "col": "#9a7400", "intro": "Anche in un mare pieno di stazioni costiere, alcuni tratti tra isole lontane o lungo certe rotte sono fuori dalla copertura VHF continua. Lì le autorità possono dichiarare un'area A2 (MF-DSC). Controlla che cosa ha dichiarato la tua autorità per le acque in cui navighi."}]},
    { h: "Dotazioni del diporto", p: [
      "Italia: entro 6 miglia nessuna dotazione radio obbligatoria; entro 12 e 50 miglia VHF con DSC; oltre 50 miglia VHF con DSC ed EPIRB 406 MHz.",
      "Regno Unito: la pleasure vessel non ha un obbligo generale; VHF ed EPIRB/PLB sono raccomandati. Dai 13,7 m il VHF è obbligatorio.",
      "Navi oltre 300 GT o con 13 o più passeggeri: dotazione GMDSS completa (SOLAS)."
    ], box: [{"tag": "Navi commerciali", "t": "Chi deve avere che cosa", "col": "#1d4e89", "tbl": {"h": ["Tipo di nave", "Regola sugli apparati"], "r": [["Navi da 300 GT in su e navi passeggeri (13 o più passeggeri)", "Obbligo internazionale SOLAS: equipaggiamento GMDSS completo per l'area, come nella lista qui sotto"], ["Piccole unità commerciali / charter", "Apparati radio (VHF, VHF-DSC, EPIRB) secondo le regole dello Stato di bandiera, la categoria dell'unità e l'area di navigazione"]]}}, {"tag": "Sopra 300 GT o 13+ passeggeri", "t": "L'equipaggiamento GMDSS", "col": "#0f2a44", "fig": ["gmdss-ship", "I 7 apparati GMDSS a bordo di una nave: i numeri corrispondono alla lista", "I 7 apparati GMDSS a bordo di una nave: i numeri corrispondono alla lista"], "o": ["<b>Radio VHF DSC (Classe A)</b>: il cuore delle comunicazioni di plancia", "<b>EPIRB 406 MHz</b>: radiofaro satellitare di emergenza", "<b>Radar</b>: vede le altre navi e la costa", "<b>SART</b>: risponde al radar dei soccorritori", "<b>NAVTEX</b>: riceve gli avvisi di sicurezza scritti", "<b>VHF portatile stagno</b>: resta con te nella zattera", "<b>AIS</b>: trasmette nome, rotta e posizione"]}]},
    { h: "EPIRB", p: [
      "Emergency Position Indicating Radio Beacon: 406 MHz verso i satelliti Cospas-Sarsat.",
      "Parti: antenna, luce strobo, GPS, attivazione manuale, pulsante di test, batteria (almeno 48 ore), sea switch, cima.",
      "Categoria 1 (float-free): a poppa nella staffa, si libera e si attiva da sola a 2–4 m di profondità.",
      "Categoria 2 (manuale): a portata di mano, vicino al tavolo da carteggio, a un'uscita o nella zattera.",
      "Test almeno una volta a stagione; batteria circa 5 anni.",
      "Falso allarme: spegnilo subito, chiama la Guardia Costiera e spiega l'errore."
    ], box: [{"tag": "Com'è fatto", "t": "Le parti di un EPIRB", "col": "#e8590c", "tb": [["Antenna", "Trasmette il segnale 406 MHz ai satelliti"], ["Luce stroboscopica", "Lampeggia per farsi vedere di notte"], ["GPS", "Permette ai soccorsi di partire subito"], ["Attivazione manuale", "Sollevi la protezione e premi il pulsante"], ["Pulsante di test", "Controlla che sia pronto"], ["Batteria interna", "Almeno 48 ore di trasmissione"], ["Sensore d'acqua", "Si attiva da solo in acqua"], ["Cima", "Legala alla zattera o alla barca"]], "th": ["Parte", "A che cosa serve"]}, {"tag": "Le due categorie", "t": "Categoria 1 e Categoria 2", "col": "#1d4e89", "fig": ["epirb-cat", "Categoria 1 (float-free): si sgancia e si attiva da sola a 2–4 m", "Categoria 1 (float-free): si sgancia e si attiva da sola a 2–4 m"], "p": ["<b>Categoria 1 (float-free)</b>: sta a poppa nella sua staffa; si sgancia e si attiva da sola a 2–4 m di profondità.", "<b>Categoria 2 (manuale)</b>: solo attivazione manuale; tienila in vista e a portata di mano, vicino al tavolo da carteggio, a un'uscita di emergenza o nella zattera."], "fig2": ["epirb-man", "Categoria 2: la tieni a portata di mano, la attivi tu e la leghi alla zattera", "Categoria 2: la tieni a portata di mano, la attivi tu e la leghi alla zattera"]}, {"tag": "Attivare, mantenere, falso allarme", "t": "Come si usa", "col": "#d7261e", "fig": ["epirb-amf", "Attivare, mantenere, falso allarme", "Attivare, mantenere, falso allarme"], "p": ["<b>Test</b>: almeno una volta a stagione, secondo il costruttore.", "<b>Batteria</b>: dura circa 5 anni.", "<b>Durata del segnale</b>: almeno 48 ore.", "<b>Falso allarme</b>: spegnila subito e avvisa la Guardia Costiera, spiegando l'errore."]}, {"tag": "Falso allarme EPIRB · chiamata sul canale 16", "t": "Esempio", "col": "#0f2a44", "d": [["HIDEAWAY", "Bayport Coastguard, this is Hideaway, call sign MNHT2, MMSI 235899980, over."], ["BAYPORT COASTGUARD", "Hideaway, go ahead, over."], ["HIDEAWAY", "My EPIRB was activated by mistake at 1020 UT. No emergency. EPIRB switched off, over."], ["BAYPORT COASTGUARD", "Understood: false alarm, no assistance required. Out."]]}]},
    { h: "Registrare l'EPIRB", p: [
      "L'Hex ID (15 caratteri, cifre e lettere A–F) è sull'etichetta e viene trasmesso con la posizione.",
      "Va registrato prima di partire: Italia presso ITMCC di Bari, Regno Unito presso UK Beacon Registry.",
      "L'MMSI dell'EPIRB è quello della barca: non puoi spostarlo su un'altra barca.",
      "Senza registrazione l'allerta arriva, ma l'identificazione è lenta."
    ], box: [{"tag": "MMSI: legato alla barca", "t": "Non puoi spostare l'EPIRB su un'altra barca!", "col": "#d7261e", "p": ["L'MMSI è assegnato alla barca insieme alla licenza di stazione, non alla persona.", "L'MMSI dell'EPIRB è lo stesso della stazione radio ed è scritto sulla licenza."]}, {"tag": "Dove si registra", "t": "I registri", "col": "#1d4e89", "tbl": {"h": ["", "Regno Unito", "Stati Uniti", "Altrove"], "r": [["Dove", "UK Beacon Registry (HM Coastguard / MCA)", "Registro NOAA (online)", "Il registro nazionale dei radiofari: chiedi all'autorità che rilascia la licenza radio"], ["Che cosa serve", "Hex ID, barca, MMSI e contatti", "Hex ID, barca, MMSI e contatti", "Hex ID, barca, MMSI e contatti"], ["Se cambia qualcosa", "Aggiorna i dati. Non spostare l'EPIRB su un'altra barca", "Aggiorna i dati se vendi la barca o cambi telefono", "Aggiorna i dati se vendi la barca o cambi telefono"]]}}]},
    { h: "PLB", p: [
      "Personal Locator Beacon: lo porti addosso, funziona come un EPIRB ma è più piccolo.",
      "406 MHz (Cospas-Sarsat) e 121,5 MHz; batteria almeno 24 ore.",
      "Registrato sulla persona, non sulla barca. Nel Regno Unito va indicato sulla Ship Portable Radio Licence."
    ], box: [{"tag": "Com'è fatto", "t": "Le parti di un PLB", "col": "#e8590c", "tb": [["Antenna", "Si estrae prima dell'uso; su alcuni modelli è integrata"], ["Luce stroboscopica", "Lampeggia per farsi vedere di notte"], ["GPS", "Invia la posizione ai soccorsi"], ["Attivazione manuale", "Sollevi la protezione e premi il pulsante"], ["Pulsante di test", "Controlla che sia pronto"], ["Batteria interna", "Almeno 24 ore di trasmissione"]], "th": ["Parte", "A che cosa serve"]}, {"tag": "Attivare, mantenere, falso allarme", "t": "Come si usa", "col": "#d7261e", "fig": ["plb-amf", "PLB: attivare, mantenere, falso allarme", "PLB: attivare, mantenere, falso allarme"], "p": ["<b>Test</b>: con il pulsante di test, secondo il costruttore.", "<b>Batteria</b>: circa 5 anni; controlla la scadenza.", "<b>Durata del segnale</b>: almeno 24 ore.", "<b>Falso allarme</b>: spegnilo subito e avvisa la Guardia Costiera, spiegando l'errore."]}, {"tag": "Registrazione", "t": "Il PLB è registrato sulla persona", "col": "#1d4e89", "intro": "L'Hex ID (15 caratteri, sull'etichetta) è legato al proprietario, non alla barca.", "tbl": {"h": ["", "Regno Unito", "Stati Uniti", "Altrove"], "r": [["Dove", "UK Beacon Registry (HM Coastguard / MCA)", "Registro NOAA (online)", "Il registro nazionale dei radiofari"], ["Che cosa serve", "Hex ID, dati del proprietario e MMSI della Ship Portable Radio Licence", "Hex ID, dati del proprietario e contatti di emergenza", "Hex ID, dati del proprietario e contatti di emergenza"], ["Identità del PLB", "Il PLB è scritto sulla Ship Portable Radio Licence", "Identificato dall'Hex ID nel registro", "Spesso codice Paese + numero di serie (Hex ID); alcuni Paesi usano anche un MMSI"], ["Se cambia qualcosa", "Aggiorna i dati; avvisa il registro se lo cedi", "Aggiorna i dati; avvisa il registro se lo cedi", "Aggiorna i dati; avvisa il registro se lo cedi"]]}}, {"tag": "Lo sapevi?", "t": "L'EPIRB salva la vita", "col": "#9a7400", "intro": "Nel 2023 la barca a vela francese Le Chercheur navigava da Saint Maarten verso le Azzorre, con due adulti e due bambini di 5 e 8 anni. A più di 1.000 miglia dalle Bermuda ha cominciato a imbarcare acqua. Con l'EPIRB la Guardia Costiera ha avuto subito la posizione e ha chiamato le navi vicine: il mercantile Overseas Santorini ha preso a bordo tutti e quattro."}]},
    { h: "SART", p: [
      "Radar SART: risponde quando lo investe un fascio radar (9 GHz).",
      "Sullo schermo: 12 puntini in linea, poi archi, poi cerchi concentrici man mano che il soccorso si avvicina.",
      "Portalo nella zattera, accendilo, tienilo almeno 1 m sopra il mare e lontano dal riflettore radar.",
      "Si vede a circa 5 nm da una nave e 30 nm da un elicottero. Autonomia: 96 ore in standby, poi 8 ore in trasmissione.",
      "AIS-SART: trasmette identità e posizione via AIS (161,975 e 162,025 MHz); identità che inizia con 970.",
      "Entrambi soddisfano il requisito SART; nessuno dei due sostituisce l'EPIRB.",
      "MOB AIS/DSC (identità 972): nel giubbotto, si attiva in acqua. Utile, ma non è un apparato GMDSS."
    ], box: [{"tag": "Radar SART", "t": "Sullo schermo radar", "col": "#1d4e89", "fig": ["sart-radar", "Sul radar: 12 puntini, poi archi, poi cerchi", "Sul radar: 12 puntini, poi archi, poi cerchi"], "p": ["Risponde con un suo segnale quando lo colpisce un fascio radar.", "Sullo schermo: fino a 12 puntini in linea.", "I soccorsi si avvicinano: i puntini diventano archi.", "Molto vicino al naufrago: cerchi concentrici."]}, {"tag": "Come si usa", "t": "SART", "col": "#e8590c", "o": ["Portalo nella zattera o nel mezzo di salvataggio", "Accendilo", "Tienilo o fissalo il più in alto possibile, almeno 1 m sopra il mare", "Tienilo lontano dal riflettore radar", "Controlla la spia: si accende quando un radar lo attiva"], "intro": "<b>Portata</b>: circa 5 nm da una nave e 30 nm da un elicottero; più è basso (per esempio dentro la zattera), più la distanza si accorcia. <b>Autonomia</b>: 96 ore in attesa, poi 8 ore in trasmissione; controlla la scadenza della batteria."}, {"tag": "Parte del GMDSS", "t": "AIS-SART", "col": "#1b6e36", "fig": ["ais-sart", "AIS-SART: nella zattera, si attiva e trasmette, la nave lo vede sul plotter", "AIS-SART: nella zattera, si attiva e trasmette, la nave lo vede sul plotter"], "tbl": {"h": ["", "Radar SART", "AIS-SART"], "r": [["Funziona con", "Radar di nave o aereo (3 cm)", "Ricevitore AIS o plotter"], ["Segnale", "Risposta in banda radar a 9 GHz", "Messaggi AIS su 161,975 e 162,025 MHz"], ["Appare come", "Puntini, poi archi, poi cerchi", "Simbolo bersaglio sulla carta"], ["Posizione", "Direzione e distanza dal radar", "Posizione GPS nel messaggio"], ["Identità", "Nessuna", "Numero che inizia con 970"]]}, "intro": "<b>Da ricordare</b>: entrambi soddisfano il requisito SART. Nessuno dei due sostituisce l'EPIRB."}, {"tag": "Non è GMDSS, ma è utilissimo", "t": "MOB AIS/DSC", "col": "#9a7400", "fig": ["mob", "MOB AIS/DSC nel giubbotto: si attiva in acqua, tu ricevi l'allarme", "MOB AIS/DSC nel giubbotto: si attiva in acqua, tu ricevi l'allarme"], "tbl": {"h": ["", "AIS-SART", "MOB AIS/DSC"], "r": [["Parte del GMDSS", "Sì, come il SART radar", "No"], ["Per chi", "Zattera e mezzi di salvataggio", "Una persona caduta in mare"], ["Dove si porta", "Nella zattera, in alto", "Nel giubbotto"], ["Si attiva", "A mano", "A contatto con l'acqua o a mano"], ["Segnale", "AIS su VHF (161,975 e 162,025 MHz)", "Onde VHF: AIS, e DSC sulle radio compatibili"], ["Identità", "Numero che inizia con 970", "Numero che inizia con 972"], ["Chi lo vede", "Navi e soccorsi con AIS", "Le barche vicine, sul plotter e sulla radio"]]}, "intro": "<b>Da ricordare</b>: SART radar e AIS-SART sono apparati GMDSS. Il MOB AIS/DSC no: è un aiuto in più, ma non sostituisce SART ed EPIRB."}]},
    { h: "NAVTEX", p: [
      "Ricevitore automatico di MSI: avvisi ai naviganti, meteo e burrasche, informazioni SAR.",
      "518 kHz servizio internazionale in inglese; 490 kHz servizio locale.",
      "Portata tipica 250–400 nm; più al largo l'MSI arriva via satellite (SafetyNET).",
      "Formato: ZCZC B1B2B3B4 (stazione, tipo, numero), fine con NNNN.",
      "Tipi: A e L avvisi alla navigazione; B meteo e burrasca; D soccorso e pirateria; E previsioni."
    ], box: [{"tag": "Tipi di messaggio", "t": "ZCZC B1B2B3B4", "col": "#1d4e89", "intro": "Stazione, tipo di messaggio, numero. Il messaggio finisce con NNNN. Programma le stazioni e i tipi di messaggio che vuoi ricevere e lascia il ricevitore acceso.", "tbl": {"h": ["Tipo", "Messaggio", "Esempio"], "r": [["A · L", "Avvisi alla navigazione", "BUOY OFF STATION"], ["B", "Avvisi meteo e di burrasca", "GALE WARNING"], ["D", "Soccorso e pirateria", "VESSEL IN DISTRESS, KEEP WATCH"], ["E", "Previsioni meteo", "FORECAST NEXT 24 HOURS"]]}}, {"tag": "Passo per passo", "t": "Un avviso di burrasca", "col": "#d7261e", "fig": ["navtex-print", "Messaggio NAVTEX reale: avviso di burrasca (tipo B) della Guardia Costiera olandese", "Messaggio NAVTEX reale: avviso di burrasca (tipo B) della Guardia Costiera olandese"], "intro": "Il testo dice: burrasca forza 8 nelle aree Dover e Thames (sud), nessun avviso per le altre zone. Se sei in quella zona, torna in porto o cerca riparo."}, {"tag": "Portata", "t": "Fin dove arriva il NAVTEX", "col": "#0b6e8a", "fig": ["navtex-range", "NAVTEX: circa 250–400 nm; più al largo via satellite (SafetyNET)", "NAVTEX: circa 250–400 nm; più al largo via satellite (SafetyNET)"]}]},
    { h: "AIS", p: [
      "Automatic Identification System: mostra il traffico sul plotter e ti rende visibile. Non è un sistema di allerta GMDSS.",
      "Classe A: navi commerciali, potenza maggiore. Classe B: diporto. Solo ricezione: vedi gli altri ma loro non vedono te.",
      "Siti come MarineTraffic non sono in tempo reale e non sostituiscono la radio di bordo."
    ], box: [{"tag": "Come funziona", "t": "AIS", "col": "#1d4e89", "p": ["<b>Transponder AIS (Classe A o B)</b>: riceve i dati degli altri e trasmette i tuoi. Vedi e sei visto.", "<b>Ricevitore AIS (solo ricezione)</b>: vede il traffico sul plotter ma non trasmette. Gli altri non vedono te.", "Lo usano anche i servizi di traffico (VTS) e le autorità portuali."], "tbl": {"h": ["Tipo", "Riceve", "Trasmette", "Nota"], "r": [["Classe A", "Sì", "Sì, spesso", "Navi commerciali: più potenza"], ["Classe B", "Sì", "Sì, meno spesso", "Diporto e piccole unità: meno potenza"], ["Solo ricezione", "Sì", "No", "Vedi gli altri, ma loro non vedono te"], ["AIS-SART", "No", "Solo in emergenza", "Zattere: identità e posizione"]]}}, {"tag": "Sul web e sul telefono", "t": "Siti e app come MarineTraffic", "col": "#0b6e8a", "fig": ["ais-web", "Disegno illustrativo: mappa di tracciamento AIS, come quelle di siti e app tipo MarineTraffic", "Disegno illustrativo: mappa di tracciamento AIS, come quelle di siti e app tipo MarineTraffic"], "p": ["Mostrano le navi su una mappa con i segnali AIS raccolti da stazioni a terra e satelliti.", "Utili per vedere dove si trova una nave, la sua rotta e la destinazione, o per seguire un amico.", "Non sono in tempo reale: possono avere ritardi, e al largo la copertura è scarsa.", "Non sostituiscono l'AIS e la radio di bordo: in mare conta il tuo plotter e il GMDSS, non internet."]}]},
    { h: "Soccorso organizzato", p: [
      "SAR = Search and Rescue. Coordina il centro di soccorso (RCC/MRCC), non la barca più vicina.",
      "Tu premi DISTRESS, lanci il Mayday sul 16, resti in ascolto e aggiorni la posizione.",
      "Le navi vicine ascoltano, aiutano se richiesto; dopo circa 5 minuti senza conferma lanciano il Mayday relay.",
      "MSI: avvisi meteo e alla navigazione trasmessi da NAVTEX e stazioni costiere."
    ], box: [{"tag": "Vicino a terra o in oceano", "t": "Chi arriva a salvarti", "col": "#1b6e36", "fig": ["nearocean", "Vicino a terra i soccorsi partono da terra; in oceano l'allarme satellitare raggiunge la nave più vicina", "Vicino a terra i soccorsi partono da terra; in oceano l'allarme satellitare raggiunge la nave più vicina"], "p": ["<b>Vicino a terra</b>: distanza accettabile per i soccorsi, che arrivano da terra con elicottero e mezzi di salvataggio.", "<b>In mare aperto</b>: lontano da tutto, il GMDSS ti salva: l'allarme via satellite raggiunge la nave più vicina a te."]}]}
  ]
};

/* ---------- Tabelle ---------- */
const phonetic = [
  ["A","Alfa"],["B","Bravo"],["C","Charlie"],["D","Delta"],["E","Echo"],["F","Foxtrot"],["G","Golf"],
  ["H","Hotel"],["I","India"],["J","Juliett"],["K","Kilo"],["L","Lima"],["M","Mike"],["N","November"],
  ["O","Oscar"],["P","Papa"],["Q","Quebec"],["R","Romeo"],["S","Sierra"],["T","Tango"],["U","Uniform"],
  ["V","Victor"],["W","Whiskey"],["X","X-ray"],["Y","Yankee"],["Z","Zulu"]
];
const digits = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine"];

const channels = [
  ["16", "Soccorso, urgenza, sicurezza e chiamata. 156,800 MHz"],
  ["70", "Solo DSC: mai a voce"],
  ["06 · 08 · 72 · 77", "Barca-barca (ship to ship), simplex, bassa potenza"],
  ["13", "Sicurezza della navigazione nave-nave (bridge to bridge)"],
  ["11 · 12 · 14", "Operazioni portuali e VTS: controlla il portolano"],
  ["15 · 17", "Comunicazioni di bordo, 1 W"],
  ["Marine", "Canale diverso per ogni marina: controlla il portolano"],
  ["Guardia Costiera", "Chiamata sul 16, poi il canale di lavoro locale (nel Regno Unito 67)"]
];

const prowords = [
  ["This is", "Sono io: mi identifico"],
  ["Over", "Ho finito, aspetto risposta"],
  ["Out", "Ho finito, non aspetto risposta"],
  ["Received", "Ricevuto e capito"],
  ["Say again", "Ripeti, non ho capito"],
  ["Stand by", "Aspetta, ti richiamo"],
  ["Go ahead", "Trasmetti pure"],
  ["I spell", "Uso l'alfabeto fonetico, lettera per lettera"],
  ["Correction", "Correzione, poi ripeto il dato giusto"],
  ["Radio check", "Controllo radio"],
  ["Station calling", "Stazione che chiama (identità non capita)"],
  ["Word after / Word before", "Ripeti la parola dopo / prima di…"],
  ["All after / All before", "Ripeti la parte dopo / prima di…"],
  ["In figures / In letters", "Il numero va scritto in cifre / in lettere"],
  ["Seelonce Mayday", "Silenzio imposto da chi controlla il soccorso"],
  ["Seelonce Feenee", "Fine del silenzio, traffico normale libero"]
];

const glossary = [
  ["Go ahead","Trasmetti pure"],["Stand by","Aspetta, ti richiamo"],["Say again","Ripeti"],
  ["I spell","Compito le lettere"],["Received","Ricevuto"],["Request a berth","Richiedo un ormeggio"],
  ["Alongside","Accostato, lungo la banchina"],["Inbound / outbound","In entrata / in uscita"],
  ["Keep clear of","Stai lontano da"],["Draft","Pescaggio"],["ETA","Orario di arrivo previsto"],
  ["Persons on board","Persone a bordo"],["Liferaft","Zattera di salvataggio"],["Lifejacket","Giubbotto di salvataggio"],
  ["Sinking","Sta affondando"],["On fire","In fiamme"],["Man overboard","Uomo in mare"],["Drifting","Alla deriva"],
  ["Engine failure","Avaria al motore"],["Tow","Rimorchio"],["Medical advice","Consiglio medico"],
  ["Bearing","Rilevamento"],["Ships in the vicinity","Navi nelle vicinanze"],
  ["Keep a sharp lookout","Mantenete una vigilanza attenta"],["Unlit","Spento, non illuminato"],
  ["Gale warning","Avviso di burrasca"],["Local time","Ora locale"],["UT","Tempo universale, come il GMT"],
  ["Starboard","Dritta, lato destro"],["Port","Sinistra, lato sinistro"]
];

const mids = { "232":"Regno Unito","233":"Regno Unito","234":"Regno Unito","235":"Regno Unito","247":"Italia",
  "269":"Svizzera","366":"Stati Uniti","238":"Croazia","226":"Francia","227":"Francia","228":"Francia",
  "224":"Spagna","225":"Spagna","211":"Germania","218":"Germania","244":"Paesi Bassi","245":"Paesi Bassi","246":"Paesi Bassi",
  "237":"Grecia","239":"Grecia","240":"Grecia","241":"Grecia","215":"Malta","229":"Malta","248":"Malta","249":"Malta","256":"Malta" };

/* ---------- Quiz ---------- */
const L = "libro", N = "nuova";
const quiz = [
  // --- Le 40 domande del libro (capitolo 10) ---
  { ch:4, src:L, q:"Un MMSI di gruppo (per chiamare più barche insieme) inizia con:", a:["8","0","00","9"], c:1, why:"0 + MID: gruppo di barche." },
  { ch:3, src:L, q:"Quale canale è riservato al DSC e mai usato a voce?", a:["16","70","80","13"], c:1, why:"70 = solo dati DSC." },
  { ch:6, src:L, q:"Uomo in mare, pericolo immediato:", a:["Pan Pan","Sécurité","Mayday","Routine"], c:2, why:"Pericolo grave e imminente = MAYDAY." },
  { ch:4, src:L, q:"L'MMSI è:", a:["Un codice numerico di 9 cifre","Un codice alfanumerico di 5 cifre","La stessa cosa del call sign","Il nome della barca"], c:0, why:"MMSI: 9 cifre; il call sign è un'altra cosa." },
  { ch:2, src:L, q:"Quale classe di radio VHF-DSC si usa di solito sulle barche da diporto?", a:["A","B","D","E"], c:2, why:"Classe D." },
  { ch:5, src:L, q:"Qual è la priorità DSC più alta?", a:["Routine","Safety","Urgency","Distress"], c:3, why:"Distress > Urgency > Safety > Routine." },
  { ch:3, src:L, q:"XT123Z si compita:", a:["X-ray Tango One Two Three Zulu","X T One Two Three Z","Ex Tee One Two Three Zed","Zulu Tango Three Two One X-ray"], c:0, why:"Alfabeto fonetico e cifre una a una." },
  { ch:3, src:L, q:"Il canale 13 serve per:", a:["Il soccorso","Le marine","Le chiamate DSC","La sicurezza della navigazione tra navi (bridge to bridge)"], c:3, why:"Il 13 è il canale bridge to bridge." },
  { ch:7, src:L, q:"Motore rotto, deriva lenta, nessun pericolo immediato:", a:["Mayday","Pan Pan","Sécurité","Silenzio radio"], c:1, why:"Urgenza: PAN PAN." },
  { ch:7, src:L, q:"Un compagno si è ferito a una mano. È medicato, non c'è pericolo immediato, ma vuoi un consiglio medico:", a:["Pan Pan","Mayday","Sécurité","Mayday relay"], c:0, why:"Urgenza medica: PAN PAN." },
  { ch:1, src:L, q:"Il certificato SRC segue:", a:["La barca","La radio","La persona","Il call sign"], c:2, why:"L'SRC è personale." },
  { ch:2, src:L, q:"Capture effect: due stazioni trasmettono insieme sullo stesso canale. Ricevi…", a:["Entrambe","Nessuna","Solo la più debole","Solo la più forte"], c:3, why:"Vince il segnale più forte." },
  { ch:8, src:L, q:"Perché registrare l'EPIRB?", a:["Per ottenere uno sconto","Così i soccorritori sanno subito chi è e a chi telefonare","Per usarlo su altre barche","Per cambiare canale"], c:1, why:"Senza registrazione l'identificazione è lenta." },
  { ch:3, src:L, q:"Vuoi chiamare a voce una barca senza DSC. Cosa fai?", a:["Chiami sul 16 e poi concordi un canale barca-barca","Chiami sul 70 e poi passi al 06","Chiami sul 13","Chiami sull'80"], c:0, why:"Primo contatto sul 16, poi canale barca-barca." },
  { ch:2, src:L, q:"Antenna a 16 m: orizzonte radio approssimativo?", a:["4 nm","8 nm","12 nm","16 nm"], c:2, why:"3 × √16 = 12 nm." },
  { ch:3, src:L, q:"Hai capito per intero il messaggio e vuoi confermarlo all'altra barca. Quale proword usi?", a:["Over","Stand by","Out","Received"], c:3, why:"Received = ricevuto e capito." },
  { ch:6, src:L, q:"Vedi una barca in fiamme vicino a te e non senti nessun traffico di soccorso:", a:["Mayday relay","Pan Pan","Sécurité","Silenzio radio"], c:0, why:"Non sei tu in pericolo: relay a voce." },
  { ch:8, src:L, q:"Un EPIRB 406 MHz deve trasmettere almeno:", a:["6 ore","12 ore","24 ore","48 ore"], c:3, why:"Almeno 48 ore." },
  { ch:1, src:L, q:"Chi rilascia in Italia la licenza di esercizio radioelettrico del diporto?", a:["La Guardia Costiera","Il MIMIT","L'ITU","L'IMO"], c:1, why:"MIMIT (ex MiSE)." },
  { ch:3, src:L, q:"«Ho finito e non aspetto risposta» si dice:", a:["Over","Received","Out","Stand by"], c:2, why:"Out chiude, Over aspetta risposta." },
  { ch:8, src:L, q:"Attivi l'EPIRB per errore. Prima cosa da fare?", a:["Niente","Spegnerlo e avvisare la Guardia Costiera","Buttarlo in mare","Aspettare"], c:1, why:"Spegni e avvisa subito." },
  { ch:4, src:L, q:"Un MMSI di barca italiana inizia con:", a:["232","247","235","366"], c:1, why:"247 = Italia." },
  { ch:3, src:L, q:"Non hai sentito l'ultima frase. Cosa chiedi?", a:["Repeat","Correction","Say again","I spell"], c:2, why:"Say again = ripeti." },
  { ch:3, src:L, q:"Devi far aspettare l'altra stazione mentre controlli un documento. Dici:", a:["Out","Over","Received","Stand by"], c:3, why:"Stand by = aspetta, ti richiamo." },
  { ch:3, src:L, q:"Quali sono canali barca-barca a bassa potenza?", a:["06, 08, 72, 77","70 e 16","11, 12, 14","13 e 15"], c:0, why:"Ship to ship: 06, 08, 72, 77." },
  { ch:2, src:L, q:"Antenna a 9 m e stazione costiera con antenna a 25 m: portata teorica?", a:["15 nm","20 nm","24 nm","34 nm"], c:2, why:"9 + 15 = 24 nm." },
  { ch:3, src:L, q:"Hai detto un numero sbagliato. Prima di dare il dato giusto dici:", a:["Correction","Radio check","Seelonce","Go ahead"], c:0, why:"Correction annulla l'ultimo dato." },
  { ch:6, src:L, q:"SEELONCE FEENEE significa:", a:["Silenzio radio","Ripeti","Aspetta","Fine del silenzio radio, traffico normale libero"], c:3, why:"Il silenzio radio è finito." },
  { ch:7, src:L, q:"Container alla deriva avvistato:", a:["Mayday","Pan Pan","Sécurité","Out"], c:2, why:"Avviso di sicurezza: SÉCURITÉ." },
  { ch:6, src:L, q:"Il tasto DISTRESS (sotto il coperchio) si tiene premuto circa:", a:["1 secondo","5 secondi","30 secondi","1 minuto"], c:1, why:"Circa 5 secondi, finché la radio conferma." },
  { ch:6, src:L, q:"Perché collegare il GPS alla radio DSC?", a:["L'allerta trasmette automaticamente la posizione","Per sentire meglio","Per risparmiare batteria","Perché lo impone il canale 16"], c:0, why:"Senza GPS devi digitare tu la posizione." },
  { ch:6, src:L, q:"Hai inviato per errore un allarme DSC di pericolo. Cosa fai?", a:["Spegni e non dici nulla","Invii un Pan Pan","Chiami la marina","Annulli o spegni, poi avvisi tutte le stazioni sul 16 dando nome e MMSI"], c:3, why:"Annulla e spiega a tutte le stazioni sul 16." },
  { ch:8, src:L, q:"Il radar SART risponde a:", a:["EPIRB","Radar","AIS","GPS"], c:1, why:"Si accende quando è colpito dal radar." },
  { ch:2, src:L, q:"Qual è la potenza massima di una radio VHF marina fissa?", a:["10 W","25 W","40 W","100 W"], c:1, why:"Alta potenza = 25 W." },
  { ch:2, src:L, q:"In porto e in marina usi di norma:", a:["1 W","25 W","10 W","Nessuna potenza"], c:0, why:"Bassa potenza: non disturbi altre barche." },
  { ch:1, src:L, q:"La licenza di stazione segue:", a:["Il proprietario","L'istruttore","La barca","La marina"], c:2, why:"La licenza resta con la barca." },
  { ch:8, src:L, q:"NAVTEX internazionale, in inglese, trasmette su:", a:["490 kHz","Canale 70","406 MHz","518 kHz"], c:3, why:"518 kHz." },
  { ch:6, src:L, q:"Con una radio VHF Classe D il Mayday relay si fa:", a:["Solo a voce","Via DSC","Via NAVTEX","Non si può"], c:0, why:"Solo a voce." },
  { ch:1, src:L, q:"Quale azione è vietata?", a:["Ascoltare il canale 16","Usare l'alfabeto fonetico","Fare una prova inviando un allarme DSC di pericolo","Compilare il radio log"], c:2, why:"Le false richieste di soccorso sono vietate." },
  { ch:6, src:L, q:"Senti un Mayday a voce e la Guardia Costiera non lo prende in carico. Quanto aspetti prima del relay?", a:["30 secondi","Circa 1 minuto","Circa 5 minuti","30 minuti"], c:2, why:"Circa 5 minuti, poi MAYDAY RELAY a voce." },

  // --- Domande nuove, scritte dai capitoli ---
  // Capitolo 1
  { ch:1, src:N, q:"Quale ente stabilisce i canali internazionali VHF?", a:["L'IMO","L'ITU","Ofcom","La RYA"], c:1, why:"L'ITU stabilisce i canali internazionali e la tecnica del GMDSS." },
  { ch:1, src:N, q:"SOLAS significa:", a:["Safety Of Life At Sea","Search Operations Long And Short","Ship Officer Licence And Station","Satellite Ocean Location Alert System"], c:0, why:"Safety Of Life At Sea, la convenzione sulla sicurezza delle navi." },
  { ch:1, src:N, q:"Nel Regno Unito chi rilascia la Ship Radio Licence, il call sign e l'MMSI?", a:["La RYA","HM Coastguard","Ofcom","L'IMO"], c:2, why:"Ofcom: licenze, call sign e MMSI. La RYA forma e rilascia l'SRC." },
  { ch:1, src:N, q:"In Italia il nominativo internazionale (call sign) di una barca inizia con la lettera:", a:["M","I","G","2"], c:1, why:"Il call sign italiano inizia con la I." },
  { ch:1, src:N, q:"La Ship Portable Radio Licence britannica vale:", a:["In tutto il mondo","Solo nelle acque territoriali UK","Solo in porto","Solo in Europa"], c:1, why:"La licenza portatile vale solo nelle acque territoriali UK." },
  { ch:1, src:N, q:"Quale identificativo ha la Ship Portable Radio Licence britannica?", a:["Un call sign internazionale","Un numero «T», per esempio T12345","Un Hex ID","Nessuno"], c:1, why:"Numero «T»: identificativo nazionale, non internazionale." },
  { ch:1, src:N, q:"Per quanto tempo vale il certificato SRC?", a:["5 anni","10 anni","Per tutta la vita","Finché vendi la barca"], c:2, why:"Vale per tutta la vita e segue la persona." },
  { ch:1, src:N, q:"Chi può usare la radio VHF-DSC di bordo?", a:["Chiunque sia a bordo","Solo il proprietario della barca","Chi ha il certificato, o chi è sotto la sua diretta supervisione","Solo chi ha la patente nautica"], c:2, why:"La usa chi ha il certificato, o sotto la sua diretta supervisione." },
  { ch:1, src:N, q:"Quale di queste azioni è vietata in radio?", a:["Identificarsi a ogni trasmissione","Trasmettere musica","Ascoltare il canale 16","Usare la bassa potenza in porto"], c:1, why:"È uno dei 10 comandamenti: mai trasmettere musica." },
  { ch:1, src:N, q:"«Secrecy» in radio significa che:", a:["Devi tenere segreto il tuo MMSI","È reato intercettare senza autorizzazione comunicazioni non destinate al pubblico","Non puoi dire la tua posizione","Puoi parlare solo in codice"], c:1, why:"Segretezza: proteggi la privacy delle comunicazioni." },
  { ch:1, src:N, q:"Qual è in Italia il numero per le emergenze in mare?", a:["112","1530","999","118"], c:1, why:"1530, Guardia Costiera." },
  { ch:1, src:N, q:"In Italia, con il DSC attivo, il certificato limitato RTF (senza esame):", a:["Basta","Non vale: serve un certificato GMDSS come l'SRC","Vale solo entro 6 miglia","Vale solo di giorno"], c:1, why:"Con il DSC serve un certificato GMDSS." },
  { ch:1, src:N, q:"Vendi la tua barca britannica. Che cosa succede a call sign e MMSI?", a:["Passano con te alla nuova barca","Restano alla barca: il nuovo proprietario chiede una nuova licenza","Vengono cancellati","Passano alla marina"], c:1, why:"Call sign e MMSI restano alla barca." },
  // Capitolo 2
  { ch:2, src:N, q:"La radio VHF marina lavora a circa:", a:["518 kHz","156–162 MHz","406 MHz","9 GHz"], c:1, why:"VHF marina: circa 156–162 MHz." },
  { ch:2, src:N, q:"Come si propaga il segnale VHF?", a:["Segue la curvatura terrestre","Rimbalza sulla ionosfera","In linea retta (line of sight)","Attraverso l'acqua"], c:2, why:"Line of sight: oltre l'orizzonte radio non arriva." },
  { ch:2, src:N, q:"Quale banda usa l'onda di cielo che rimbalza sulla ionosfera?", a:["VHF","HF","UHF","SHF"], c:1, why:"HF: portata lunghissima grazie alla ionosfera." },
  { ch:2, src:N, q:"Motoscafo con antenna a 4 m e barca a vela con antenna a 16 m. Portata teorica?", a:["10 nm","12 nm","18 nm","20 nm"], c:2, why:"3 × √4 + 3 × √16 = 6 + 12 = 18 nm." },
  { ch:2, src:N, q:"Stazione costiera con antenna a 100 m: orizzonte radio?", a:["10 nm","30 nm","100 nm","300 nm"], c:1, why:"3 × √100 = 30 nm." },
  { ch:2, src:N, q:"Un promontorio ti separa dalla stazione costiera. Passi da 1 W a 25 W:", a:["Il segnale scavalca il promontorio","Non cambia nulla: la potenza non supera gli ostacoli fisici","La portata raddoppia","Il segnale passa sul 70"], c:1, why:"Le onde VHF non scavalcano promontori o edifici." },
  { ch:2, src:N, q:"Quale antenna è più adatta a una barca a vela?", a:["3 dBi a fascio largo","6 dBi a fascio stretto","Un'antenna AIS","Nessuna differenza"], c:0, why:"Il fascio largo tiene il segnale anche con la barca sbandata." },
  { ch:2, src:N, q:"Con una radio Classe D il Distress Relay via DSC:", a:["Si può trasmettere","Si può solo ricevere: il relay si fa a voce","È automatico","Si fa sul canale 13"], c:1, why:"La Classe D riceve il Distress Relay ma non lo trasmette." },
  { ch:2, src:N, q:"A quale classe appartengono le radio portatili VHF-DSC?", a:["A","D","E","H"], c:3, why:"Classe H: portatili VHF-DSC." },
  { ch:2, src:N, q:"Quale certificato serve per le radio MF/HF?", a:["SRC","LRC o GOC","Nessuno","La patente nautica"], c:1, why:"LRC (Long Range Certificate) o GOC." },
  { ch:2, src:N, q:"Perché la batteria scarica riduce la portata?", a:["Cambia il canale","A 25 W la radio assorbe molta corrente: la potenza cala o la radio si spegne","Disattiva il DSC","Spegne il GPS"], c:1, why:"In trasmissione a 25 W serve molta corrente." },
  { ch:2, src:N, q:"Un Mayday da un portatile a 5 W lontano dalla costa può non essere sentito perché:", a:["I portatili non trasmettono sul 16","Un'altra stazione a 25 W sullo stesso canale lo copre (capture effect)","Il 16 è riservato alle navi","Serve il canale 70"], c:1, why:"Capture effect: vince il segnale più forte." },
  // Capitolo 3
  { ch:3, src:N, q:"Come si regola lo squelch?", a:["Al massimo","Al minimo","Si alza appena finché il fruscio sparisce","Si regola solo in porto"], c:2, why:"Troppo squelch taglia i segnali deboli." },
  { ch:3, src:N, q:"A che distanza dalla bocca tieni il microfono?", a:["2–5 cm","20–30 cm","Appoggiato alle labbra","Non importa"], c:0, why:"2–5 cm, premi il PTT, parla scandito senza gridare." },
  { ch:3, src:N, q:"La funzione Dual Watch (DW):", a:["Raddoppia la potenza","Ascolta insieme il 16 e un altro canale","Invia due allerte","Registra le chiamate"], c:1, why:"DW: canale in uso + canale 16." },
  { ch:3, src:N, q:"Il canale 16 si dice in radio:", a:["Sixteen","One Six","Uno sei","Channel sixteen"], c:1, why:"Ogni cifra da sola: One Six." },
  { ch:3, src:N, q:"Come si legge 50°13.24′N?", a:["Fifty degrees thirteen point twenty-four north","Five zero degrees, one three decimal two four minutes, North","Five zero, one three, two four, N","Fifty thirteen twenty-four north"], c:1, why:"Cifra per cifra; «decimal» per il punto." },
  { ch:3, src:N, q:"Quante cifre usa la longitudine per i gradi?", a:["Due","Tre","Quattro","Dipende"], c:1, why:"Latitudine due cifre, longitudine tre: 005°…" },
  { ch:3, src:N, q:"Dai la posizione con rilevamento e distanza da un faro. Come la dici?", a:["Rilevamento magnetico «to» il faro","Rilevamento vero «from» il faro","Rilevamento bussola «to» il faro","Solo la distanza"], c:1, why:"Sempre «from» il punto noto, rilevamento vero." },
  { ch:3, src:N, q:"Quali sono i canali VHF internazionali?", a:["1–28 e 60–88","1–100","16 e 70","60–99"], c:0, why:"Canali internazionali: 1–28 e 60–88." },
  { ch:3, src:N, q:"Canali 15 e 17 servono per:", a:["Il soccorso","Le comunicazioni di bordo a 1 W","Il DSC","Le marine UK"], c:1, why:"Comunicazioni di bordo, bassa potenza." },
  { ch:3, src:N, q:"Il canale 67 nel Regno Unito è:", a:["Il canale DSC","Small craft safety, canale di lavoro di HM Coastguard","Il canale delle marine","Bridge to bridge"], c:1, why:"67: sicurezza piccole imbarcazioni UK." },
  { ch:3, src:N, q:"Perché due barche non si parlano sul canale 80?", a:["È vietato","È duplex: due frequenze, nave-costa","È riservato al DSC","È solo per il meteo"], c:1, why:"L'80 nelle marine UK è duplex." },
  { ch:3, src:N, q:"Simplex significa:", a:["Due frequenze, si parla e ascolta insieme","Stessa frequenza, si parla uno alla volta","Solo ricezione","Solo DSC"], c:1, why:"Simplex: una frequenza, uno alla volta (es. 16, 72)." },
  { ch:3, src:N, q:"Come chiudi una comunicazione in cui non aspetti risposta?", a:["Over and out","Out","Roger","Over"], c:1, why:"«Over and out» non esiste." },
  { ch:3, src:N, q:"A chi chiedi un radio check?", a:["Alla Guardia Costiera","A una marina o a un'altra barca","Sul canale 70","All'IMRCC"], c:1, why:"Mai alla Guardia Costiera per routine." },
  { ch:3, src:N, q:"Senti qualcuno che ti chiama ma non capisci chi è. Rispondi:", a:["Who are you? Over","Station calling, this is … Say again your identity, over","Repeat, over","Non rispondi"], c:1, why:"Station calling: identità non capita." },
  { ch:3, src:N, q:"Dove trovi il canale del VTS di un porto?", a:["Si indovina","Nel portolano (Pilot Book), alla voce del porto","Sul canale 70","È sempre il 16"], c:1, why:"Il canale non si indovina: lo leggi nel portolano." },
  { ch:3, src:N, q:"«Susy 5» e non «Susy Five»: quale proword usi per chiarirlo?", a:["I spell","In figures","Correction","Word after"], c:1, why:"In figures: il numero va scritto in cifre." },
  { ch:3, src:N, q:"Nel primo contatto sul 16 il nome della stazione si ripete:", a:["Mai","Fino a tre volte, solo all'inizio","Sempre tre volte a ogni frase","Cinque volte"], c:1, why:"Fino a tre volte solo all'inizio, poi identificati a ogni trasmissione." },
  // Capitolo 4
  { ch:4, src:N, q:"Lo scopo del GMDSS è dare a ogni nave:", a:["Un radar","Almeno due modi indipendenti per inviare e ricevere una chiamata di soccorso","Internet a bordo","Un canale privato"], c:1, why:"Se uno si guasta, l'altro può dare l'allarme." },
  { ch:4, src:N, q:"Chi ha introdotto il GMDSS?", a:["L'ITU","L'IMO","Ofcom","La RYA"], c:1, why:"L'IMO, alla fine degli anni '80." },
  { ch:4, src:N, q:"Cosa sono le prime tre cifre dell'MMSI di una nave?", a:["Il numero di serie","Il MID: identificano lo Stato","Il tipo di radio","L'anno"], c:1, why:"Maritime Identification Digits." },
  { ch:4, src:N, q:"Un MMSI che inizia con 00 appartiene a:", a:["Un gruppo di barche","Una stazione costiera","Un portatile","Un AIS-SART"], c:1, why:"00 + MID: stazione costiera." },
  { ch:4, src:N, q:"Il portatile DSC britannico ha un MMSI che inizia con:", a:["2359","0235","8235","970"], c:0, why:"235 seguito dal 9, che identifica il portatile." },
  { ch:4, src:N, q:"Un portatile DSC italiano con MMSI dedicato inizia con:", a:["0247","8247","2479","00247"], c:1, why:"8 + MID: 8247xxxxx." },
  { ch:4, src:N, q:"Hai inserito un MMSI sbagliato nella radio Classe D. Cosa succede di solito?", a:["Lo correggi dal menu quando vuoi","Spesso si inserisce una sola volta: serve il fornitore","Si corregge da solo","Si cambia con il GPS"], c:1, why:"Su molte radio Classe D si inserisce una sola volta." },
  { ch:4, src:N, q:"Dove cerchi un MMSI?", a:["Su MarineTraffic","Nella banca dati ITU MARS","Sul NAVTEX","Nel portolano"], c:1, why:"MARS: Maritime mobile Access and Retrieval System." },
  { ch:4, src:N, q:"L'allerta DSC di soccorso contiene:", a:["Solo il nome della barca","MMSI, posizione GPS, ora e natura del pericolo","La voce registrata","Il numero di telefono"], c:1, why:"Un messaggio digitale breve, con tutti i dati." },
  // Capitolo 5
  { ch:5, src:N, q:"Ogni chiamata si fa in due azioni, in quest'ordine:", a:["Voce, poi DSC","DSC, poi voce","Solo voce","Solo DSC"], c:1, why:"Prima il segnale digitale sul 70, poi la voce." },
  { ch:5, src:N, q:"Percorso tipico per una chiamata individuale di routine:", a:["MENU → DSC CALL → ALL SHIPS → URGENCY","MENU → DSC CALL → INDIVIDUAL → MMSI → ROUTINE","DISTRESS → 5 secondi","MENU → GROUP → SAFETY"], c:1, why:"Individual, MMSI, Routine, poi ENT." },
  { ch:5, src:N, q:"Dopo una chiamata DSC individuale accettata, le due radio:", a:["Restano sul 70","Passano da sole sul canale di lavoro scelto","Si spengono","Vanno sul 16"], c:1, why:"Acknowledgement, poi cambio automatico di canale." },
  { ch:5, src:N, q:"In una chiamata DSC di gruppo, chi sente l'avviso?", a:["Tutte le barche in zona","Solo le radio del gruppo","Solo la Guardia Costiera","Nessuno"], c:1, why:"Le altre barche non sentono nulla." },
  { ch:5, src:N, q:"A cosa serve la chiamata DSC di gruppo?", a:["Al Distress","Solo alla routine","All'urgenza","Alla sicurezza"], c:1, why:"Solo per la routine: per un pericolo usa DISTRESS." },
  { ch:5, src:N, q:"La DSC Urgency Announcement a All Ships è seguita a voce da:", a:["MAYDAY","PAN PAN","SÉCURITÉ","Routine"], c:1, why:"URGENCY → PAN PAN." },
  { ch:5, src:N, q:"Un vantaggio della chiamata DSC individuale è:", a:["Si parla sul 70","Allarme sonoro anche senza guardia vocale sul 16 e meno traffico sul canale di soccorso","Non serve l'MMSI","Arriva più lontano"], c:1, why:"Allerta mirata, come una telefonata." },
  // Capitolo 6
  { ch:6, src:N, q:"Le parole chiave del Distress sono:", a:["Urgent but not immediate","Grave and imminent danger, requiring immediate assistance","Navigational warning","Routine traffic"], c:1, why:"Pericolo grave e imminente, assistenza immediata." },
  { ch:6, src:N, q:"Non hai tempo di scegliere la natura del pericolo. Cosa fai?", a:["Non invii l'allerta","Tieni premuto DISTRESS circa 5 secondi: parte come Undesignated distress","Mandi un Pan Pan","Chiami la marina"], c:1, why:"Poi spieghi tutto a voce nel Mayday." },
  { ch:6, src:N, q:"Nel MIRPDANIO la P sta per:", a:["Persons","Position","Pan Pan","Priority"], c:1, why:"Position: latitudine e longitudine." },
  { ch:6, src:N, q:"Nel MIRPDANIO la N sta per:", a:["Nature","Number: persone a bordo","Name","Navtex"], c:1, why:"Number of persons on board." },
  { ch:6, src:N, q:"Nella chiamata di Mayday il nome della barca si dice:", a:["Una volta","Tre volte, poi call sign e MMSI una volta","Due volte","Cinque volte"], c:1, why:"I = Identification: nome ×3, call sign e MMSI." },
  { ch:6, src:N, q:"Dopo l'invio, l'allerta DSC di soccorso:", a:["Parte una volta sola","Si ripete da sola finché non viene confermata","Va ripetuta a mano ogni minuto","Si cancella dopo 5 secondi"], c:1, why:"Continua automaticamente fino all'acknowledgement." },
  { ch:6, src:N, q:"Con quali parole la Guardia Costiera conferma a voce il tuo Mayday?", a:["Roger Mayday","RECEIVED MAYDAY","Over and out","Seelonce Feenee"], c:1, why:"«RECEIVED MAYDAY» è la conferma." },
  { ch:6, src:N, q:"Chi impone il SEELONCE MAYDAY?", a:["Qualsiasi barca","La stazione che controlla il soccorso","La marina","Il VTS"], c:1, why:"Silenzio imposto da chi controlla il traffico di soccorso." },
  { ch:6, src:N, q:"Hai inviato un falso allarme DSC. Perché spegni subito la radio?", a:["Per risparmiare batteria","Per impedire la ritrasmissione automatica","Per cambiare canale","Per azzerare l'MMSI"], c:1, why:"Poi riaccendi, 16, alta potenza, e cancelli a voce." },
  { ch:6, src:N, q:"Il messaggio di cancellazione di un falso allarme si chiude con:", a:["Over","Out","Mayday","Seelonce"], c:1, why:"«… Sent in error at … Out.»" },
  { ch:6, src:N, q:"Vedi un razzo rosso e nessuna stazione risponde. Cosa fai?", a:["Niente, non sai chi è","Dopo circa 5 minuti lanci un MAYDAY RELAY a voce, con posizione approssimativa","Invii un DSC Relay","Un Sécurité"], c:1, why:"Il relay vale anche per un avvistamento visivo." },
  { ch:6, src:N, q:"Nel Mayday relay di un messaggio sentito, riporti:", a:["Solo i dati che hai sentito, senza inventare","Anche i dati che immagini","Solo la tua posizione","Solo il nome"], c:0, why:"Nome, posizione, pericolo, persone: quello che hai capito." },
  { ch:6, src:N, q:"«Grounding» nel menu Distress significa:", a:["Incendio","Incaglio, tocco di fondo","Rovesciamento","Alla deriva"], c:1, why:"Grounding = incaglio." },
  { ch:6, src:N, q:"«Adrift» nel menu Distress significa:", a:["Alla deriva","Allagamento","Collisione","Abbandono nave"], c:0, why:"Adrift = alla deriva." },
  // Capitolo 7
  { ch:7, src:N, q:"Un PAN PAN per consiglio medico si indirizza:", a:["A All ships","Alla stazione costiera specifica","Alla marina","Al VTS"], c:1, why:"Non a tutte le stazioni: la costiera ti sposta su un canale di lavoro." },
  { ch:7, src:N, q:"Un messaggio SÉCURITÉ termina con:", a:["Over","Out","Mayday","Received"], c:1, why:"OUT: non aspetti risposta." },
  { ch:7, src:N, q:"Percorso DSC per un avviso di sicurezza:", a:["MENU → DSC CALL → ALL SHIPS → SAFETY → ENT","MENU → INDIVIDUAL → ROUTINE","DISTRESS 5 secondi","MENU → GROUP → URGENCY"], c:0, why:"All Ships, Safety, poi SÉCURITÉ a voce." },
  { ch:7, src:N, q:"Timone rotto, ma sei lontano da pericoli:", a:["Mayday","Pan Pan","Sécurité","Routine"], c:1, why:"Urgente ma non immediato: PAN PAN." },
  { ch:7, src:N, q:"Deriva rapida su una costa rocciosa, impatto grave e imminente:", a:["Pan Pan","Sécurité","Mayday","Routine"], c:2, why:"Grave e imminente: MAYDAY." },
  { ch:7, src:N, q:"Boa luminosa spenta all'ingresso del porto:", a:["Mayday","Pan Pan","Sécurité","Mayday relay"], c:2, why:"Informazione di sicurezza: SÉCURITÉ." },
  { ch:7, src:N, q:"Ricevi un avviso di burrasca dalla Guardia Costiera. Cosa fai?", a:["Rispondi Received","Ascolti e annoti i dati sul giornale di bordo","Lanci un Pan Pan","Cambi canale subito"], c:1, why:"È un SÉCURITÉ che ricevi: ascolta e annota." },
  { ch:7, src:N, q:"Ferito grave, pericolo di vita:", a:["Pan Pan","Mayday","Sécurité","Routine"], c:1, why:"Pericolo di vita: MAYDAY." },
  { ch:7, src:N, q:"Dopo il tuo PAN PAN, quando cambi canale?", a:["Subito, sul 72","Solo se la stazione costiera lo chiede","Mai","Dopo 5 minuti"], c:1, why:"Resta sul canale indicato." },
  { ch:7, src:N, q:"L'MMSI 002320011 appartiene a:", a:["Una barca britannica","Una stazione costiera britannica","Un gruppo","Un portatile"], c:1, why:"00 + 232 (Regno Unito) + identificativo della stazione." },
  // Capitolo 8
  { ch:8, src:N, q:"L'area GMDSS A1 è coperta da:", a:["Satelliti Inmarsat","VHF-DSC di almeno una stazione costiera, circa 20 miglia","MF-DSC, 150 miglia","Nessuna stazione"], c:1, why:"A1: VHF-DSC. Il diporto costiero è quasi sempre in A1." },
  { ch:8, src:N, q:"L'area A4 corrisponde a:", a:["Le acque costiere","Il Mediterraneo","Le aree polari, oltre 70°N e 70°S","L'oceano Atlantico"], c:2, why:"Fuori da A1, A2 e A3." },
  { ch:8, src:N, q:"Un EPIRB di categoria 1 (float-free):", a:["Si attiva solo a mano","Si libera e si attiva da solo a 2–4 m di profondità","Si tiene in tasca","Non ha GPS"], c:1, why:"A poppa nella staffa, risale da solo." },
  { ch:8, src:N, q:"L'Hex ID di un EPIRB è:", a:["Il suo MMSI","Un codice di 15 caratteri (cifre e lettere A–F) sull'etichetta","Il numero di telefono del proprietario","La frequenza"], c:1, why:"Va registrato prima di partire." },
  { ch:8, src:N, q:"In Italia dove si registra l'EPIRB?", a:["Presso la marina","Alla Stazione Satellitare Italiana Cospas-Sarsat di Bari (ITMCC)","Su MarineTraffic","Presso la RYA"], c:1, why:"Nel Regno Unito: UK Beacon Registry." },
  { ch:8, src:N, q:"Puoi spostare l'EPIRB su un'altra barca?", a:["Sì, sempre","No: è legato all'MMSI della barca","Sì, se è di categoria 2","Solo in Italia"], c:1, why:"L'MMSI dell'EPIRB è quello della barca." },
  { ch:8, src:N, q:"Il PLB è registrato:", a:["Sulla barca","Sulla persona","Sulla marina","Non si registra"], c:1, why:"Il PLB segue il proprietario." },
  { ch:8, src:N, q:"Quanto deve trasmettere almeno un PLB?", a:["6 ore","24 ore","48 ore","96 ore"], c:1, why:"PLB almeno 24 ore; EPIRB almeno 48." },
  { ch:8, src:N, q:"Sullo schermo radar di chi si avvicina, il radar SART appare prima come:", a:["Cerchi concentrici","12 puntini in linea","Un simbolo AIS","Una croce"], c:1, why:"Poi archi, poi cerchi quando sei vicinissimo." },
  { ch:8, src:N, q:"Come si monta il SART nella zattera?", a:["Sul fondo della zattera","Il più in alto possibile, almeno 1 m sopra il mare, lontano dal riflettore radar","Dentro l'acqua","Vicino al riflettore radar"], c:1, why:"Più è basso, meno lontano si vede." },
  { ch:8, src:N, q:"Da quale distanza un elicottero vede di solito un SART sul radar?", a:["5 nm","12 nm","30 nm","100 nm"], c:2, why:"Circa 5 nm da una nave, circa 30 nm da un elicottero." },
  { ch:8, src:N, q:"L'identità di un AIS-SART inizia con:", a:["247","970","972","00"], c:1, why:"970 AIS-SART; 972 MOB AIS/DSC." },
  { ch:8, src:N, q:"Il dispositivo MOB AIS/DSC nel giubbotto:", a:["È un apparato GMDSS","Non è un apparato GMDSS, ma è un aiuto utile","Sostituisce l'EPIRB","Sostituisce il SART"], c:1, why:"È un aiuto in più, non sostituisce SART ed EPIRB." },
  { ch:8, src:N, q:"In un messaggio NAVTEX il tipo B indica:", a:["Avvisi alla navigazione","Avvisi meteo e di burrasca","Soccorso e pirateria","Previsioni"], c:1, why:"ZCZC KB45: K stazione, B meteo, 45 numero." },
  { ch:8, src:N, q:"Un messaggio NAVTEX finisce con:", a:["ZCZC","NNNN","OUT","END"], c:1, why:"Inizia con ZCZC, finisce con NNNN." },
  { ch:8, src:N, q:"Portata tipica del NAVTEX:", a:["20 nm","250–400 nm","1.000 nm","Illimitata"], c:1, why:"Più al largo l'MSI arriva via satellite (SafetyNET)." },
  { ch:8, src:N, q:"L'AIS è:", a:["Un sistema di allerta GMDSS","Un aiuto alla navigazione e alla ricerca, non un sistema di allerta GMDSS","Il sostituto del VHF","Un tipo di EPIRB"], c:1, why:"Mostra il traffico, ma non lancia allarmi GMDSS." },
  { ch:8, src:N, q:"Hai un ricevitore AIS (solo ricezione). Le altre navi:", a:["Ti vedono","Non ti vedono","Ti vedono solo di notte","Ti vedono sul 16"], c:1, why:"Vedi gli altri, ma loro non vedono te." },
  { ch:8, src:N, q:"In Italia, oltre 50 miglia dalla costa, il diporto deve avere:", a:["Nessuna radio","Solo un VHF portatile","VHF con DSC ed EPIRB 406 MHz","Solo il NAVTEX"], c:2, why:"Oltre 50 miglia: VHF con DSC ed EPIRB 406 MHz." },
  { ch:8, src:N, q:"Chi coordina un soccorso in mare?", a:["La barca più vicina","Il centro di soccorso (RCC/MRCC)","La marina","Chi ha lanciato il Mayday"], c:1, why:"Guardia Costiera in Italia, HM Coastguard nel Regno Unito." },
  { ch:8, src:N, q:"MSI significa:", a:["Maritime Safety Information: avvisi meteo e alla navigazione","Mobile Ship Identity","Mayday Signal Indicator","Marine Search Instrument"], c:0, why:"Trasmessi da NAVTEX e stazioni costiere." }
];
quiz.forEach((q, i) => q.id = (q.src === L ? "b" : "n") + i);

/* ---------- Procedure da mettere in ordine ---------- */
const procedures = [
  { id:"mayday", t:"MAYDAY", s:"Hideaway affonda dopo aver urtato un oggetto sommerso", col:"#d7261e",
    pre:"Allerta DSC già inviata. Canale 16, alta potenza 25 W.",
    lines:[
      ["M","MAYDAY, MAYDAY, MAYDAY"],
      ["I","This is HIDEAWAY, HIDEAWAY, HIDEAWAY"],
      ["I","Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero"],
      ["R","MAYDAY HIDEAWAY, Mike November Hotel Tango Two, two three five eight nine nine nine eight zero"],
      ["P","Our position is 50°24.59′N 003°26.30′W"],
      ["D","We are sinking"],
      ["A","We require immediate assistance"],
      ["N","There are three persons on board"],
      ["I","We have hit a submerged object"],
      ["O","Over"]],
    wrong:["Over and out","Pan Pan, Pan Pan, Pan Pan"] },
  { id:"mob", t:"MAYDAY · uomo in mare", s:"Un membro dell'equipaggio è caduto in acqua", col:"#d7261e",
    pre:"Allerta DSC già inviata. Canale 16, 25 W.",
    lines:[
      ["M","MAYDAY, MAYDAY, MAYDAY"],
      ["I","This is HIDEAWAY, HIDEAWAY, HIDEAWAY"],
      ["I","Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero"],
      ["R","MAYDAY HIDEAWAY, Mike November Hotel Tango Two, two three five eight nine nine nine eight zero"],
      ["P","Our position is 50°44.0′N 001°12.8′W"],
      ["D","Man overboard"],
      ["A","We require immediate assistance"],
      ["N","Four persons on board, one person in the water"],
      ["I","The casualty is wearing a lifejacket, we are searching the area"],
      ["O","Over"]],
    wrong:["Out","We request medical advice"] },
  { id:"panpan", t:"PAN PAN", s:"Avaria al motore, deriva lenta, serve un rimorchio", col:"#e8890c",
    pre:"Annuncio DSC Urgency a All Ships inviato. Canale 16, alta potenza.",
    lines:[
      ["","PAN PAN, PAN PAN, PAN PAN"],
      ["","All stations, all stations, all stations"],
      ["","This is HIDEAWAY, HIDEAWAY, HIDEAWAY"],
      ["","Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero"],
      ["","Position 50°47.5′N 001°06.2′W"],
      ["","Engine failure, we require a tow"],
      ["","Four persons on board"],
      ["","Over"]],
    wrong:["We require immediate assistance","Out"] },
  { id:"medico", t:"PAN PAN · consiglio medico", s:"Taglio profondo alla mano, sanguinamento sotto controllo", col:"#e8890c",
    pre:"La chiamata va alla stazione costiera, non a tutte le stazioni.",
    lines:[
      ["","PAN PAN, PAN PAN, PAN PAN"],
      ["","Solent Coastguard, Solent Coastguard, Solent Coastguard"],
      ["","This is HIDEAWAY, HIDEAWAY, HIDEAWAY"],
      ["","Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero"],
      ["","Position 50°47.5′N 001°06.2′W"],
      ["","A crew member has a deep cut to the hand, bleeding controlled"],
      ["","We request medical advice"],
      ["","Four persons on board"],
      ["","Over"]],
    wrong:["All stations, all stations, all stations","Mayday, Mayday, Mayday"] },
  { id:"securite", t:"SÉCURITÉ", s:"Container verde alla deriva sulla rotta", col:"#1f7a3a",
    pre:"Annuncio DSC Safety a All Ships inviato. Canale 16.",
    lines:[
      ["","SÉCURITÉ, SÉCURITÉ, SÉCURITÉ"],
      ["","All stations, all stations, all stations"],
      ["","This is MY SEAGULL, MY SEAGULL, MY SEAGULL"],
      ["","Call sign HBY37, MMSI 269123012"],
      ["","In position 50°12.3′N 003°45.9′W"],
      ["","Time 1245 UT"],
      ["","Drifting green container marked TR567"],
      ["","Ships in the vicinity, keep a sharp lookout"],
      ["","Out"]],
    wrong:["Over","We require immediate assistance"] },
  { id:"relay", t:"MAYDAY RELAY", s:"Hai sentito il Mayday di ROSE, nessuno conferma da 5 minuti", col:"#9c1d17",
    pre:"Solo a voce: con la Classe D non c'è DSC Relay.",
    lines:[
      ["","MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY"],
      ["","All stations, all stations, all stations"],
      ["","This is HIDEAWAY, HIDEAWAY, HIDEAWAY"],
      ["","Call sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero"],
      ["","MAYDAY sailing yacht ROSE, call sign Two Delta Echo Foxtrot Four"],
      ["","Position 50°43.0′N 001°05.5′W"],
      ["","Sinking, require immediate assistance"],
      ["","Three persons on board, abandoning to liferaft"],
      ["","Over"]],
    wrong:["Seelonce Feenee","Out"] },
  { id:"falso", t:"Falso allarme DSC", s:"Hai premuto DISTRESS per errore", col:"#3d5566",
    pre:"Hai già spento la radio, l'hai riaccesa sul 16 in alta potenza.",
    lines:[
      ["","All stations, all stations, all stations"],
      ["","This is BROADSWORD, BROADSWORD, BROADSWORD"],
      ["","Call sign Golf Mike Delta Sierra Nine, MMSI two three five nine one two three four five"],
      ["","Cancel my distress alert"],
      ["","I say again, cancel my distress alert"],
      ["","Sent in error at one two three zero local time"],
      ["","Out"]],
    wrong:["Mayday, Mayday, Mayday","Over"] },
  { id:"routine", t:"Routine barca-barca", s:"Hideaway chiama Spy sul 16 e passano al 77", col:"#0b4f6c",
    pre:"Canale 16, bassa potenza.",
    lines:[
      ["16","HIDEAWAY: Spy, this is Hideaway, over."],
      ["16","SPY: Hideaway, this is Spy, over."],
      ["16","HIDEAWAY: Spy, this is Hideaway. Channel seven seven, over."],
      ["16","SPY: Hideaway, this is Spy. Channel seven seven, over."],
      ["77","HIDEAWAY: Spy, this is Hideaway. Are you going to Haven Marina tonight? Over."],
      ["77","SPY: Hideaway, this is Spy. Yes, we expect to be alongside by 1800. Out."]],
    wrong:["HIDEAWAY: Spy, this is Hideaway. Over and out."] },
  { id:"marina", t:"Marina · canale 80", s:"Richiesta di ormeggio per la notte", col:"#0b4f6c",
    pre:"Canale della marina, bassa potenza.",
    lines:[
      ["","HIDEAWAY: Haven Marina, this is Hideaway, over."],
      ["","MARINA: Hideaway, this is Haven Marina. Go ahead, over."],
      ["","HIDEAWAY: Haven Marina, this is Hideaway, a 12-metre yacht, four persons. Request a berth tonight, ETA 1500, over."],
      ["","MARINA: Hideaway, this is Haven Marina. Berth C14 (Charlie one four), port side. Out."]],
    wrong:["HIDEAWAY: Roger, I copy you."] }
];

/* ---------- Quale procedura? ---------- */
const which = [
  ["Barca che affonda, incendio, uomo in mare","MAYDAY"],
  ["Motore rotto, deriva lenta lontano da pericoli","PAN PAN"],
  ["Deriva rapida su costa rocciosa, impatto grave e imminente","MAYDAY"],
  ["Ferito grave, pericolo di vita","MAYDAY"],
  ["Ferito lieve, serve un consiglio medico","PAN PAN"],
  ["Contenitore alla deriva avvistato","SÉCURITÉ"],
  ["Ricevi un avviso di burrasca dalla Guardia Costiera (ascolti e annoti)","SÉCURITÉ"],
  ["Vedi un razzo di segnalazione a circa 3 miglia, nessuno risponde","MAYDAY RELAY"],
  ["Ormeggio in marina","ROUTINE"],
  ["Una persona cade in acqua con il mare mosso","MAYDAY"],
  ["Vedi un tronco semisommerso davanti alla rotta","SÉCURITÉ"],
  ["Una via d'acqua che non riesci a fermare: la barca sta affondando","MAYDAY"],
  ["Un membro dell'equipaggio ha la febbre alta e vuoi un consiglio medico","PAN PAN"],
  ["Chiedi alla marina un posto barca per la notte","ROUTINE"],
  ["Incendio a bordo che non riesci a spegnere","MAYDAY"],
  ["Timone rotto, ma sei lontano da pericoli","PAN PAN"],
  ["Boa luminosa spenta all'ingresso del porto","SÉCURITÉ"],
  ["Senti un Mayday sul 16, la Guardia Costiera non conferma da 5 minuti","MAYDAY RELAY"],
  ["Vedi una barca in fiamme vicino a te e non senti traffico di soccorso","MAYDAY RELAY"],
  ["Vuoi sapere se un amico va in marina stasera","ROUTINE"]
];

/* ---------- Scenari da recitare (capitolo 9) ---------- */
const scenarios = [
  { t:"Chiamata barca-barca", k:"ROUTINE", sc:"Sei il comandante di HIDEAWAY. Vuoi sapere se SPY, due miglia a nord, va in marina stasera. Primo contatto sul 16, poi canale di lavoro 77.",
    sol:"HIDEAWAY: Spy, this is Hideaway, over.\nSPY: Hideaway, this is Spy, over.\nHIDEAWAY: Spy, this is Hideaway. Channel seven seven, over.\nSPY: Hideaway, this is Spy. Channel seven seven, over.\n— sul 77 —\nHIDEAWAY: Spy, this is Hideaway. Are you going to Haven Marina tonight? Over.\nSPY: Hideaway, this is Spy. Yes, we expect to be alongside by 1800. Out." },
  { t:"Non hai capito chi chiama", k:"ROUTINE", sc:"Senti rumori di fondo e qualcuno che chiama, ma non capisci la sua identità.",
    sol:"HIDEAWAY: Station calling, this is Hideaway. Say again your identity, over.\nSPY: Hideaway, this is Spy. I spell: Sierra Papa Yankee. Over.\nHIDEAWAY: Spy, this is Hideaway. Received. Go ahead, over." },
  { t:"Radio check", k:"ROUTINE", sc:"Chiedi a una marina un controllo radio.",
    sol:"HIDEAWAY: Haven Marina, this is Hideaway. Radio check, over.\nMARINA: Hideaway, this is Haven Marina. Received loud and clear. Out." },
  { t:"Correzione", k:"ROUTINE", sc:"Stai parlando con SPY, sbagli la direzione e devi correggerti.",
    sol:"HIDEAWAY: Spy, this is Hideaway. We are three miles east of the harbour. Correction, three miles west of the harbour. Over." },
  { t:"Pontile del carburante", k:"ROUTINE", sc:"Devi fare gasolio e chiedi alla marina il pontile del carburante per dieci minuti.",
    sol:"HIDEAWAY: Haven Marina, this is Hideaway, over.\nMARINA: Hideaway, this is Haven Marina. Go ahead, over.\nHIDEAWAY: Haven Marina, this is Hideaway. Request the fuel berth for ten minutes, over.\nMARINA: Hideaway, this is Haven Marina. The fuel berth is free. Come alongside the pontoon, port side. Out." },
  { t:"Ingresso con il VTS", k:"ROUTINE", sc:"Arrivi a Southampton con HIDEAWAY (12 m, quattro persone) e chiedi di attraversare il canale principale. Il VTS è sul canale 12.",
    sol:"HIDEAWAY: Southampton VTS, this is Hideaway, over.\nVTS: Hideaway, this is Southampton VTS. Go ahead, over.\nHIDEAWAY: Southampton VTS, this is Hideaway, a 12-metre sailing yacht inbound at Calshot, four persons on board. Request permission to cross the main channel to Hythe, over.\nVTS: Hideaway, this is Southampton VTS. Permission granted. A container ship is inbound, cross the main channel astern of her. Over.\nHIDEAWAY: Southampton VTS, this is Hideaway. Received, crossing astern of the container ship. Out." },
  { t:"Bridge to bridge", k:"ROUTINE", sc:"Canale 13. La barca a vela SEA BREEZE vuole incrociare a poppa del traghetto WIGHTLINK.",
    sol:"SEA BREEZE: Motor vessel Wightlink, Motor vessel Wightlink, this is sailing vessel Sea Breeze, Sea Breeze. I am approaching the main channel from the Small Boat Channel and intend to cross astern of you. What are your intentions? Over.\nWIGHTLINK: Sailing vessel Sea Breeze, this is Motor vessel Wightlink. I am maintaining my current course and speed of 12 knots outbound. Passing astern of me is safe. Over.\nSEA BREEZE: Motor vessel Wightlink, this is sailing vessel Sea Breeze. Understood, I will alter course to starboard and pass clear astern of you. Thank you, out." },
  { t:"Avaria al motore", k:"PAN PAN", sc:"Motore fermo, deriva lenta verso il largo, mare calmo, nessun pericolo immediato. Chiedi un rimorchio. Canale 16, alta potenza.",
    sol:"PAN PAN, PAN PAN, PAN PAN\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nPosition 50°47.5′N 001°06.2′W\nEngine failure, we require a tow\nFour persons on board\nOver" },
  { t:"Boa spenta", k:"SÉCURITÉ", sc:"All'ingresso del porto la boa cardinale nord Papa Echo Two è spenta. Avvisa le navi vicine dopo l'annuncio DSC.",
    sol:"SÉCURITÉ, SÉCURITÉ, SÉCURITÉ\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nPosition 50°47.5′N 001°06.2′W\nNorth cardinal buoy Papa Echo Two is unlit\nShips in the vicinity, navigate with caution\nOut" },
  { t:"Tronco semisommerso", k:"SÉCURITÉ", sc:"Vedi un grosso tronco, in parte sommerso, sulla rotta di chi entra in porto.",
    sol:"SÉCURITÉ, SÉCURITÉ, SÉCURITÉ\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nPosition 50°47.5′N 001°06.2′W\nLarge tree trunk floating, partly submerged\nShips in the vicinity, keep a sharp lookout\nOut" },
  { t:"Incendio", k:"MAYDAY", sc:"Fuoco nel vano motore, non riesci a spegnerlo, cinque persone a bordo, preparate la zattera. Allerta DSC inviata, ora la voce.",
    sol:"MAYDAY, MAYDAY, MAYDAY\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nMAYDAY HIDEAWAY, Mike November Hotel Tango Two, two three five eight nine nine nine eight zero\nOur position is 50°44.0′N 001°12.8′W\nWe are on fire\nWe require immediate assistance\nFive persons on board\nFire in the engine room, we are preparing the liferaft\nOver" },
  { t:"Relay da avvistamento", k:"MAYDAY RELAY", sc:"Vedi un razzo rosso a circa tre miglia, rilevamento 090° veri. Hai atteso, nessuna stazione costiera ha risposto e la barca in pericolo non è identificata.",
    sol:"MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nRed flare sighted bearing zero nine zero degrees true, distance approximately three miles\nMy position is 50°44.0′N 001°12.8′W\nVessel in distress not identified\nOver" }
];

const selfCheck = [
  "Ho ascoltato prima di trasmettere",
  "Ho scelto la priorità giusta (Mayday, Pan Pan, Sécurité, routine)",
  "Ho scelto canale e potenza giusti",
  "Mi sono identificato (nome e, nelle emergenze, call sign e MMSI)",
  "Ho usato le prowords: Over, Out, Received, Say again",
  "Ho parlato lento, chiaro, con frasi brevi",
  "Ho detto la posizione cifra per cifra"
];

/* ---------- Schede rapide ---------- */
const cards = [
  { t:"MAYDAY · soccorso", col:"#d7261e", s:[
    "Allerta DSC: accendi la radio, scegli la natura del pericolo, solleva la protezione e tieni premuto DISTRESS circa 5 secondi",
    "Canale 16, alta potenza 25 W, parla lento e chiaro",
    "MIRPDANIO: Mayday ×3 · Identification · Repetition · Position · Distress · Assistance · Number · Information · Over",
    "Dopo la conferma resta sul 16 e rispondi alle domande"]},
  { t:"PAN PAN · urgenza", col:"#e8890c", s:[
    "Radio accesa, alta potenza",
    "Annuncio DSC di urgenza a tutte le navi",
    "Canale 16: PAN PAN ×3 · All stations ×3 · This is ×3 · call sign e MMSI · Position · natura dell'urgenza · aiuto richiesto · persone a bordo · Over"]},
  { t:"SÉCURITÉ · sicurezza", col:"#1f7a3a", s:[
    "Radio accesa, alta potenza",
    "Annuncio DSC di sicurezza a tutte le navi",
    "Canale 16 (o canale indicato): SÉCURITÉ ×3 · All stations ×3 · This is ×3 · Position · il pericolo o l'avviso · Out"]},
  { t:"MAYDAY RELAY · solo a voce", col:"#9c1d17", s:[
    "Aspetta circa 5 minuti: la Guardia Costiera ha confermato?",
    "Se no: MAYDAY RELAY ×3 · stazione costiera o All stations ×3 · This is ×3 · il messaggio della barca in pericolo"]},
  { t:"Falso allarme DSC", col:"#3d5566", s:[
    "Spegni subito la radio",
    "Riaccendi, canale 16, alta potenza",
    "All stations ×3 · This is ×3 · Cancel my distress alert · I say again, cancel my distress alert · Out",
    "Resta in ascolto sul 16"]},
  { t:"Checklist finale", col:"#0b4f6c", s:[
    "Ripeti a voce il Mayday completo; Pan Pan e Sécurité a memoria",
    "Canali: 16, 70, 6/8/72/77, 80, 13, 67, 11/12/14",
    "Fonetico e numeri cifra per cifra",
    "Formula portata: 3 × √h",
    "Falso allarme: spegni subito, riaccendi sul 16, cancella a voce",
    "In aula: ascolta prima di trasmettere; priorità giusta, procedura giusta, frasi brevi; non bloccarti su una parola"]}
];

return { chapters, study, phonetic, digits, channels, prowords, glossary, mids, quiz, procedures, which, scenarios, selfCheck, cards };
})();
