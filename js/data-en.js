/* App content in English, from «Marine Radio Made Easy» by Piero Moschetta.
   Same structure and order as data.js (quiz ids match, so progress is shared between the two languages).
   k = the Italian heading of the block, used to find its picture. */
window.DATA_EN = (() => {

const chapters = [
  { n: 1, t: "Licences and rules", s: "Who regulates the radio, station licence, call sign, SRC certificate" },
  { n: 2, t: "How VHF works", s: "Bands, waves, range, power, capture effect, classes" },
  { n: 3, t: "Using the radio", s: "Set-up, phonetic alphabet, channels, prowords, routine calls" },
  { n: 4, t: "GMDSS part 1", s: "GMDSS in brief, DSC and MMSI" },
  { n: 5, t: "Call types and DSC Routine", s: "The hierarchy of calls, individual and group calls" },
  { n: 6, t: "Distress", s: "DSC alert, Mayday, radio silence, false alarm, Mayday relay" },
  { n: 7, t: "Urgency and Safety", s: "Pan Pan, Sécurité and choosing the procedure" },
  { n: 8, t: "GMDSS part 2", s: "GMDSS areas, EPIRB, PLB, SART, NAVTEX, AIS, rescue" }
];

const study = {
  1: [
    { h: "Who regulates the ship's radio", k: "Chi regola la radio di bordo", p: [
      "ITU (International Telecommunication Union): the United Nations agency that sets the international VHF channels and the technical operation of the GMDSS.",
      "IMO (International Maritime Organization): the United Nations agency for the safety of navigation; it writes and updates SOLAS.",
      "In every country, three bodies: the radio authority (licence, call sign and MMSI), the Coastguard / MRCC (24-hour watch and rescue) and the training provider (SRC course and exam).",
      "Example, United Kingdom: Ofcom issues licences, call signs and MMSIs; HM Coastguard runs the rescue service; the RYA trains and issues the SRC."
    ], box: [
      { tag: "The international convention", t: "SOLAS", s: "Safety Of Life At Sea", col: "#1d4e89",
        intro: "The international convention on the safety of ships, born after the Titanic (1914); today the 1974 version applies, continually updated.",
        p: ["The IMO writes and updates it.",
            "The States that sign it enforce it through their maritime authorities and Coastguards.",
            "Chapter IV requires radio and GMDSS on SOLAS ships. Non-commercial pleasure craft are exempt, but the IMO encourages them to take part in the GMDSS."] }
    ]},
    { h: "What you need on board", k: "A bordo servono tre cose", p: [
      "An approved radio (VHF-DSC Class D, type-approved in your country).",
      "The ship station licence: it belongs to the boat and gives it a call sign and an MMSI.",
      "The operator certificate: the Short Range Certificate. It belongs to you.",
      "Classic mistake: confusing the licence with the certificate."
    ]},
    { h: "Ship station licence & operator certificate", docs: true, countries: true, p: [
      "Every country has its own radio authority, its own forms and its own fees: the procedures at sea, on the other hand, are international everywhere.",
      "Always check the rules of your boat's flag state, and of every country on your route, on the official website.",
      "On a charter, ask the base for the boat's licence, call sign and MMSI at check-in, and take your original SRC with you."
    ]},
    { h: "Call sign and handheld radio", k: "Call sign e licenza portatile", p: [
      "The call sign is a unique code that identifies the boat and its radio station. On the radio: «Juliet – Mike Victor Yankee Quebec Eight».",
      "A fixed radio is covered by the boat's ship station licence and uses the boat's call sign and MMSI.",
      "A handheld depends on the country: a separate licence, the same licence as the boat, or none. UK: a DSC handheld needs its own Ship Portable Radio Licence; USA: one FCC licence marked portable covers it."
    ]},
    { h: "The SRC certificate", k: "Il certificato SRC", p: [
      "It is your «driving licence» for a marine VHF-DSC radio: valid for life, it goes with the person and is internationally recognised.",
      "Internationally it is the VHF-DSC Class D radio operator's certificate; some countries issue a national certificate of the same level.",
      "The radio must be used by the certificate holder, or under their direct supervision."
    ]},
    { h: "The 10 commandments: what you must never do", ol: true, p: [
      "Do not transmit without the authority of the master of the vessel.",
      "Do not transmit a false or misleading distress, urgency or safety signal.",
      "Do not transmit without identifying your vessel.",
      "Do not interfere with priority traffic (distress, urgency and safety).",
      "Do not broadcast, i.e. transmit without expecting a reply, except for distress, urgency and safety messages.",
      "Do not broadcast music.",
      "Do not make unnecessary transmissions.",
      "Do not use profane, indecent or obscene language.",
      "Do not use frequencies (channels) you are not authorised to use.",
      "Do not use a marine radio from shore to send messages that belong on a telephone, unless you are an authorised coast station."
    ], box: [
      { tag: "Remember", t: "Golden rules", col: "#1d4e89",
        p: ["Listen before you speak.", "Never occupy channel 16 without a reason.", "Never call without identifying yourself.", "Listening watch: at sea, keep the radio switched on to channel 16."] },
      { tag: "Notes", t: "Radio log", col: "#0b6e8a",
        intro: "The regulations require every ship with radio equipment to log the distress, urgency and safety messages sent or received. Pleasure craft have no formal obligation, but it is good practice to note important radio events and the daily position in the ship's log." },
      { tag: "Notes", t: "Secrecy", col: "#4f2a7d",
        intro: "Protect privacy. It is an offence to intercept, without authorisation, radio communications that are not intended for the general public." }
    ]}
  ],
  2: [
    { h: "Who uses VHF", k: "Chi usa la VHF", p: [
      "At sea (ship stations): ships, your boat, other boats, handheld radios, helicopters.",
      "On shore (coast stations): the Coastguard and rescue centres (MRCC), VTS, marinas, yacht clubs."
    ]},
    { h: "Bands and frequencies", k: "Bande e frequenze", p: [
      "MF 300 kHz–3 MHz: SSB radio and NAVTEX, ground wave. LRC or GOC certificate.",
      "HF 3–30 MHz: long range, sky wave refracted by the ionosphere.",
      "VHF 30–300 MHz: marine radio at about 156–162 MHz, with DSC and AIS. SRC certificate.",
      "UHF: EPIRB at 406 MHz, GPS and Inmarsat around 1.5 GHz.",
      "SHF: radar and radar SART at 9 GHz."
    ]},
    { h: "How radio waves travel", k: "Come viaggiano le onde", p: [
      "VHF is «line of sight»: it travels almost in a straight line and does not follow the curve of the Earth.",
      "Beyond the radio horizon the signal does not arrive.",
      "With high pressure and a calm sea, VHF sometimes reaches much further than expected."
    ], box: [
      { tag: "Two ways of propagation", t: "MF and HF", col: "#1b6e36",
        p: ["<b>MF — ground wave</b> (surface wave): follows the Earth's surface by diffraction; used for NAVTEX.",
            "<b>HF — sky wave:</b> refracted by the ionosphere and returned to Earth far from the transmitter: very long range."] },
      { tag: "Remember", t: "We work on the VHF band", col: "#b85d00",
        intro: "The definition is <b>«line of sight»</b>: it travels almost in a straight line and does not follow the curve of the Earth. Your VHF radio works at about <b>156–162 MHz</b>." }
    ]},
    { h: "Range: 3 × √h", k: "La portata: 3 × √h", p: [
      "Radio horizon in nautical miles = 3 × √(antenna height in metres).",
      "Two stations can talk if their horizons meet: add the two horizons up.",
      "Examples: handheld 1 m = 3 nm; motor boat 4 m = 6 nm; sailing boat 16 m = 12 nm; coast station 100 m = 30 nm.",
      "These are maximum limits: a heeling boat, hills and low power reduce the range."
    ], calc: true },
    { h: "Power and the capture effect", k: "Potenza e capture effect", p: [
      "Low power 1 W: port, marina, nearby boats. High power 25 W: distress, urgency, safety.",
      "Capture effect: if two stations transmit on the same channel, you hear only the stronger one.",
      "Risk: a Mayday from a 5 W handheld can be blotted out by a station transmitting at 25 W."
    ]},
    { h: "What reduces the range", p: [
      "The radio horizon, linked to the antenna height.",
      "Antenna position: masts, sails and structures shield the signal.",
      "Obstacles: headlands and buildings. Going from 1 W to 25 W does not get past physical obstacles.",
      "Damaged, overlong or corroded cables and connectors.",
      "A flat battery: the power drops or the radio switches off."
    ]},
    { h: "Antenna and battery", k: "Antenna e batteria", p: [
      "Sailing boat: 3 dBi wide-beam antenna, keeps the signal even when the boat heels.",
      "Motor boat: 6 dBi narrow-beam antenna, reaches further with the hull upright.",
      "Only marine coaxial cable: short, undamaged, clean connectors.",
      "Check the charge before you leave and use 1 W in port."
    ]},
    { h: "The classes of VHF-DSC radio", k: "Le classi delle radio VHF-DSC", p: [
      "Class A: SOLAS ships, all DSC functions, dedicated receiver on channel 70.",
      "Class B: non-SOLAS ships with a GMDSS installation.",
      "Class D: pleasure craft. Distress, Urgency and Safety to all ships, individual call. The Distress Relay can only be received: to transmit one you speak by voice.",
      "Class E: MF/HF. Class H: VHF-DSC handhelds. Class C: withdrawn.",
      "For the SRC exam, Class D is what counts."
    ]}
  ],
  3: [
    { h: "Setting up the radio", k: "Il set-up della radio", ol: true, p: [
      "<b>Power on</b>: switch the radio on before anything else.",
      "<b>Volume</b>: set it, with the squelch open, clearly audible over engine and wind.",
      "<b>Squelch</b>: raise it just until the hiss disappears. Too much squelch cuts out weak signals.",
      "<b>Power</b> (H/L): 1 W (Low) in port; 25 W (High) at sea or in an emergency.",
      "<b>Channel</b>: change channel with ▲▼; the 16 key takes you back to 16, your listening watch.",
      "<b>Microphone and PTT</b>: 2–5 cm from your mouth; press the PTT and speak clearly, without shouting.",
      "<b>DSC position</b>: check that GPS, lat/long and UTC time are active.",
      "<b>Dual Watch</b> (DW): you listen to channel 16 and one other channel together."
    ], box: [
      { tag: "DSC Setup", t: "MMSI code", col: "#d7261e",
        intro: "Enter the DSC Setup menu and key in your 9-digit MMSI. <b>Warning:</b> you can enter it only once; a mistake needs service assistance." }
    ]},
    { h: "Phonetic alphabet and numbers", phon: true, p: [
      "Each digit is said on its own: 16 = One Six, never «sixteen».",
      "Juliett is spelt with two t's, so that French speakers pronounce the final t."
    ]},
    { h: "Your position", k: "La posizione", p: [
      "Coordinates in degrees, minutes and tenths of a minute: 50°13.24′N = «Five zero degrees, one three decimal two four minutes, North».",
      "Latitude uses two digits for the degrees, longitude three: 005°17.42′W = «Zero zero five degrees…».",
      "«Decimal» is the decimal point.",
      "Or bearing and distance from a known point: always «from» the point, true bearing. E.g. «180 degrees true from Plymouth Lighthouse, 1 mile»."
    ]},
    { h: "The channels", k: "I canali", chan: true, p: [
      "The radio shows channel numbers, not frequencies. Same channel = same frequency = you can talk to each other.",
      "International marine channels: 1–28 and 60–88, the same all over the world (ITU, Appendix 18).",
      "Simplex: one frequency, one person talks at a time (e.g. 16, 72). Duplex: two frequencies, typical ship-to-shore.",
      "You cannot guess the channel of the VTS, the marina or the local Coastguard: read it in the Pilot Book."
    ], box: [
      { tag: "Changes from country to country", t: "Example: United Kingdom", flag: "gb", col: "#1d4e89",
        p: ["<b>67</b>: small craft safety, HM Coastguard working channel.",
            "<b>62 · 63 · 64</b>: HM Coastguard MSI broadcasts.",
            "<b>80</b>: marinas, duplex: two boats cannot talk on this channel.",
            "<b>M (37) · M2</b>: private channels of marinas and clubs."] },
      { tag: "Official list", t: "ITU Radio Regulations", col: "#0b6e8a",
        intro: "The full list of marine VHF channels is in Appendix 18 of the ITU Radio Regulations (search the itu.int site for «Appendix 18 Radio Regulations»). Before you sail, check the national channels of the country you are in." }
    ]},
    { h: "Prowords", pw: true, p: [
      "«Over and out» does not exist: either Over, or Out.",
      "In maritime English «Repeat» is «Say again». No «I copy» or «Roger»."
    ]},
    { h: "Routine call on channel 16", k: "Routine call", p: [
      "Select channel 16, on low power (1 W).",
      "Call: the other station's name (up to three times), «this is», your name (up to three times), «Over».",
      "The station answering proposes a working channel; the caller repeats it. Then you both switch to it and leave 16 free.",
      "Keep the message as short as possible; identify yourself in every transmission; end with «Out».",
      "No answer? Check channel, volume, squelch and power; listen; try again after a pause.",
      "Not sure they are calling you? «Station calling, this is … Say again your identity, over.»"
    ], box: [
      { tag: "Ship to ship · channels 06, 08, 72, 77", t: "Dialogue between two boats", col: "#1d4e89", d: [["SPY", "Hideaway, Hideaway this is Spy, Spy. Over."], ["HIDEAWAY", "Spy, this is Hideaway. Go to channel seven two. Over."], ["SPY", "Hideaway, Spy. Going to channel seven two."], ["", "16 → 72"], ["HIDEAWAY", "Spy, this is Hideaway on seven two. Over."], ["SPY", "Hideaway, Spy, what is your present position? Over."], ["HIDEAWAY", "Spy, Hideaway, we are approximately one mile south east of Brambleby Point. Over."], ["SPY", "Hideaway, Spy, where are you spending the night? Over."], ["HIDEAWAY", "Spy, Hideaway, we are going to anchor at Cutter Cove. Over."], ["SPY", "Hideaway, Spy, may we raft up alongside you? Over."], ["HIDEAWAY", "Spy, Hideaway. With pleasure. See you there. Out."]] },
      { tag: "Marina · channel from the Pilot Book", t: "Berthing request", col: "#0b6e8a", d: [["HIDEAWAY", "Haven Marina, this is Hideaway, over."], ["MARINA", "Hideaway, this is Haven Marina. Go ahead, over."], ["HIDEAWAY", "Haven Marina, this is Hideaway, a 12-metre yacht, four persons. Request a berth tonight, ETA 1500, over."], ["MARINA", "Hideaway, this is Haven Marina. Berth C14 (Charlie one four), port side. Out."]],
        intro: "Call the marina by voice, on its own channel: each marina has its own, given in the Pilot Book and on the marina's website." },
      { tag: "Radio check", t: "Radio check", col: "#1b6e36", d: [["HIDEAWAY", "Haven Marina, this is Hideaway. Radio check, over."], ["MARINA", "Hideaway, this is Haven Marina. Received loud and clear."], ["HIDEAWAY", "Out."]],
        intro: "Ask a marina or another boat, not the Coastguard." },
      { tag: "Port traffic (VTS) · channels 11, 12, 14", t: "Entering port", col: "#4f2a7d", d: [["HIDEAWAY", "Bayport Harbour Control, this is Hideaway, over."], ["VTS", "Hideaway, this is Bayport Harbour Control. Go ahead, over."], ["HIDEAWAY", "Hideaway is a 12-metre yacht inbound, request permission to enter, over."], ["VTS", "Hideaway, this is Bayport Harbour Control. Permission granted. Use the Small Boat Channel on port side of the main entrance. Out."]],
        intro: "The VTS channel is in the Pilot Book, under the entry for the port. Example: Bayport Harbour Control, channel 11." },
      { tag: "Ship traffic · channel 13", t: "Bridge to bridge", col: "#b85d00", d: [["HIDEAWAY", "Large ship ahead, this is yacht Hideaway. I intend to pass astern of you, over."], ["SHIP", "Yacht Hideaway, this is the large ship ahead. Received. Pass astern of me, I am keeping my course. Over."], ["HIDEAWAY", "Passing astern of you, Hideaway. Thank you. Out."]],
        intro: "Channel 13 is for agreements between ships on the safety of navigation." },
      { tag: "The night that changed the sea", t: "Titanic, 1912", col: "#d7261e",
        intro: "The Carpathia, 58 miles away, still had her operator at the headphones: she heard the SOS and saved about 700 people. The Californian, a few miles away, had switched her radio off. <b>The lesson:</b> a radio that is switched off saves nobody; at sea always keep a listening watch on 16." }
    ]}
  ],
  4: [
    { h: "GMDSS in brief", k: "GMDSS in breve", p: [
      "Global Maritime Distress and Safety System: the worldwide system linking boats, satellites, the Coastguard and rescue services, introduced by the IMO at the end of the 1980s.",
      "Purpose: to give every ship at least two independent ways of sending and receiving a distress call, for example a VHF-DSC radio and a 406 EPIRB."
    ]},
    { h: "DSC: Digital Selective Calling", k: "DSC: Digital Selective Calling", p: [
      "You call one particular station (a boat, a coast station or a group) through its MMSI.",
      "You raise the Distress alarm with one button: the message carries MMSI, GPS position and nature of distress.",
      "After the digital call you move to voice on the channel given.",
      "All DSC calls travel on channel 70, which the radio monitors in the background: never use it for voice.",
      "Typical route: MENU → DSC CALL → call type → ENT (menus vary from radio to radio)."
    ]},
    { h: "MMSI: Maritime Mobile Service Identity", k: "MMSI: Maritime Mobile Service Identity", mmsi: true, p: [
      "9 digits, the boat's «telephone number», assigned by the flag state and registered with the ITU.",
      "The first three digits (MID, Maritime Identification Digits) show the country: 232–235 United Kingdom, 247 Italy, 366–369 USA.",
      "Boat: MID + 6 digits. Group: 0 + MID. Coast station: 00 + MID (for example 002320011).",
      "DSC handheld: its own number or the same as the fixed radio, depending on your national authority (UK: 2359xxxxx).",
      "On many Class D radios your own MMSI can be entered only once. To look up an MMSI: the ITU MARS database."
   
    ], box: [
      { tag: "MID", t: "MMSI numbers", col: "#1d4e89",
        intro: "MID = Maritime Identification Digits: the first three digits of an MMSI. They identify the country of the flag (ITU list of MIDs).",
        p: ["<b>Boat</b><br><span class=\"mmd\">M I D X X X X X X</span>", "<b>Group of boats</b><br><span class=\"mmd\">0 M I D X X X X X</span>", "<b>Coast station</b><br><span class=\"mmd\">0 0 M I D X X X X</span>", "<b>DSC handheld</b><br><span class=\"mmd\">M I D X X X X X X</span><br>(own number or the same as the fixed radio, depending on your national authority)"] },
      { tag: "Warning", t: "Entered only once", col: "#d7261e",
        intro: "On many Class D radios your own MMSI can be entered only once; to correct or reset it you may need the supplier." },
      { tag: "Did you know?", t: "Looking up an MMSI in the MARS database", col: "#0b6e8a",
        intro: "The ITU publishes the MARS database (Maritime mobile Access and Retrieval System): open the page itu.int/en/ITU-R/terrestrial/mars and search for the station by MMSI, name or call sign." }
    ]}
  ],
  5: [
    { h: "The hierarchy of calls", k: "La gerarchia delle chiamate", p: [
      "Every call is made in two actions: first the digital signal (DSC, on 70, nobody speaks), then the voice message (on 16 or on the working channel).",
      "Each DSC call has its own voice word: see the table below."
    ], box: [
      { tag: "DSC → VOICE", t: "What you send, what you say", col: "#0f2a44", rows: [["DISTRESS", "MAYDAY", "Grave and imminent danger", "#d7261e"], ["URGENCY · all ships", "PAN PAN", "Urgent message about a person or the boat", "#1c7ed6"], ["SAFETY · all ships", "SÉCURITÉ", "Navigation safety or weather", "#c99700"], ["INDIVIDUAL · GROUP", "ROUTINE", "All other calls", "#2b8a3e"]] },
      { tag: "Priority", t: "Distress > Urgency > Safety > Routine", col: "#d7261e", steps: ["Distress", "Urgency", "Safety", "Routine"],
        intro: "<b>Wrong priority, wrong procedure.</b>" }
    ]},
    { h: "Routine individual call with DSC", k: "Chiamata individuale di routine con DSC", p: [
      "MENU → DSC CALL → INDIVIDUAL.",
      "Choose the boat from the directory or key in its MMSI; type of call ROUTINE; propose the working channel.",
      "Send: the other radio accepts (acknowledgement) and both radios move by themselves to the chosen channel.",
      "By voice: «Spy, this is Hideaway on channel 72, over.»",
      "Advantages: a targeted alert that rings even without a voice watch on 16; less traffic on the distress channel."
    ]},
    { h: "Group call", k: "Chiamata di gruppo", p: [
      "One DSC call to several boats at once, with a single message, through a group MMSI (it starts with 0), the same in every radio.",
      "Only the radios in the group ring: other boats hear nothing.",
      "MENU → DSC CALL → GROUP → group MMSI → ROUTINE → ENT.",
      "Ask for a group MMSI from the authority that assigns MMSIs (UK: Ofcom, «Group MMSI request»).",
      "Routine only: for danger use DISTRESS."
    ]}
  ],
  6: [
    { h: "What is Distress?", k: "Cos'è il Distress", p: [
      "Key words: <b>grave and imminent danger</b>, <b>requires immediate assistance</b>.",
      "The sequence is always: 1 DSC alert (red button), 2 MAYDAY by voice on 16."
    ], lead: { tag: "The definition", t: "Distress", col: "#d7261e", q: "«A ship, aircraft or other vehicle, or a person, is threatened by grave and imminent danger and requires immediate assistance.»", qs: "" } },
    { h: "How to send the DSC alert", k: "Come inviare l'allerta DSC", p: [
      "Radio on → choose the nature of distress → lift the cover → hold DISTRESS down for about 5 seconds.",
      "The alert carries MMSI, position, time and type of distress."
    ], box: [
      { tag: "DSC MENU", t: "Nature of Distress: the menu choices", col: "#d7261e",
        intro: "In the DSC Menu, before pressing DISTRESS, choose the nature of the danger. The entries may vary slightly from radio to radio.",
        tb: [["Fire", "Fire or explosion on board"], ["Flooding", "Water coming in, a hole in the hull"], ["Collision", "Collision with a vessel or object"], ["Grounding", "Running aground, touching bottom"], ["Capsizing", "The vessel has turned over"], ["Sinking", "The vessel is going down"], ["Adrift", "Drifting without control"], ["Abandoning ship", "Crew leaving the vessel"], ["Piracy", "Attack by pirates"], ["MOB", "Man overboard: a person has fallen into the water"]], th: ["DISTRESS · the nature", "Meaning"] },
      { tag: "If in doubt", t: "Undesignated distress", col: "#b85d00",
        intro: "If you are in doubt or have no time, do not waste seconds choosing: press and hold DISTRESS for about 5 seconds. It goes out as an Undesignated distress, and then you explain everything by voice in the Mayday." }
    ]},
    { h: "The Mayday by voice: MIRPDANIO", k: "Il Mayday a voce: MIRPDANIO", mirp: true, p: [
      "Channel 16, high power 25 W, slow and clear.",
      "M Mayday ×3 · I Identification: name ×3, call sign and MMSI · R Repetition: Mayday + name, call sign and MMSI · P Position · D Distress · A Assistance · N Number of persons · I other Information · O Over.",
      "Sending a false Mayday is an offence."
   
    ], box: [
      { tag: "Complete example", t: "A complete Mayday", col: "#d7261e", lt: [["M", "MAYDAY, MAYDAY, MAYDAY"], ["I", "This is HIDEAWAY, HIDEAWAY, HIDEAWAY<br>Call sign MNHT2 (Mike November Hotel Tango Two), MMSI 235899980 (two three five eight nine nine nine eight zero)"], ["R", "MAYDAY HIDEAWAY, MNHT2 (Mike November Hotel Tango Two), 235899980 (two three five eight nine nine nine eight zero)"], ["P", "Our position is 50°24.59′N 003°26.30′W (five zero degrees two four decimal five nine minutes north, zero zero three degrees two six decimal three zero minutes west)"], ["D", "We are sinking"], ["A", "We require immediate assistance"], ["N", "There are three persons on board"], ["I", "We have hit a submerged object"], ["O", "Over"]],
        intro: "<b>Learn it by heart and say it out loud.</b> In an emergency you do not improvise: you recite." },
      { tag: "Did you know?", t: "SOS does not mean «Save Our Ship»", col: "#0b6e8a",
        intro: "It is not an abbreviation of any phrase: it was chosen in 1906 because in Morse it is very simple (··· ––– ···). By voice you say Mayday." }
    ]},
    { h: "What happens next", k: "Cosa succede dopo", p: [
      "The DSC alert repeats itself until it is acknowledged.",
      "The Coastguard acknowledges by DSC and then by voice: «RECEIVED MAYDAY».",
      "It takes control, asks questions, sends help and probably imposes SEELONCE MAYDAY.",
      "You answer, stay on 16 and prepare the liferaft and EPIRB."
    ]},
    { h: "Radio silence", k: "Silenzio radio", p: [
      "On the distress channel, silence is automatic for anyone not involved.",
      "SEELONCE MAYDAY: silence imposed by the station controlling the distress traffic.",
      "SEELONCE FEENEE: end of silence, normal traffic allowed."
    ]},
    { h: "False alarm", k: "Falso allarme", p: [
      "1 Switch the radio off at once: you stop the automatic repetition.",
      "2 Switch on again, channel 16, high power.",
      "3 «All stations ×3, this is [name ×3], call sign, MMSI. Cancel my distress alert. I say again, cancel my distress alert. Sent in error at [time]. Out.»"
    ]},
    { h: "Mayday relay", k: "Mayday relay", p: [
      "You hear a Mayday: listen, write it down and tell the skipper.",
      "If the Coastguard acknowledges: listen and stay available.",
      "If not: wait about 5 minutes, then send a MAYDAY RELAY by voice.",
      "With Class D the relay is by voice only: there is no DSC Relay function.",
      "It also applies to something you see, for example a flare, with an approximate position.",
      "Pass on only what you heard: do not make anything up."
   
    ], box: [
      { tag: "DSC MENU · Class D", t: "The relay is by voice only", col: "#1b6e36",
        fig: ["relay-menu", "Classe D: la funzione DISTRESS RELAY non c'è. MAYDAY RELAY solo a voce, canale 16, alta potenza", "Class D: no DISTRESS RELAY function. MAYDAY RELAY by voice only, channel 16, high power"],
        p: ["<b>Mayday Relay</b>: a «radio bridge», used when you receive a distress call that has not reached the Coastguard. Wait about 5 minutes.",
            "<b>Sighting a flare</b>: most likely there is no message to relay: send a Mayday Relay with your position and the bearing of the flare, without waiting 5 minutes."] },
      { tag: "Complete example", t: "Mayday relay", col: "#d7261e", lt: [["", "MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY"], ["", "ALL STATIONS, ALL STATIONS, ALL STATIONS"], ["", "This is SPY, SPY, SPY, call sign 2NJY (Two November Juliett Yankee), MMSI 235899987 (two three five eight nine nine nine eight seven)"], ["", "MAYDAY motor yacht JAZZ, call sign 2VCX3 (Two Victor Charlie X-ray Three), MMSI 234000679 (two three four zero zero zero six seven nine)"], ["", "Position 50°12.42′N 002°15.73′W (five zero degrees one two decimal four two minutes north, zero zero two degrees one five decimal seven three minutes west)"], ["", "Sinking, require immediate assistance"], ["", "Three persons on board, liferaft launched"], ["", "Over"]] }
    ]}
  ],
  7: [
    { h: "DSC «All Ships»: the same procedure for both", k: "DSC «All Ships»: stessa procedura per entrambe", lead: {"tag": "The definition", "t": "Urgency: PAN PAN", "col": "#1c7ed6", "q": "Pan Pan is the urgency radio signal that indicates a serious situation concerning the safety of the vessel or of those on board, but without grave and imminent danger requiring immediate assistance as a Mayday does.", "qs": ""}, p: [
      "Radio on, high power → MENU → DSC CALL → ALL SHIPS → URGENCY or SAFETY → ENT.",
      "Then channel 16 and the voice message: PAN PAN ×3 or SÉCURITÉ ×3."
    ]},
    { h: "Urgency: PAN PAN", lead: { tag: "The definition", t: "Urgency: PAN PAN", col: "#1c7ed6", q: "Pan Pan is the urgency radio signal that indicates a serious situation concerning the safety of the vessel or of those on board, but without grave and imminent danger requiring immediate assistance as a Mayday does.", qs: "" }, p: [
      "A serious situation for the safety of the vessel or of a person on board, but no grave and imminent danger.",
      "PAN PAN ×3 · All stations ×3 · This is ×3 · call sign and MMSI · Position · nature and help required · persons on board · Over.",
      "Stay on the channel given; move only if the coast station asks you to.",
      "Medical advice: a PAN PAN addressed to the specific coast station, not to all ships; it will move you to a working channel (e.g. 67)."
   
    ], box: [
      { tag: "Example · engine failure", t: "PAN PAN message", col: "#1c7ed6", lt: [["", "PAN PAN, PAN PAN, PAN PAN"], ["", "All ships, all ships, all ships"], ["", "This is HIDEAWAY, HIDEAWAY, HIDEAWAY"], ["", "Call sign MYFT7 (Mike Yankee Foxtrot Tango Seven), MMSI 235059834 (two three five zero five nine eight three four)"], ["", "Position 50°24.59′N 003°26.30′W (five zero degrees two four decimal five nine minutes north, zero zero three degrees two six decimal three zero minutes west)"], ["", "We have an engine problem and we require a tow"], ["", "Four persons on board"], ["", "We are a 12-metre sailing yacht"], ["", "Over"]],
        intro: "After the DSC Urgency announcement (ALL SHIPS) comes the voice message on 16, addressed to All ships." },
      { tag: "Medical advice", t: "Medical advice request", col: "#0b6e8a", lt: [["", "PAN PAN, PAN PAN, PAN PAN"], ["", "Bayport Coastguard, Bayport Coastguard, Bayport Coastguard"], ["", "This is LUCY FIVE, LUCY FIVE, LUCY FIVE"], ["", "Call sign MGL24 (Mike Golf Lima Two Four), MMSI 235012345 (two three five zero one two three four five)"], ["", "Position one mile south of Bayport"], ["", "I require medical advice"], ["", "One person on board with a broken leg"], ["", "Over"]],
        intro: "PAN PAN addressed to the specific coast station, not to all stations: it will move you to a working channel." }
    ]},
    { h: "Safety: SÉCURITÉ", k: "Sicurezza: SÉCURITÉ", lead: { tag: "The definition", t: "Safety: SÉCURITÉ", col: "#9a7400", q: "Sécurité is the international safety radio signal: it announces that an important message about the safety of navigation or important weather warnings is about to be transmitted.", qs: "" }, p: [
      "It announces an important message about the safety of navigation or a weather warning.",
      "SÉCURITÉ ×3 · All stations ×3 · This is ×3 · (call sign, MMSI) · Position · the danger or the warning · Out.",
      "It ends with OUT, not OVER: you do not expect a reply.",
      "A coast station's MMSI starts with 00 (e.g. 002320011)."
   
    ], box: [
      { tag: "Example · from the Coastguard", t: "SÉCURITÉ · gale warning", col: "#9a7400", lt: [["", "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ"], ["", "All stations, all stations, all stations"], ["", "This is BAYPORT COASTGUARD, BAYPORT COASTGUARD, BAYPORT COASTGUARD"], ["", "Gale warning"], ["", "Southwesterly gale force eight expected in sea areas Bayport and Westhaven within the next six hours"], ["", "Out"]],
        intro: "First comes the DSC announcement from the coast station: its MMSI begins with 00 (00 + MID + station digits)." },
      { tag: "Example · from a boat", t: "SÉCURITÉ · sighting", col: "#b85d00", lt: [["", "SÉCURITÉ, SÉCURITÉ, SÉCURITÉ"], ["", "All stations, all stations, all stations"], ["", "This is MY SEAGULL, MY SEAGULL, MY SEAGULL"], ["", "Call sign HBY37, MMSI 269123012"], ["", "In position 50°12.3′N 003°45.9′W"], ["", "Time 1245 UT"], ["", "Drifting green container marked TR567"], ["", "Ships in the vicinity, keep a sharp lookout"], ["", "Out"]],
        intro: "A drifting container is a hazard to navigation: it must be reported with a SÉCURITÉ message." },
      { tag: "Careful", t: "OUT, not OVER", col: "#d7261e",
        intro: "A SÉCURITÉ ends with OUT and not with OVER: you do not wait for any reply." }
    ]},
    { h: "The four types of call", k: "I quattro tipi di chiamata", p: [
      "DISTRESS: grave and imminent danger, immediate assistance needed.",
      "URGENCY: an urgent message about the safety of a vessel or a person, no immediate assistance.",
      "SAFETY: gale and navigational warnings, safety information.",
      "ROUTINE: ship to ship on a working channel.",
      "In the exam, first classify the situation, then choose the word."
    ]}
  ],
  8: [
    { h: "The 4 GMDSS areas", k: "Le 4 aree GMDSS", p: [
      "A1: VHF-DSC coverage of at least one coast station, about 20 miles.",
      "A2: beyond A1, MF-DSC coverage, about 100–150 miles.",
      "A3: beyond A1/A2, Inmarsat satellite coverage between 70°N and 70°S.",
      "A4: the polar areas, beyond 70°N and 70°S (MF/HF-DSC, Iridium).",
      "Coastal cruising is almost always in A1."
    ], box: [{"tag": "GMDSS", "t": "What is the GMDSS?", "col": "#1d4e89", "p": ["Global Maritime Distress and Safety System: the international maritime safety and rescue system.", "It uses a range of automated radio and satellite technologies.", "In an emergency it sends alerts and geographic coordinates to the rescue centres."]}, {"tag": "The areas", "t": "Coverage, range and equipment", "col": "#0b6e8a", "tbl": {"h": ["Area", "Coverage", "Range", "Typical equipment"], "r": [["A1", "VHF-DSC coverage of at least one coast station", "about 20 miles", "VHF-DSC"], ["A2", "Beyond A1, coastal MF-DSC coverage", "about 100–150 miles", "MF-DSC"], ["A3", "Beyond A1/A2, satellite coverage", "beyond A2, between 70°N and 70°S", "Inmarsat satellite"], ["A4", "Outside A1, A2 and A3: essentially the polar areas", "beyond 70°N and 70°S", "MF/HF-DSC, Iridium"]]}, "intro": "For coastal cruising you are almost always in A1: VHF-DSC, EPIRB and common sense."}, {"tag": "Note", "t": "The sea areas in practice", "col": "#1d4e89", "p": ["The areas are defined by the IMO. Each country declares which of its coastal waters are A1 (VHF-DSC) and A2 (MF-DSC).", "Outside A1 the radio range is much shorter than the area: always check what your own coast stations actually cover.", "The equipment you must carry depends on your flag state, the type of vessel and the area where you sail: check the rules of your own national authority."]}, {"tag": "Did you know?", "t": "A2 areas exist in the Mediterranean too", "col": "#9a7400", "intro": "Even in a sea full of coast stations, some stretches between distant islands or along certain sea routes are outside continuous VHF coverage. There the authorities may declare an A2 area (MF-DSC). Check what your own authority has declared for the waters where you sail."}]},
    { h: "Equipment on pleasure craft", p: [
      "The equipment you must carry depends on your flag state, the type of vessel and the area where you sail: check the rules of your national authority.",
      "United Kingdom: a pleasure vessel has no general obligation; VHF and EPIRB/PLB are recommended.",
      "Ships over 300 GT or carrying 13 or more passengers: full GMDSS equipment (SOLAS)."
    ], box: [{"tag": "Commercial vessels", "t": "Who must carry what", "col": "#1d4e89", "tbl": {"h": ["Type of ship", "Equipment rule"], "r": [["Ships of 300 GT and over and passenger ships (13 or more passengers)", "International SOLAS requirement: full GMDSS equipment for the sea area, as in the list below"], ["Smaller commercial vessels / charter", "Radio equipment (VHF, VHF-DSC, EPIRB) set by the rules of the flag state, according to the vessel category and the area of operation"]]}}, {"tag": "Over 300 GT or 13+ passengers", "t": "The GMDSS equipment", "col": "#0f2a44", "fig": ["gmdss-ship", "The 7 GMDSS devices on board a ship: the numbers match the list", "The 7 GMDSS devices on board a ship: the numbers match the list"], "o": ["<b>VHF DSC radio (Class A)</b>: the heart of bridge communications", "<b>406 MHz EPIRB</b>: satellite emergency beacon", "<b>Radar</b>: sees other ships and the coast", "<b>SART</b>: answers the rescuers' radar", "<b>NAVTEX</b>: receives written safety warnings", "<b>Waterproof handheld VHF</b>: stays with you in the liferaft", "<b>AIS</b>: transmits name, course and position"]}]},
    { h: "EPIRB", k: "EPIRB", p: [
      "Emergency Position Indicating Radio Beacon: 406 MHz to the Cospas-Sarsat satellites.",
      "Parts: antenna, strobe light, GPS, manual activation, test button, battery (at least 48 hours), sea switch, lanyard.",
      "Category 1 (float-free): in its bracket at the stern, it frees itself and switches on at 2–4 m depth.",
      "Category 2 (manual): within reach, near the chart table, an exit or in the liferaft.",
      "Test it at least once a season; the battery lasts about 5 years.",
      "False alarm: switch it off at once, call the Coastguard and explain the mistake."
    ], box: [{"tag": "What it looks like", "t": "The parts of an EPIRB", "col": "#e8590c", "tb": [["Antenna", "Transmits the 406 MHz signal to the satellites"], ["Strobe light", "Flashes so it can be seen at night"], ["GPS", "Lets rescuers set out quickly"], ["Manual activation", "You lift the cover and press the button"], ["Test button", "Checks that it is ready"], ["Internal battery", "At least 48 hours of transmission"], ["Sea switch", "Activates automatically in water"], ["Lanyard", "Tie it to the liferaft or the boat"]], "th": ["Part", "What it is for"]}, {"tag": "The two categories", "t": "Category 1 and Category 2", "col": "#1d4e89", "fig": ["epirb-cat", "Category 1 (float-free): it frees itself and switches on at 2–4 m", "Category 1 (float-free): it frees itself and switches on at 2–4 m"], "p": ["<b>Category 1 (float-free)</b>: kept aft in its bracket; it releases and activates automatically at 2–4 m depth.", "<b>Category 2 (manual)</b>: manual activation only; keep it in view and within reach, near the chart table or an emergency exit, or in the liferaft."], "fig2": ["epirb-man", "Category 2: keep it within reach, activate it yourself and tie it to the liferaft", "Category 2: keep it within reach, activate it yourself and tie it to the liferaft"]}, {"tag": "Activate, maintain, false alarm", "t": "How to use it", "col": "#d7261e", "fig": ["epirb-amf", "Activate, maintain, false alarm", "Activate, maintain, false alarm"], "p": ["<b>Test</b>: at least once a season, according to the manufacturer.", "<b>Battery</b>: lasts about 5 years.", "<b>Signal duration</b>: at least 48 hours.", "<b>False alarm</b>: switch it off at once and tell the Coastguard, explaining the mistake."]}, {"tag": "False EPIRB alarm · call on channel 16", "t": "Example", "col": "#0f2a44", "d": [["HIDEAWAY", "Bayport Coastguard, this is Hideaway, call sign MNHT2, MMSI 235899980, over."], ["BAYPORT COASTGUARD", "Hideaway, go ahead, over."], ["HIDEAWAY", "My EPIRB was activated by mistake at 1020 UT. No emergency. EPIRB switched off, over."], ["BAYPORT COASTGUARD", "Understood: false alarm, no assistance required. Out."]]}]},
    { h: "Registering the EPIRB", k: "Registrare l'EPIRB", p: [
      "The Hex ID (15 characters, digits and letters A–F) is on the label and is transmitted with the position.",
      "Register it before you sail: UK Beacon Registry, NOAA in the USA, elsewhere your national beacon registry.",
      "The EPIRB's MMSI is the boat's: you cannot move it to another boat.",
      "Without registration the alert still arrives, but identification is slow."
    ], box: [{"tag": "MMSI: linked to the boat", "t": "You cannot move the EPIRB from one boat to another!", "col": "#d7261e", "p": ["The MMSI number is assigned to the boat together with the ship station licence, not to the person.", "The EPIRB's MMSI is the same as the radio station's and is shown on the licence."]}, {"tag": "Where to register", "t": "The registries", "col": "#1d4e89", "tbl": {"h": ["", "United Kingdom", "United States", "Elsewhere"], "r": [["Where to register", "UK Beacon Registry (HM Coastguard / MCA)", "NOAA beacon registry (online)", "Your national beacon registry: ask the authority that issues your radio licence"], ["What you need", "Hex ID, boat, MMSI and contacts", "Hex ID, boat, MMSI and contacts", "Hex ID, boat, MMSI and contacts"], ["If things change", "Update the details. Do not move the EPIRB to another boat", "Update the details when you sell the boat or change phone", "Update the details when you sell the boat or change phone"]]}}]},
    { h: "PLB", k: "PLB", p: [
      "Personal Locator Beacon: you carry it on you; it works like an EPIRB but is smaller.",
      "406 MHz (Cospas-Sarsat) and 121.5 MHz; battery at least 24 hours.",
      "Registered to the person, not the boat. In the UK it goes on the Ship Portable Radio Licence."
    ], box: [{"tag": "What it looks like", "t": "The parts of a PLB", "col": "#e8590c", "tb": [["Antenna", "Pulled out before use; on some models it is built in"], ["Strobe light", "Flashes so it can be seen at night"], ["GPS", "Sends the position to the rescuers"], ["Manual activation", "You lift the cover and press the button"], ["Test button", "Checks that it is ready"], ["Internal battery", "At least 24 hours of transmission"]], "th": ["Part", "What it is for"]}, {"tag": "Activate, maintain, false alarm", "t": "How to use it", "col": "#d7261e", "fig": ["plb-amf", "PLB: activate, maintain, false alarm", "PLB: activate, maintain, false alarm"], "p": ["<b>Test</b>: with the test button, according to the manufacturer.", "<b>Battery</b>: lasts about 5 years: check the expiry date.", "<b>Signal duration</b>: at least 24 hours.", "<b>False alarm</b>: switch it off at once and tell the Coastguard, explaining the mistake."]}, {"tag": "Registration", "t": "The PLB is registered to the person", "col": "#1d4e89", "intro": "The Hex ID (15 characters, on the label) is linked to the owner, not to the boat.", "tbl": {"h": ["", "United Kingdom", "United States", "Elsewhere"], "r": [["Where to register", "UK Beacon Registry (HM Coastguard / MCA)", "NOAA beacon registry (online)", "Your national beacon registry"], ["What you need", "Hex ID, owner's details and the MMSI of the Ship Portable Radio Licence", "Hex ID, owner's details and emergency contacts", "Hex ID, owner's details and emergency contacts"], ["PLB identity", "PLB listed on the Ship Portable Radio Licence", "Identified by its Hex ID in the registry", "Often country code + serial number (Hex ID); some countries also use an MMSI"], ["If things change", "Update the details; tell the registry if you pass it on", "Update the details; tell the registry if you pass it on", "Update the details; tell the registry if you pass it on"]]}}, {"tag": "Did you know?", "t": "The EPIRB saves your life", "col": "#9a7400", "intro": "In 2023 the French sailing boat Le Chercheur was on passage from Saint Maarten to the Azores, with two adults and two children aged 5 and 8. More than 1,000 miles from Bermuda she began taking on water. With the EPIRB the Coastguard had her position at once and called the ships nearby: the merchant ship Overseas Santorini took all four on board."}]},
    { h: "SART", k: "SART", p: [
      "Radar SART: it answers when a radar beam (9 GHz) hits it.",
      "On the screen: 12 dots in a line, then arcs, then concentric circles as the rescuers get closer.",
      "Take it into the liferaft, switch it on, hold it at least 1 m above the sea and away from the radar reflector.",
      "It is seen at about 5 nm from a ship and 30 nm from a helicopter. Endurance: 96 hours on standby, then 8 hours transmitting.",
      "AIS-SART: transmits identity and position by AIS (161.975 and 162.025 MHz); identity starts with 970.",
      "Both meet the SART requirement; neither replaces the EPIRB.",
      "MOB AIS/DSC (identity 972): in the lifejacket, switches on in the water. Useful, but not a GMDSS device."
    ], box: [{"tag": "Radar SART", "t": "On the radar screen", "col": "#1d4e89", "fig": ["sart-radar", "On radar: 12 dots, then arcs, then circles", "On radar: 12 dots, then arcs, then circles"], "p": ["Responds with its own signal when a radar beam hits it.", "On the screen: up to 12 dots in a line.", "Rescue is getting closer: the dots become arcs.", "Very close to the survivor: concentric circles."]}, {"tag": "How to use it", "t": "SART", "col": "#e8590c", "o": ["Take it into the liferaft or survival craft", "Switch it on", "Hold it or mount it as high as possible, at least 1 m above the sea", "Keep it away from the radar reflector", "Check the indicator: it shows when a radar beam activates it"], "intro": "<b>Range</b>: about 5 nm from a ship and about 30 nm from a helicopter; the lower it is (for example inside the raft), the shorter the distance. <b>Endurance</b>: 96 hours on standby, then 8 hours transmitting; check the battery expiry date."}, {"tag": "Part of the GMDSS", "t": "AIS-SART", "col": "#1b6e36", "fig": ["ais-sart", "AIS-SART: in the raft, it activates and transmits, the ship sees it on the plotter", "AIS-SART: in the raft, it activates and transmits, the ship sees it on the plotter"], "tbl": {"h": ["", "Radar SART", "AIS-SART"], "r": [["Works with", "Ship's or aircraft's radar (3 cm)", "AIS receiver or plotter"], ["Signal", "Reply in the 9 GHz radar band", "AIS messages on 161.975 and 162.025 MHz"], ["Appears as", "Dots, then arcs, then circles", "Target symbol on the chart"], ["Position", "Bearing and distance from the radar", "GPS position in the message"], ["Identity", "None", "Number starting with 970"]]}, "intro": "<b>Remember</b>: both types meet the SART requirement. Neither replaces the EPIRB."}, {"tag": "Not GMDSS, but very useful", "t": "MOB AIS/DSC", "col": "#9a7400", "fig": ["mob", "MOB AIS/DSC in the lifejacket: it activates in water, you receive the alarm", "MOB AIS/DSC in the lifejacket: it activates in water, you receive the alarm"], "tbl": {"h": ["", "AIS-SART", "MOB AIS/DSC"], "r": [["Part of the GMDSS", "Yes: like the radar SART", "No: it is not a GMDSS device"], ["For whom", "Liferaft and survival craft", "A person who has fallen overboard"], ["Where it is carried", "In the liferaft, up high", "In the lifejacket"], ["Activates", "By hand", "On contact with water or by hand"], ["Signal", "AIS on VHF (161.975 and 162.025 MHz)", "VHF waves: AIS, and DSC on compatible radios"], ["Identity", "Number starting with 970", "Number starting with 972"], ["Who sees it", "Ships and rescue services with AIS", "Nearby boats, on the plotter and on the radio"]]}, "intro": "<b>Remember</b>: radar SART and AIS-SART are GMDSS devices. The MOB AIS/DSC is not: it is an extra aid, but does not replace the SART and EPIRB."}]},
    { h: "NAVTEX", k: "NAVTEX", p: [
      "An automatic receiver of MSI: navigational warnings, weather and gales, SAR information.",
      "518 kHz international service in English; 490 kHz local service.",
      "Typical range 250–400 nm; further offshore MSI arrives by satellite (SafetyNET).",
      "Format: ZCZC B1B2B3B4 (station, type, number), ends with NNNN.",
      "Types: A and L navigational warnings; B weather and gale; D distress and piracy; E forecasts."
    ], box: [{"tag": "Message types", "t": "ZCZC B1B2B3B4", "col": "#1d4e89", "intro": "Station, message type, number. The message ends with NNNN. Programme the stations and the message types you want to receive, and leave the receiver switched on.", "tbl": {"h": ["Type", "Message", "Example"], "r": [["A · L", "Navigational warnings", "BUOY OFF STATION"], ["B", "Weather and gale warnings", "GALE WARNING"], ["D", "Distress and piracy", "VESSEL IN DISTRESS, KEEP WATCH"], ["E", "Weather forecasts", "FORECAST NEXT 24 HOURS"]]}}, {"tag": "Step by step", "t": "A gale warning", "col": "#d7261e", "fig": ["navtex-print", "Real NAVTEX message: gale warning (type B) from the Dutch Coastguard", "Real NAVTEX message: gale warning (type B) from the Dutch Coastguard"], "intro": "The text says: gale force 8 in the Dover and Thames areas (south), no warnings for the other areas. If you are in that area, return to port or find shelter."}, {"tag": "Range", "t": "How far NAVTEX reaches", "col": "#0b6e8a", "fig": ["navtex-range", "NAVTEX: about 250–400 nm; further offshore via satellite (SafetyNET)", "NAVTEX: about 250–400 nm; further offshore via satellite (SafetyNET)"]}]},
    { h: "AIS", k: "AIS", p: [
      "Automatic Identification System: shows the traffic on the plotter and makes you visible. It is not a GMDSS alerting system.",
      "Class A: commercial ships, more power. Class B: pleasure craft. Receive only: you see others but they do not see you.",
      "Websites such as MarineTraffic are not real time and do not replace the radio on board."
    ], box: [{"tag": "How it works", "t": "AIS", "col": "#1d4e89", "p": ["<b>AIS transponder (Class A or B)</b>: receives the data of others and transmits yours. You see and you are seen.", "<b>AIS receiver (receive only)</b>: sees the traffic on the plotter but does not transmit. Others do not see you.", "It is also used by traffic services (VTS) and port authorities."], "tbl": {"h": ["Type", "Receives", "Transmits", "Note"], "r": [["Class A", "Yes", "Yes, often", "Commercial ships: higher power"], ["Class B", "Yes", "Yes, less often", "Pleasure craft and small vessels: lower power"], ["Receive only", "Yes", "No", "You see the others, but they do not see you"], ["AIS-SART", "No", "Only in an emergency", "Liferafts: identity and position"]]}}, {"tag": "On the web and on your phone", "t": "Websites and apps such as MarineTraffic", "col": "#0b6e8a", "fig": ["ais-web", "Illustrative drawing: an AIS tracking map, like those of websites and apps such as MarineTraffic", "Illustrative drawing: an AIS tracking map, like those of websites and apps such as MarineTraffic"], "p": ["They show ships on a map using AIS signals collected by shore stations and satellites.", "Useful to see where a ship is, its course and destination, or to follow a friend.", "Not real time: they can lag, and offshore coverage is poor.", "They do not replace your AIS and the ship's radio: at sea what counts is your plotter and the GMDSS, not the internet."]}]},
    { h: "Who organises rescue", k: "Soccorso organizzato", p: [
      "SAR = Search and Rescue. The rescue centre (RCC/MRCC) coordinates, not the nearest boat.",
      "You press DISTRESS, send the Mayday on 16, keep listening and update your position.",
      "Nearby ships listen and help if asked; after about 5 minutes without acknowledgement they send the Mayday relay.",
      "MSI: weather and navigational warnings broadcast by NAVTEX and coast stations."
    ], box: [{"tag": "Near land or in mid-ocean", "t": "Who comes to rescue you", "col": "#1b6e36", "fig": ["nearocean", "Near land rescue comes from shore; in mid-ocean the satellite alarm reaches the nearest ship", "Near land rescue comes from shore; in mid-ocean the satellite alarm reaches the nearest ship"], "p": ["<b>Near land</b>: a distance acceptable to rescuers: help comes from shore, by helicopter and rescue craft.", "<b>Open sea</b>: far from everything, the GMDSS saves you: the satellite alarm reaches the ship nearest to you at sea."]}]}
  ]
};

const phonetic = [
  ["A","Alfa"],["B","Bravo"],["C","Charlie"],["D","Delta"],["E","Echo"],["F","Foxtrot"],["G","Golf"],
  ["H","Hotel"],["I","India"],["J","Juliett"],["K","Kilo"],["L","Lima"],["M","Mike"],["N","November"],
  ["O","Oscar"],["P","Papa"],["Q","Quebec"],["R","Romeo"],["S","Sierra"],["T","Tango"],["U","Uniform"],
  ["V","Victor"],["W","Whiskey"],["X","X-ray"],["Y","Yankee"],["Z","Zulu"]
];
const digits = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine"];

const channels = [
  ["16", "Distress, urgency, safety and calling. 156.800 MHz"],
  ["70", "DSC only: never for voice"],
  ["06 · 08 · 72 · 77", "Ship to ship, simplex, low power"],
  ["13", "Navigational safety ship to ship (bridge to bridge)"],
  ["11 · 12 · 14", "Port operations and VTS: check the Pilot Book"],
  ["15 · 17", "On-board communications, 1 W"],
  ["Marinas", "Each marina has its own channel: check the Pilot Book"],
  ["Coastguard", "Call on 16, then the local working channel (67 in the UK)"]
];

const prowords = [
  ["This is", "I am identifying myself"],
  ["Over", "I have finished speaking and wait for your reply"],
  ["Out", "End of the conversation, no reply expected"],
  ["Received", "I have received and understood your message"],
  ["Say again", "Repeat, I did not understand"],
  ["Stand by", "Wait, I will call you back"],
  ["Go ahead", "Transmit your message, I am listening"],
  ["I spell", "I will spell the word letter by letter"],
  ["Correction", "I made a mistake, the right item follows"],
  ["Radio check", "How do you hear me?"],
  ["Station calling", "The station calling me (identity not understood)"],
  ["Word after / Word before", "Repeat the word after / before…"],
  ["All after / All before", "Repeat the part after / before…"],
  ["In figures / In letters", "Write the number in figures / in letters"],
  ["Seelonce Mayday", "Silence imposed by the station controlling the distress"],
  ["Seelonce Feenee", "End of silence, normal traffic allowed"]
];

const glossary = [
  ["Aground","The vessel is stuck on the bottom"],["Alongside","Moored along the quay or pontoon"],
  ["Bearing","Direction of an object, in degrees"],["Buoy","Floating marker anchored to the seabed"],
  ["Draught","Depth of the boat below the waterline"],["Drifting","Moving with wind and current, without control"],
  ["Engine failure","The engine has stopped working"],["ETA","Estimated time of arrival"],
  ["Flare","Pyrotechnic distress signal"],["Gale warning","Warning of strong wind, Force 8 or more"],
  ["GMT · Greenwich Mean Time","The time at the Greenwich meridian (the same as UT)"],["Go ahead","Transmit your message, I am listening"],
  ["I spell","I will spell the word letter by letter"],["Inbound / outbound","Entering / leaving the port"],
  ["Keep a sharp lookout","Watch carefully and keep listening"],["Keep clear of","Stay away from"],
  ["Lifejacket","Buoyancy aid worn to stay afloat"],["Liferaft","Inflatable survival craft"],
  ["Local time","Time in your own time zone"],["Man overboard","A person has fallen into the water"],
  ["Medical advice","Health advice from a doctor by radio"],["On fire","There is a fire on board"],
  ["Persons on board","Number of people on the vessel"],["Port","Left-hand side of the boat"],
  ["Request a berth","I ask for a place to moor"],["Ships in the vicinity","Vessels nearby"],
  ["Sinking","The vessel is going down"],["Starboard","Right-hand side of the boat"],
  ["Tow","Help to be pulled by another vessel"],["Unlit","Not showing its light"]
];

const mids = { "232":"United Kingdom","233":"United Kingdom","234":"United Kingdom","235":"United Kingdom","247":"Italy",
  "269":"Switzerland","366":"United States","367":"United States","368":"United States","369":"United States","238":"Croatia","226":"France","227":"France","228":"France",
  "224":"Spain","225":"Spain","211":"Germany","218":"Germany","244":"Netherlands","245":"Netherlands","246":"Netherlands",
  "237":"Greece","239":"Greece","240":"Greece","241":"Greece","215":"Malta","229":"Malta","248":"Malta","249":"Malta","256":"Malta",
  "203":"Austria","205":"Belgium","219":"Denmark","220":"Denmark","230":"Finland","250":"Ireland","257":"Norway","258":"Norway","259":"Norway",
  "261":"Poland","262":"Montenegro","263":"Portugal","265":"Sweden","266":"Sweden","271":"Turkey","278":"Slovenia","316":"Canada",
  "378":"British Virgin Islands","503":"Australia","512":"New Zealand","601":"South Africa" };

/* ---------- Quiz (same order as data.js) ---------- */
const L = "libro", N = "nuova";
const quiz = [
  // --- The 40 questions of the book (chapter 10) ---
  { ch:4, src:L, q:"A group MMSI (to call several boats together) begins with:", a:["8","0","00","9"], c:1, why:"0 + MID: group of boats." },
  { ch:3, src:L, q:"Which channel is reserved for DSC and never used for voice?", a:["16","70","80","13"], c:1, why:"70 = DSC data only." },
  { ch:6, src:L, q:"A 'Man Overboard' situation calls for:", a:["Pan Pan","Sécurité","Mayday","Routine"], c:2, why:"Grave and imminent danger = MAYDAY." },
  { ch:4, src:L, q:"The MMSI is:", a:["A 9-digit numeric code","A 5-character alphanumeric code","The same thing as the call sign","The name of the boat"], c:0, why:"MMSI: 9 digits; the call sign is something else." },
  { ch:2, src:L, q:"Which class of VHF-DSC radio is normally used on pleasure boats?", a:["A","B","D","E"], c:2, why:"Class D." },
  { ch:5, src:L, q:"What is the highest DSC priority?", a:["Routine","Safety","Urgency","Distress"], c:3, why:"Distress > Urgency > Safety > Routine." },
  { ch:3, src:L, q:"XT123Z is spelt:", a:["X-ray Tango One Two Three Zulu","X T One Two Three Z","Ex Tee One Two Three Zed","Zulu Tango Three Two One X-ray"], c:0, why:"Phonetic alphabet and digits one by one." },
  { ch:3, src:L, q:"Channel 13 is used for:", a:["Distress","Marinas","DSC calls","Navigational safety between ships (bridge to bridge)"], c:3, why:"13 is the bridge-to-bridge channel." },
  { ch:7, src:L, q:"Engine failure, slow drift, no immediate danger:", a:["Mayday","Pan Pan","Sécurité","Radio silence"], c:1, why:"Urgency: PAN PAN." },
  { ch:7, src:L, q:"A crew mate has hurt a hand. It is dressed, there is no immediate danger, but you want medical advice:", a:["Pan Pan","Mayday","Sécurité","Mayday relay"], c:0, why:"Medical urgency: PAN PAN." },
  { ch:1, src:L, q:"The SRC certificate goes with:", a:["The boat","The radio","The person","The call sign"], c:2, why:"The SRC is personal." },
  { ch:2, src:L, q:"Capture effect: two stations transmit together on the same channel. You receive…", a:["Both","Neither","Only the weaker one","Only the stronger one"], c:3, why:"The stronger signal wins." },
  { ch:8, src:L, q:"On which frequency does the EPIRB send the distress alert to the satellites?", a:["156.8 MHz","121.5 MHz only","406 MHz","518 kHz"], c:2, why:"406 MHz, to the Cospas-Sarsat satellites." },
  { ch:3, src:L, q:"You want to call a boat without DSC by voice. What do you do?", a:["Call on 16 and then agree a ship-to-ship channel","Call on 70 and then move to 06","Call on 13","Call on 80"], c:0, why:"First contact on 16, then a ship-to-ship channel." },
  { ch:2, src:L, q:"Antenna at 16 m: approximate radio horizon?", a:["4 nm","8 nm","12 nm","16 nm"], c:2, why:"3 × √16 = 12 nm." },
  { ch:3, src:L, q:"You have understood the whole message and want to confirm it to the other boat. Which proword do you use?", a:["Over","Stand by","Out","Received"], c:3, why:"Received = received and understood." },
  { ch:6, src:L, q:"You see a boat on fire near you and hear no distress traffic:", a:["Mayday relay","Pan Pan","Sécurité","Radio silence"], c:0, why:"You are not in distress yourself: relay by voice." },
  { ch:8, src:L, q:"An EPIRB must transmit for at least:", a:["6 hours","12 hours","24 hours","48 hours"], c:3, why:"At least 48 hours." },
  { ch:1, src:L, q:"Who issues the radio station licence of a pleasure boat?", a:["The ITU","The national radio authority of the flag state","The IMO","The training centre"], c:1, why:"The national radio authority, for example Ofcom in the UK." },
  { ch:3, src:L, q:"“I have finished and expect no reply” is said:", a:["Over","Received","Out","Stand by"], c:2, why:"Out closes, Over waits for a reply." },
  { ch:8, src:L, q:"You activate the EPIRB by mistake. First thing to do?", a:["Nothing","Switch it off and tell the Coastguard","Throw it into the sea","Wait"], c:1, why:"Switch off and tell them at once." },
  { ch:4, src:L, q:"An MMSI that begins with 00 identifies:", a:["A boat","A coast station","A group of boats","An EPIRB"], c:1, why:"00 + MID: coast station." },
  { ch:3, src:L, q:"You did not hear the last sentence. What do you ask?", a:["Repeat","Correction","Say again","I spell"], c:2, why:"Say again." },
  { ch:3, src:L, q:"You need the other station to wait while you check a document. You say:", a:["Out","Over","Received","Stand by"], c:3, why:"Stand by = wait, I will call you back." },
  { ch:3, src:L, q:"Which are the low-power ship-to-ship channels?", a:["06, 08, 72, 77","70 and 16","11, 12, 14","13 and 15"], c:0, why:"Ship to ship: 06, 08, 72, 77." },
  { ch:2, src:L, q:"9 m antenna and a coast station with a 25 m antenna: theoretical range?", a:["15 nm","20 nm","24 nm","34 nm"], c:2, why:"9 + 15 = 24 nm." },
  { ch:3, src:L, q:"You gave a wrong number. Before giving the right figure you say:", a:["Correction","Radio check","Seelonce","Go ahead"], c:0, why:"Correction cancels the last item." },
  { ch:6, src:L, q:"SEELONCE FEENEE means:", a:["Radio silence","Repeat","Wait","End of radio silence, normal traffic allowed"], c:3, why:"Radio silence is over." },
  { ch:7, src:L, q:"Drifting container sighted:", a:["Mayday","Pan Pan","Sécurité","Out"], c:2, why:"Safety warning: SÉCURITÉ." },
  { ch:6, src:L, q:"The DISTRESS button (under the cover) is held down for about:", a:["1 second","5 seconds","30 seconds","1 minute"], c:1, why:"About 5 seconds, until the radio confirms." },
  { ch:6, src:L, q:"Why connect the GPS to the DSC radio?", a:["The alert automatically transmits the position","To hear better","To save battery","Because channel 16 requires it"], c:0, why:"Without GPS you must key in the position yourself." },
  { ch:6, src:L, q:"You sent a DSC distress alert by mistake. What do you do?", a:["Switch off and say nothing","Send a Pan Pan","Call the marina","Cancel or switch off, then tell all stations on 16, giving name and MMSI"], c:3, why:"Cancel and explain to all stations on 16." },
  { ch:8, src:L, q:"The radar SART responds to:", a:["EPIRB","Radar","AIS","GPS"], c:1, why:"It switches on when a radar beam hits it." },
  { ch:2, src:L, q:"What is the maximum power of a fixed marine VHF Class D radio?", a:["10 W","25 W","40 W","100 W"], c:1, why:"High power = 25 W." },
  { ch:2, src:L, q:"In port and in a marina you normally use:", a:["1 W","25 W","10 W","No power"], c:0, why:"Low power 1 W: you do not disturb other boats." },
  { ch:1, src:L, q:"The radio station licence goes with:", a:["The owner","The instructor","The boat","The marina"], c:2, why:"The licence stays with the boat." },
  { ch:8, src:L, q:"International NAVTEX, in English, transmits on:", a:["490 kHz","Channel 70","406 MHz","518 kHz"], c:3, why:"518 kHz." },
  { ch:6, src:L, q:"With a Class D VHF radio the Mayday relay is made:", a:["By voice only","Via DSC","Via NAVTEX","It cannot be done"], c:0, why:"By voice only." },
  { ch:1, src:L, q:"Which action is forbidden?", a:["Listening to channel 16","Using the phonetic alphabet","Testing by sending a DSC distress alert","Filling in the radio log"], c:2, why:"False distress calls are forbidden." },
  { ch:6, src:L, q:"You hear a Mayday by voice and the Coastguard does not take charge. How long do you wait before the relay?", a:["30 seconds","About 1 minute","About 5 minutes","30 minutes"], c:2, why:"About 5 minutes, then a MAYDAY RELAY by voice." },

  // --- New questions, written from the chapters ---
  // Chapter 1
  { ch:1, src:N, q:"Which body sets the international VHF channels?", a:["The IMO","The ITU","Ofcom","The RYA"], c:1, why:"The ITU sets the international channels and the technical side of the GMDSS." },
  { ch:1, src:N, q:"SOLAS stands for:", a:["Safety Of Life At Sea","Search Operations Long And Short","Ship Officer Licence And Station","Satellite Ocean Location Alert System"], c:0, why:"Safety Of Life At Sea, the convention on the safety of ships." },
  { ch:1, src:N, q:"In the United Kingdom, who issues the Ship Radio Licence, the call sign and the MMSI?", a:["The RYA","HM Coastguard","Ofcom","The IMO"], c:2, why:"Ofcom: licences, call signs and MMSIs. The RYA trains and issues the SRC." },
  { ch:1, src:N, q:"Which of these gives a boat its call sign and MMSI?", a:["The operator certificate","The ship station licence","The training centre","The EPIRB registration"], c:1, why:"The station licence belongs to the boat and gives it a call sign and an MMSI." },
  { ch:1, src:N, q:"The UK Ship Portable Radio Licence is valid:", a:["Worldwide","Only in UK territorial seas","Only in port","Only in Europe"], c:1, why:"The portable licence is valid only in UK territorial seas." },
  { ch:1, src:N, q:"In the UK, a DSC handheld that moves between boats needs:", a:["Nothing","Its own Ship Portable Radio Licence","A new SRC","A Hex ID"], c:1, why:"A handheld DSC radio that moves between boats needs its own Ship Portable Radio Licence." },
  { ch:1, src:N, q:"How long is the SRC certificate valid?", a:["5 years","10 years","For life","Until you sell the boat"], c:2, why:"It is valid for life and goes with the person." },
  { ch:1, src:N, q:"Who may use the VHF-DSC radio on board?", a:["Anyone on board","Only the owner of the boat","The certificate holder, or someone under their direct supervision","Only someone with a boating licence"], c:2, why:"The certificate holder, or someone under their direct supervision." },
  { ch:1, src:N, q:"Which of these actions is forbidden on the radio?", a:["Identifying yourself in every transmission","Broadcasting music","Listening to channel 16","Using low power in port"], c:1, why:"It is one of the 10 commandments: never broadcast music." },
  { ch:1, src:N, q:"«Secrecy» on the radio means that:", a:["You must keep your MMSI secret","It is an offence to intercept, without authorisation, communications not intended for the public","You cannot give your position","You may speak only in code"], c:1, why:"Secrecy: protect the privacy of communications." },
  { ch:1, src:N, q:"Which body keeps a 24-hour watch on channel 16 and on DSC alerts along its coast?", a:["The radio authority","The Coastguard / MRCC","The training provider","The marina"], c:1, why:"The national rescue service: the Coastguard / MRCC." },
  { ch:1, src:N, q:"You charter a boat abroad. What do you take with you?", a:["Nothing: the base has everything","Your original SRC certificate","Your boat's licence from home","Your EPIRB"], c:1, why:"Charter bases usually ask for the original SRC; the boat has its own licence and MMSI." },
  { ch:1, src:N, q:"You sell your UK boat. What happens to the call sign and MMSI?", a:["They move with you to your next boat","They stay with the boat: the new owner applies for a new licence","They are cancelled","They go to the marina"], c:1, why:"The call sign and MMSI stay with the boat." },
  // Chapter 2
  { ch:2, src:N, q:"Marine VHF radio works at about:", a:["518 kHz","156–162 MHz","406 MHz","9 GHz"], c:1, why:"Marine VHF: about 156–162 MHz." },
  { ch:2, src:N, q:"How does the VHF signal travel?", a:["It follows the curve of the Earth","It bounces off the ionosphere","In a straight line (line of sight)","Through the water"], c:2, why:"Line of sight: beyond the radio horizon it does not arrive." },
  { ch:2, src:N, q:"Which band uses the sky wave refracted by the ionosphere?", a:["VHF","HF","UHF","SHF"], c:1, why:"HF: very long range thanks to the ionosphere." },
  { ch:2, src:N, q:"A motor boat with a 4 m antenna and a sailing boat with a 16 m antenna. Theoretical range?", a:["10 nm","12 nm","18 nm","20 nm"], c:2, why:"3 × √4 + 3 × √16 = 6 + 12 = 18 nm." },
  { ch:2, src:N, q:"Coast station with a 100 m antenna: radio horizon?", a:["10 nm","30 nm","100 nm","300 nm"], c:1, why:"3 × √100 = 30 nm." },
  { ch:2, src:N, q:"A headland lies between you and the coast station. You go from 1 W to 25 W:", a:["The signal gets over the headland","Nothing changes: power does not get past physical obstacles","The range doubles","The signal moves to channel 70"], c:1, why:"VHF waves do not go over headlands or buildings." },
  { ch:2, src:N, q:"Which antenna suits a sailing boat best?", a:["3 dBi wide beam","6 dBi narrow beam","An AIS antenna","No difference"], c:0, why:"The wide beam keeps the signal even when the boat heels." },
  { ch:2, src:N, q:"With a Class D radio, the DSC Distress Relay:", a:["Can be transmitted","Can only be received: the relay is made by voice","Is automatic","Is made on channel 13"], c:1, why:"Class D receives the Distress Relay but cannot transmit it." },
  { ch:2, src:N, q:"Which class do VHF-DSC handhelds belong to?", a:["A","D","E","H"], c:3, why:"Class H: VHF-DSC handhelds." },
  { ch:2, src:N, q:"Which certificate do you need for MF/HF radios?", a:["SRC","LRC or GOC","None","A boating licence"], c:1, why:"LRC (Long Range Certificate) or GOC." },
  { ch:2, src:N, q:"Why does a flat battery reduce the range?", a:["It changes the channel","At 25 W the radio draws a lot of current: the power drops or the radio switches off","It disables DSC","It switches off the GPS"], c:1, why:"Transmitting at 25 W needs a lot of current." },
  { ch:2, src:N, q:"A Mayday from a 5 W handheld far from the coast may not be heard because:", a:["Handhelds do not transmit on 16","Another station at 25 W on the same channel blots it out (capture effect)","Channel 16 is reserved for ships","It needs channel 70"], c:1, why:"Capture effect: the stronger signal wins." },
  // Chapter 3
  { ch:3, src:N, q:"How do you set the squelch?", a:["At maximum","At minimum","Raise it just until the hiss disappears","Only in port"], c:2, why:"Too much squelch cuts out weak signals." },
  { ch:3, src:N, q:"How far from your mouth do you hold the microphone?", a:["2–5 cm","20–30 cm","Touching your lips","It does not matter"], c:0, why:"2–5 cm, press the PTT, speak clearly without shouting." },
  { ch:3, src:N, q:"The Dual Watch (DW) function:", a:["Doubles the power","Listens to channel 16 and another channel together","Sends two alerts","Records the calls"], c:1, why:"DW: the channel in use + channel 16." },
  { ch:3, src:N, q:"On the radio, channel 16 is said:", a:["Sixteen","One Six","Uno sei","Channel sixteen"], c:1, why:"Each digit on its own: One Six." },
  { ch:3, src:N, q:"How do you read 50°13.24′N?", a:["Fifty degrees thirteen point twenty-four north","Five zero degrees, one three decimal two four minutes, North","Five zero, one three, two four, N","Fifty thirteen twenty-four north"], c:1, why:"Digit by digit; «decimal» for the point." },
  { ch:3, src:N, q:"How many digits does longitude use for the degrees?", a:["Two","Three","Four","It depends"], c:1, why:"Latitude two digits, longitude three: 005°…" },
  { ch:3, src:N, q:"You give your position as bearing and distance from a lighthouse. How do you say it?", a:["Magnetic bearing «to» the lighthouse","True bearing «from» the lighthouse","Compass bearing «to» the lighthouse","Distance only"], c:1, why:"Always «from» the known point, true bearing." },
  { ch:3, src:N, q:"Which are the international VHF channels?", a:["1–28 and 60–88","1–100","16 and 70","60–99"], c:0, why:"International channels: 1–28 and 60–88." },
  { ch:3, src:N, q:"Channels 15 and 17 are for:", a:["Distress","On-board communications at 1 W","DSC","UK marinas"], c:1, why:"On-board communications, low power." },
  { ch:3, src:N, q:"In the United Kingdom, channel 67 is:", a:["The DSC channel","Small craft safety, HM Coastguard working channel","The marina channel","Bridge to bridge"], c:1, why:"67: UK small craft safety." },
  { ch:3, src:N, q:"Why can two boats not talk to each other on channel 80?", a:["It is forbidden","It is duplex: two frequencies, ship to shore","It is reserved for DSC","It is for weather only"], c:1, why:"Channel 80 in UK marinas is duplex." },
  { ch:3, src:N, q:"Simplex means:", a:["Two frequencies, you talk and listen together","The same frequency, one person talks at a time","Receive only","DSC only"], c:1, why:"Simplex: one frequency, one at a time (e.g. 16, 72)." },
  { ch:3, src:N, q:"How do you close a conversation when you expect no reply?", a:["Over and out","Out","Roger","Over"], c:1, why:"«Over and out» does not exist." },
  { ch:3, src:N, q:"Who do you ask for a radio check?", a:["The Coastguard","A marina or another boat","Channel 70","The MRCC"], c:1, why:"Never the Coastguard for routine traffic." },
  { ch:3, src:N, q:"Someone is calling you but you cannot make out who. You answer:", a:["Who are you? Over","Station calling, this is … Say again your identity, over","Repeat, over","You do not answer"], c:1, why:"Station calling: identity not understood." },
  { ch:3, src:N, q:"Where do you find the VTS channel of a port?", a:["You guess it","In the Pilot Book, under the entry for the port","On channel 70","It is always 16"], c:1, why:"You cannot guess the channel: you read it in the Pilot Book." },
  { ch:3, src:N, q:"«Susy 5» and not «Susy Five»: which proword makes it clear?", a:["I spell","In figures","Correction","Word after"], c:1, why:"In figures: the number is written in figures." },
  { ch:3, src:N, q:"In the first contact on 16 the station name is repeated:", a:["Never","Up to three times, only at the start","Always three times in every sentence","Five times"], c:1, why:"Up to three times only at the start, then identify yourself in every transmission." },
  // Chapter 4
  { ch:4, src:N, q:"The purpose of the GMDSS is to give every ship:", a:["A radar","At least two independent ways to send and receive a distress call","Internet on board","A private channel"], c:1, why:"If one fails, the other can raise the alarm." },
  { ch:4, src:N, q:"Who introduced the GMDSS?", a:["The ITU","The IMO","Ofcom","The RYA"], c:1, why:"The IMO, at the end of the 1980s." },
  { ch:4, src:N, q:"What are the first three digits of a ship's MMSI?", a:["The serial number","The MID: they identify the country","The radio type","The year"], c:1, why:"Maritime Identification Digits." },
  { ch:4, src:N, q:"An MMSI starting with 0 followed by the MID belongs to:", a:["A group of boats","A coast station","A handheld","An AIS-SART"], c:0, why:"0 + MID: group. 00 + MID: coast station." },
  { ch:4, src:N, q:"A UK DSC handheld has an MMSI that starts with:", a:["2359","0235","8235","970"], c:0, why:"235 followed by 9, which identifies the handheld." },
  { ch:4, src:N, q:"An MMSI starting with 235 belongs to a boat from:", a:["Italy","The United Kingdom","The USA","France"], c:1, why:"232–235 = United Kingdom." },
  { ch:4, src:N, q:"You entered a wrong MMSI in your Class D radio. What usually happens?", a:["You correct it from the menu whenever you like","It can often be entered only once: you need the supplier","It corrects itself","It changes with the GPS"], c:1, why:"On many Class D radios it can be entered only once." },
  { ch:4, src:N, q:"Where do you look up an MMSI?", a:["On MarineTraffic","In the ITU MARS database","On NAVTEX","In the Pilot Book"], c:1, why:"MARS: Maritime mobile Access and Retrieval System." },
  { ch:4, src:N, q:"The DSC distress alert contains:", a:["Only the boat's name","MMSI, GPS position, time and nature of distress","A recorded voice","A phone number"], c:1, why:"A short digital message with all the data." },
  // Chapter 5
  { ch:5, src:N, q:"Every call is made in two actions, in this order:", a:["Voice, then DSC","DSC, then voice","Voice only","DSC only"], c:1, why:"First the digital signal on 70, then the voice." },
  { ch:5, src:N, q:"Typical route for a routine individual call:", a:["MENU → DSC CALL → ALL SHIPS → URGENCY","MENU → DSC CALL → INDIVIDUAL → MMSI → ROUTINE","DISTRESS → 5 seconds","MENU → GROUP → SAFETY"], c:1, why:"Individual, MMSI, Routine, then ENT." },
  { ch:5, src:N, q:"After an accepted individual DSC call, the two radios:", a:["Stay on 70","Move by themselves to the chosen working channel","Switch off","Go to 16"], c:1, why:"Acknowledgement, then an automatic channel change." },
  { ch:5, src:N, q:"In a DSC group call, who hears the alert?", a:["Every boat in the area","Only the radios in the group","Only the Coastguard","Nobody"], c:1, why:"Other boats hear nothing." },
  { ch:5, src:N, q:"What is the DSC group call for?", a:["Distress","Routine only","Urgency","Safety"], c:1, why:"Routine only: for danger use DISTRESS." },
  { ch:5, src:N, q:"A DSC Urgency announcement to All Ships is followed by voice with:", a:["MAYDAY","PAN PAN","SÉCURITÉ","Routine"], c:1, why:"URGENCY → PAN PAN." },
  { ch:5, src:N, q:"One advantage of the individual DSC call is:", a:["You talk on 70","It rings even without a voice watch on 16, with less traffic on the distress channel","You do not need the MMSI","It reaches further"], c:1, why:"A targeted alert, like a phone call." },
  // Chapter 6
  { ch:6, src:N, q:"The key words of Distress are:", a:["Urgent but not immediate","Grave and imminent danger, requiring immediate assistance","Navigational warning","Routine traffic"], c:1, why:"Grave and imminent danger, immediate assistance." },
  { ch:6, src:N, q:"You have no time to choose the nature of distress. What do you do?", a:["You do not send the alert","Hold DISTRESS for about 5 seconds: it goes out as Undesignated distress","Send a Pan Pan","Call the marina"], c:1, why:"Then you explain everything by voice in the Mayday." },
  { ch:6, src:N, q:"In MIRPDANIO, P stands for:", a:["Persons","Position","Pan Pan","Priority"], c:1, why:"Position: latitude and longitude." },
  { ch:6, src:N, q:"In MIRPDANIO, N stands for:", a:["Nature","Number: persons on board","Name","Navtex"], c:1, why:"Number of persons on board." },
  { ch:6, src:N, q:"In the Mayday call the boat's name is said:", a:["Once","Three times, then call sign and MMSI once","Twice","Five times"], c:1, why:"I = Identification: name ×3, call sign and MMSI." },
  { ch:6, src:N, q:"Once sent, the DSC distress alert:", a:["Goes out once only","Repeats itself until it is acknowledged","Must be repeated by hand every minute","Cancels itself after 5 seconds"], c:1, why:"It goes on automatically until the acknowledgement." },
  { ch:6, src:N, q:"With which words does the Coastguard acknowledge your Mayday by voice?", a:["Roger Mayday","RECEIVED MAYDAY","Over and out","Seelonce Feenee"], c:1, why:"«RECEIVED MAYDAY» is the acknowledgement." },
  { ch:6, src:N, q:"Who imposes SEELONCE MAYDAY?", a:["Any boat","The station controlling the distress","The marina","The VTS"], c:1, why:"Silence imposed by whoever controls the distress traffic." },
  { ch:6, src:N, q:"You sent a false DSC alert. Why do you switch the radio off at once?", a:["To save battery","To stop the automatic repetition","To change channel","To reset the MMSI"], c:1, why:"Then switch on, 16, high power, and cancel by voice." },
  { ch:6, src:N, q:"The message cancelling a false alarm ends with:", a:["Over","Out","Mayday","Seelonce"], c:1, why:"«… Sent in error at … Out.»" },
  { ch:6, src:N, q:"You see a red flare and no station answers. What do you do?", a:["Nothing, you do not know who it is","After about 5 minutes send a MAYDAY RELAY by voice, with an approximate position","Send a DSC Relay","A Sécurité"], c:1, why:"The relay also applies to something you see." },
  { ch:6, src:N, q:"In the Mayday relay of a message you heard, you pass on:", a:["Only the data you heard, without making anything up","Data you imagine as well","Only your own position","Only the name"], c:0, why:"Name, position, danger, persons: what you understood." },
  { ch:6, src:N, q:"«Grounding» in the Distress menu means:", a:["Fire","Running aground, touching the bottom","Capsizing","Adrift"], c:1, why:"Grounding = running aground." },
  { ch:6, src:N, q:"«Adrift» in the Distress menu means:", a:["Drifting without control","Flooding","Collision","Abandoning ship"], c:0, why:"Adrift = drifting." },
  // Chapter 7
  { ch:7, src:N, q:"A PAN PAN for medical advice is addressed to:", a:["All ships","The specific coast station","The marina","The VTS"], c:1, why:"Not to all stations: the coast station moves you to a working channel." },
  { ch:7, src:N, q:"A SÉCURITÉ message ends with:", a:["Over","Out","Mayday","Received"], c:1, why:"OUT: you do not expect a reply." },
  { ch:7, src:N, q:"DSC route for a safety warning:", a:["MENU → DSC CALL → ALL SHIPS → SAFETY → ENT","MENU → INDIVIDUAL → ROUTINE","DISTRESS 5 seconds","MENU → GROUP → URGENCY"], c:0, why:"All Ships, Safety, then SÉCURITÉ by voice." },
  { ch:7, src:N, q:"Broken rudder, but you are far from danger:", a:["Mayday","Pan Pan","Sécurité","Routine"], c:1, why:"Urgent but not immediate: PAN PAN." },
  { ch:7, src:N, q:"Drifting fast onto a rocky coast, grave and imminent impact:", a:["Pan Pan","Sécurité","Mayday","Routine"], c:2, why:"Grave and imminent: MAYDAY." },
  { ch:7, src:N, q:"An unlit light buoy at the harbour entrance:", a:["Mayday","Pan Pan","Sécurité","Mayday relay"], c:2, why:"Safety information: SÉCURITÉ." },
  { ch:7, src:N, q:"You receive a gale warning from the Coastguard. What do you do?", a:["Answer Received","Listen and note the details in the log","Send a Pan Pan","Change channel at once"], c:1, why:"It is a SÉCURITÉ you receive: listen and note it down." },
  { ch:7, src:N, q:"Serious injury, danger to life:", a:["Pan Pan","Mayday","Sécurité","Routine"], c:1, why:"Danger to life: MAYDAY." },
  { ch:7, src:N, q:"After your PAN PAN, when do you change channel?", a:["At once, to 72","Only if the coast station asks you to","Never","After 5 minutes"], c:1, why:"Stay on the channel given." },
  { ch:7, src:N, q:"The MMSI 002320011 belongs to:", a:["A British boat","A British coast station","A group","A handheld"], c:1, why:"00 + 232 (United Kingdom) + station number." },
  // Chapter 8
  { ch:8, src:N, q:"GMDSS area A1 is covered by:", a:["Inmarsat satellites","VHF-DSC of at least one coast station, about 20 miles","MF-DSC, 150 miles","No station"], c:1, why:"A1: VHF-DSC. Coastal cruising is almost always in A1." },
  { ch:8, src:N, q:"Area A4 means:", a:["Coastal waters","The Mediterranean","The polar areas, beyond 70°N and 70°S","The Atlantic Ocean"], c:2, why:"Outside A1, A2 and A3." },
  { ch:8, src:N, q:"A Category 1 (float-free) EPIRB:", a:["Switches on by hand only","Frees itself and switches on at 2–4 m depth","Is kept in a pocket","Has no GPS"], c:1, why:"In its bracket at the stern, it floats up by itself." },
  { ch:8, src:N, q:"An EPIRB's Hex ID is:", a:["Its MMSI","A 15-character code (digits and letters A–F) on the label","The owner's phone number","The frequency"], c:1, why:"Register it before you sail." },
  { ch:8, src:N, q:"Where do you register an EPIRB in the United Kingdom?", a:["At the marina","With the UK Beacon Registry","On MarineTraffic","With the RYA"], c:1, why:"USA: NOAA. Elsewhere: your national beacon registry." },
  { ch:8, src:N, q:"Can you move the EPIRB to another boat?", a:["Yes, always","No: it is linked to the boat's MMSI","Yes, if it is Category 2","Only in Europe"], c:1, why:"The EPIRB's MMSI is the boat's." },
  { ch:8, src:N, q:"A PLB is registered to:", a:["The boat","The person","The marina","It is not registered"], c:1, why:"The PLB goes with its owner." },
  { ch:8, src:N, q:"A PLB must transmit for at least:", a:["6 hours","24 hours","48 hours","96 hours"], c:1, why:"PLB at least 24 hours; EPIRB at least 48." },
  { ch:8, src:N, q:"On the radar screen of an approaching vessel, the radar SART first shows as:", a:["Concentric circles","12 dots in a line","An AIS symbol","A cross"], c:1, why:"Then arcs, then circles when they are very close." },
  { ch:8, src:N, q:"How do you mount the SART in the liferaft?", a:["On the floor of the liferaft","As high as possible, at least 1 m above the sea, away from the radar reflector","In the water","Next to the radar reflector"], c:1, why:"The lower it is, the shorter the distance it is seen from." },
  { ch:8, src:N, q:"From what distance does a helicopter usually see a SART on radar?", a:["5 nm","12 nm","30 nm","100 nm"], c:2, why:"About 5 nm from a ship, about 30 nm from a helicopter." },
  { ch:8, src:N, q:"The identity of an AIS-SART starts with:", a:["247","970","972","00"], c:1, why:"970 AIS-SART; 972 MOB AIS/DSC." },
  { ch:8, src:N, q:"The MOB AIS/DSC device in the lifejacket:", a:["Is a GMDSS device","Is not a GMDSS device, but a useful aid","Replaces the EPIRB","Replaces the SART"], c:1, why:"An extra aid: it does not replace SART and EPIRB." },
  { ch:8, src:N, q:"In a NAVTEX message, type B means:", a:["Navigational warnings","Weather and gale warnings","Distress and piracy","Forecasts"], c:1, why:"ZCZC KB45: K station, B weather, 45 number." },
  { ch:8, src:N, q:"A NAVTEX message ends with:", a:["ZCZC","NNNN","OUT","END"], c:1, why:"It starts with ZCZC and ends with NNNN." },
  { ch:8, src:N, q:"Typical range of NAVTEX:", a:["20 nm","250–400 nm","1,000 nm","Unlimited"], c:1, why:"Further offshore MSI arrives by satellite (SafetyNET)." },
  { ch:8, src:N, q:"AIS is:", a:["A GMDSS alerting system","An aid to navigation and search, not a GMDSS alerting system","A replacement for VHF","A type of EPIRB"], c:1, why:"It shows the traffic, but does not raise GMDSS alarms." },
  { ch:8, src:N, q:"You have an AIS receiver (receive only). Other ships:", a:["See you","Do not see you","See you only at night","See you on 16"], c:1, why:"You see others, but they do not see you." },
  { ch:8, src:N, q:"What decides the radio equipment a pleasure boat must carry?", a:["The marina","The flag state, the type of vessel and the sea area","The training centre","Nothing: there are no rules"], c:1, why:"Check the rules of your national authority." },
  { ch:8, src:N, q:"Who coordinates a rescue at sea?", a:["The nearest boat","The rescue centre (RCC/MRCC)","The marina","Whoever sent the Mayday"], c:1, why:"The Coastguard, for example HM Coastguard in the UK." },
  { ch:8, src:N, q:"MSI stands for:", a:["Maritime Safety Information: weather and navigational warnings","Mobile Ship Identity","Mayday Signal Indicator","Marine Search Instrument"], c:0, why:"Broadcast by NAVTEX and coast stations." }
];
quiz.forEach((q, i) => q.id = (q.src === L ? "b" : "n") + i);

/* ---------- Procedures to put in order (radio lines are the same in both languages) ---------- */
const procedures = [
  { id:"mayday", t:"MAYDAY", s:"Hideaway is sinking after hitting a submerged object", col:"#d7261e",
    pre:"DSC alert already sent. Channel 16, high power 25 W.",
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
  { id:"mob", t:"MAYDAY · man overboard", s:"A crew member has fallen into the water", col:"#d7261e",
    pre:"DSC alert already sent. Channel 16, 25 W.",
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
  { id:"panpan", t:"PAN PAN", s:"Engine failure, slow drift, a tow is needed", col:"#e8890c",
    pre:"DSC Urgency announcement to All Ships sent. Channel 16, high power.",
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
  { id:"medico", t:"PAN PAN · medical advice", s:"Deep cut to the hand, bleeding under control", col:"#e8890c",
    pre:"The call goes to the coast station, not to all stations.",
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
  { id:"securite", t:"SÉCURITÉ", s:"A green container drifting across the route", col:"#1f7a3a",
    pre:"DSC Safety announcement to All Ships sent. Channel 16.",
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
  { id:"relay", t:"MAYDAY RELAY", s:"You heard ROSE's Mayday and nobody has acknowledged for 5 minutes", col:"#9c1d17",
    pre:"Voice only: Class D has no DSC Relay.",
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
  { id:"falso", t:"DSC false alarm", s:"You pressed DISTRESS by mistake", col:"#3d5566",
    pre:"You have already switched the radio off and on again, on 16, high power.",
    lines:[
      ["","All stations, all stations, all stations"],
      ["","This is BROADSWORD, BROADSWORD, BROADSWORD"],
      ["","Call sign Golf Mike Delta Sierra Nine, MMSI two three five nine one two three four five"],
      ["","Cancel my distress alert"],
      ["","I say again, cancel my distress alert"],
      ["","Sent in error at one two three zero local time"],
      ["","Out"]],
    wrong:["Mayday, Mayday, Mayday","Over"] },
  { id:"routine", t:"Routine ship to ship", s:"Hideaway calls Spy on 16 and they move to 77", col:"#0b4f6c",
    pre:"Channel 16, low power.",
    lines:[
      ["16","HIDEAWAY: Spy, this is Hideaway, over."],
      ["16","SPY: Hideaway, this is Spy, over."],
      ["16","HIDEAWAY: Spy, this is Hideaway. Channel seven seven, over."],
      ["16","SPY: Hideaway, this is Spy. Channel seven seven, over."],
      ["77","HIDEAWAY: Spy, this is Hideaway. Are you going to Haven Marina tonight? Over."],
      ["77","SPY: Hideaway, this is Spy. Yes, we expect to be alongside by 1800. Out."]],
    wrong:["HIDEAWAY: Spy, this is Hideaway. Over and out."] },
  { id:"marina", t:"Marina · channel 80", s:"Asking for a berth for the night", col:"#0b4f6c",
    pre:"Marina channel, low power.",
    lines:[
      ["","HIDEAWAY: Haven Marina, this is Hideaway, over."],
      ["","MARINA: Hideaway, this is Haven Marina. Go ahead, over."],
      ["","HIDEAWAY: Haven Marina, this is Hideaway, a 12-metre yacht, four persons. Request a berth tonight, ETA 1500, over."],
      ["","MARINA: Hideaway, this is Haven Marina. Berth C14 (Charlie one four), port side. Out."]],
    wrong:["HIDEAWAY: Roger, I copy you."] }
];

/* ---------- Which procedure? ---------- */
const which = [
  ["Boat sinking, fire, man overboard","MAYDAY"],
  ["Engine broken down, slow drift far from danger","PAN PAN"],
  ["Drifting fast onto a rocky coast, grave and imminent impact","MAYDAY"],
  ["Seriously injured person, danger to life","MAYDAY"],
  ["Minor injury, you need medical advice","PAN PAN"],
  ["Drifting container sighted","SÉCURITÉ"],
  ["You receive a gale warning from the Coastguard (you listen and note it)","SÉCURITÉ"],
  ["You see a flare about 3 miles away and nobody answers","MAYDAY RELAY"],
  ["Berth in a marina","ROUTINE"],
  ["A person falls into the water in a rough sea","MAYDAY"],
  ["You see a half-submerged log ahead on the route","SÉCURITÉ"],
  ["A leak you cannot stop: the boat is sinking","MAYDAY"],
  ["A crew member has a high fever and you want medical advice","PAN PAN"],
  ["You ask the marina for a berth for the night","ROUTINE"],
  ["A fire on board that you cannot put out","MAYDAY"],
  ["Broken rudder, but you are far from danger","PAN PAN"],
  ["An unlit light buoy at the harbour entrance","SÉCURITÉ"],
  ["You hear a Mayday on 16 and the Coastguard has not acknowledged for 5 minutes","MAYDAY RELAY"],
  ["You see a boat on fire near you and hear no distress traffic","MAYDAY RELAY"],
  ["You want to know if a friend is going to the marina tonight","ROUTINE"]
];

/* ---------- Scenarios to say aloud (chapter 9) ---------- */
const scenarios = [
  { t:"Ship-to-ship call", k:"ROUTINE", sc:"You are the skipper of HIDEAWAY. You want to know if SPY, two miles to the north, is going to the marina tonight. First contact on 16, then working channel 77.",
    sol:"HIDEAWAY: Spy, this is Hideaway, over.\nSPY: Hideaway, this is Spy, over.\nHIDEAWAY: Spy, this is Hideaway. Channel seven seven, over.\nSPY: Hideaway, this is Spy. Channel seven seven, over.\n— on 77 —\nHIDEAWAY: Spy, this is Hideaway. Are you going to Haven Marina tonight? Over.\nSPY: Hideaway, this is Spy. Yes, we expect to be alongside by 1800. Out." },
  { t:"You did not catch who is calling", k:"ROUTINE", sc:"You hear background noise and someone calling, but you cannot make out their identity.",
    sol:"HIDEAWAY: Station calling, this is Hideaway. Say again your identity, over.\nSPY: Hideaway, this is Spy. I spell: Sierra Papa Yankee. Over.\nHIDEAWAY: Spy, this is Hideaway. Received. Go ahead, over." },
  { t:"Radio check", k:"ROUTINE", sc:"Ask a marina for a radio check.",
    sol:"HIDEAWAY: Haven Marina, this is Hideaway. Radio check, over.\nMARINA: Hideaway, this is Haven Marina. Received loud and clear. Out." },
  { t:"Correction", k:"ROUTINE", sc:"You are talking to SPY, you give the wrong direction and must correct yourself.",
    sol:"HIDEAWAY: Spy, this is Hideaway. We are three miles east of the harbour. Correction, three miles west of the harbour. Over." },
  { t:"Fuel berth", k:"ROUTINE", sc:"You need diesel and ask the marina for the fuel berth for ten minutes.",
    sol:"HIDEAWAY: Haven Marina, this is Hideaway, over.\nMARINA: Hideaway, this is Haven Marina. Go ahead, over.\nHIDEAWAY: Haven Marina, this is Hideaway. Request the fuel berth for ten minutes, over.\nMARINA: Hideaway, this is Haven Marina. The fuel berth is free. Come alongside the pontoon, port side. Out." },
  { t:"Entering with the VTS", k:"ROUTINE", sc:"You arrive at Southampton with HIDEAWAY (12 m, four persons) and ask to cross the main channel. The VTS is on channel 12.",
    sol:"HIDEAWAY: Southampton VTS, this is Hideaway, over.\nVTS: Hideaway, this is Southampton VTS. Go ahead, over.\nHIDEAWAY: Southampton VTS, this is Hideaway, a 12-metre sailing yacht inbound at Calshot, four persons on board. Request permission to cross the main channel to Hythe, over.\nVTS: Hideaway, this is Southampton VTS. Permission granted. A container ship is inbound, cross the main channel astern of her. Over.\nHIDEAWAY: Southampton VTS, this is Hideaway. Received, crossing astern of the container ship. Out." },
  { t:"Bridge to bridge", k:"ROUTINE", sc:"Channel 13. The sailing boat SEA BREEZE wants to cross astern of the ferry WIGHTLINK.",
    sol:"SEA BREEZE: Motor vessel Wightlink, Motor vessel Wightlink, this is sailing vessel Sea Breeze, Sea Breeze. I am approaching the main channel from the Small Boat Channel and intend to cross astern of you. What are your intentions? Over.\nWIGHTLINK: Sailing vessel Sea Breeze, this is Motor vessel Wightlink. I am maintaining my current course and speed of 12 knots outbound. Passing astern of me is safe. Over.\nSEA BREEZE: Motor vessel Wightlink, this is sailing vessel Sea Breeze. Understood, I will alter course to starboard and pass clear astern of you. Thank you, out." },
  { t:"Engine failure", k:"PAN PAN", sc:"Engine stopped, slow drift out to sea, calm sea, no immediate danger. Ask for a tow. Channel 16, high power.",
    sol:"PAN PAN, PAN PAN, PAN PAN\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nPosition 50°47.5′N 001°06.2′W\nEngine failure, we require a tow\nFour persons on board\nOver" },
  { t:"Unlit buoy", k:"SÉCURITÉ", sc:"At the harbour entrance the north cardinal buoy Papa Echo Two is unlit. Warn nearby ships after the DSC announcement.",
    sol:"SÉCURITÉ, SÉCURITÉ, SÉCURITÉ\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nPosition 50°47.5′N 001°06.2′W\nNorth cardinal buoy Papa Echo Two is unlit\nShips in the vicinity, navigate with caution\nOut" },
  { t:"Half-submerged log", k:"SÉCURITÉ", sc:"You see a large log, partly submerged, on the route into the harbour.",
    sol:"SÉCURITÉ, SÉCURITÉ, SÉCURITÉ\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nPosition 50°47.5′N 001°06.2′W\nLarge tree trunk floating, partly submerged\nShips in the vicinity, keep a sharp lookout\nOut" },
  { t:"Fire", k:"MAYDAY", sc:"Fire in the engine room, you cannot put it out, five persons on board, you are preparing the liferaft. DSC alert sent, now the voice.",
    sol:"MAYDAY, MAYDAY, MAYDAY\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nMAYDAY HIDEAWAY, Mike November Hotel Tango Two, two three five eight nine nine nine eight zero\nOur position is 50°44.0′N 001°12.8′W\nWe are on fire\nWe require immediate assistance\nFive persons on board\nFire in the engine room, we are preparing the liferaft\nOver" },
  { t:"Relay after a sighting", k:"MAYDAY RELAY", sc:"You see a red flare about three miles away, bearing 090° true. You waited, no coast station answered and the boat in distress is not identified.",
    sol:"MAYDAY RELAY, MAYDAY RELAY, MAYDAY RELAY\nAll stations, all stations, all stations\nThis is HIDEAWAY, HIDEAWAY, HIDEAWAY\nCall sign Mike November Hotel Tango Two, MMSI two three five eight nine nine nine eight zero\nRed flare sighted bearing zero nine zero degrees true, distance approximately three miles\nMy position is 50°44.0′N 001°12.8′W\nVessel in distress not identified\nOver" }
];

const selfCheck = [
  "I listened before transmitting",
  "I chose the right priority (Mayday, Pan Pan, Sécurité, routine)",
  "I chose the right channel and power",
  "I identified myself (name and, in emergencies, call sign and MMSI)",
  "I used the prowords: Over, Out, Received, Say again",
  "I spoke slowly and clearly, in short sentences",
  "I gave the position digit by digit"
];

/* ---------- Quick cards ---------- */
const cards = [
  { t:"MAYDAY · distress", col:"#d7261e", s:[
    "DSC alert: switch on the radio, choose the nature of distress, lift the cover and hold DISTRESS for about 5 seconds",
    "Channel 16, high power 25 W, speak slowly and clearly",
    "MIRPDANIO: Mayday ×3 · Identification · Repetition · Position · Distress · Assistance · Number · Information · Over",
    "After the acknowledgement stay on 16 and answer the questions"]},
  { t:"PAN PAN · urgency", col:"#e8890c", s:[
    "Radio on, high power",
    "DSC urgency announcement to all ships",
    "Channel 16: PAN PAN ×3 · All stations ×3 · This is ×3 · call sign and MMSI · Position · nature of the urgency · help required · persons on board · Over"]},
  { t:"SÉCURITÉ · safety", col:"#1f7a3a", s:[
    "Radio on, high power",
    "DSC safety announcement to all ships",
    "Channel 16 (or the channel given): SÉCURITÉ ×3 · All stations ×3 · This is ×3 · Position · the danger or the warning · Out"]},
  { t:"MAYDAY RELAY · voice only", col:"#9c1d17", s:[
    "Wait about 5 minutes: has the Coastguard acknowledged?",
    "If not: MAYDAY RELAY ×3 · coast station or All stations ×3 · This is ×3 · the message of the boat in distress"]},
  { t:"DSC false alarm", col:"#3d5566", s:[
    "Switch the radio off at once",
    "Switch on again, channel 16, high power",
    "All stations ×3 · This is ×3 · Cancel my distress alert · I say again, cancel my distress alert · Out",
    "Keep listening on 16"]},
  { t:"Final checklist", col:"#0b4f6c", s:[
    "Say the whole Mayday aloud; Pan Pan and Sécurité by heart",
    "Channels: 16, 70, 6/8/72/77, 80, 13, 67, 11/12/14",
    "Phonetic alphabet and numbers digit by digit",
    "Range formula: 3 × √h",
    "False alarm: switch off at once, switch on again on 16, cancel by voice",
    "In the exam: listen before transmitting; right priority, right procedure, short sentences; do not get stuck on a word"]}
];

return { chapters, study, phonetic, digits, channels, prowords, glossary, mids, quiz, procedures, which, scenarios, selfCheck, cards };
})();
