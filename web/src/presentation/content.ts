// Everything the presentation says and shows. Server-only on purpose: the quiz
// page passes it to the client components as props, so none of it sits in a
// public JS chunk while the quiz is hidden. Import only types from here in
// "use client" files.

export type Stat = { label: string; home: number; away: number; unit?: string };

export type MatchCard = {
  id: string;
  tab: string;
  home: string;
  away: string;
  score: string;
  meta: string;
  stats: Stat[];
  facts: string[];
  source: string;
};

export type Role = "gk" | "def" | "wide" | "mid" | "att" | "fb" | "ten";
// x: 0 (left touchline) to 100 (right). y: 0 (own goal line) to 100.
export type Spot = readonly [x: number, y: number, role: Role];

export type Formation = {
  id: string;
  name: string;
  summary: string;
  gain: number;
  risk: number;
  spots: readonly Spot[];
};

export type Plan = {
  id: string;
  name: string;
  summary: string;
  gain: number;
  risk: number;
  // Chance, in percent, that the opponent counters your counter-move.
  counterCounter: number;
  // Bar lengths on the choice card, 0 to 1.
  gainBar: number;
  riskBar: number;
};

export type Move = "tuck" | "widen" | "push" | "drop" | "hold";

export type QuizOption = {
  label: string;
  score: number;
  you: Move;
  they: Move;
  feedback: string;
};

export type QuizRound = {
  label: string;
  situation: string;
  // How both teams stand when the situation is put to the coach.
  start: { you: Move; they: Move };
  options: QuizOption[];
};

export type Outcome = { title: string; body: string };

export type Attribute = { key: string; label: string };

export type Trait = { key: string; label: string; profile?: boolean; implication: string };

export type DortmundPlayer = {
  id: string;
  name: string;
  years: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  facts: { label: string; value: string; note: string }[];
  ratings: Record<string, { value: number; note: string }>;
  traits: string[];
};

const canadaQatar: MatchCard = {
  id: "can-qat",
  tab: "1 · Canada–Qatar",
  home: "Canada",
  away: "Qatar",
  score: "6–0",
  meta: "VM 2026, gruppe B · 18. juni · Vancouver",
  stats: [
    { label: "Ballbesittelse", home: 79, away: 21, unit: "%" },
    { label: "Skudd", home: 32, away: 2 },
    { label: "Forventede mål (xG)", home: 4.6, away: 0.22 },
  ],
  facts: [
    "Jonathan David scoret hat-trick.",
    "Ismaël Koné ble båret ut med brukket legg etter 51 minutter.",
    "Maxime Crépeau sto i mål og fikk ikke ett skudd mot seg.",
  ],
  source: "Tall: EspecialMundial og FIFA.",
};

const swissBosnia: MatchCard = {
  id: "sui-bih",
  tab: "3 · Sveits",
  home: "Sveits",
  away: "Bosnia",
  score: "4–1",
  meta: "VM 2026, gruppe B · 18. juni · 0–0 til pause",
  stats: [
    { label: "Ballbesittelse", home: 62, away: 38, unit: "%" },
    { label: "Skudd", home: 13, away: 5 },
    { label: "Forventede mål (xG)", home: 2.06, away: 0.23 },
  ],
  facts: [
    "Alle fem målene kom de siste 30 minuttene.",
    "Johan Manzambi (20) kom inn fra benken og scoret to.",
    "EM 2024: Sveits slo Italia 2–0 og røk først ut på straffer mot England i kvartfinalen.",
  ],
  source: "Tall: EspecialMundial og FIFA.",
};

const swissCanada: MatchCard = {
  id: "sui-can",
  tab: "5 · Fasit",
  home: "Sveits",
  away: "Canada",
  score: "2–1",
  meta: "VM 2026, gruppe B · 24. juni · Vancouver",
  stats: [
    { label: "Ballbesittelse", home: 55, away: 45, unit: "%" },
    { label: "Skudd", home: 6, away: 13 },
    { label: "Skudd på mål", home: 4, away: 7 },
    { label: "Forventede mål (xG)", home: 1.11, away: 1.66 },
  ],
  facts: [
    "Canada hadde flest skudd og høyest xG, og tapte likevel.",
    "Vargas scoret etter 46 minutter på pasning fra Manzambi. Manzambi scoret selv etter 57.",
    "Gregor Kobel ble kåret til banens beste.",
  ],
  source: "Tall: ESPN.",
};

const formations: Formation[] = [
  {
    id: "3-3-1-3",
    name: "3-3-1-3",
    summary: "Tre brede angripere går på rommet bak backene deres. Bare tre bak.",
    gain: 0.85,
    risk: 0.7,
    spots: [
      [50, 5, "gk"],
      [28, 20, "def"],
      [50, 17, "def"],
      [72, 20, "def"],
      [24, 40, "wide"],
      [50, 36, "mid"],
      [76, 40, "wide"],
      [50, 54, "mid"],
      [16, 72, "wide"],
      [50, 76, "att"],
      [84, 72, "wide"],
    ],
  },
  {
    id: "4-1-2-1-2",
    name: "4-1-2-1-2 (smal diamant)",
    summary: "Tetter midten der de er sterkest. Ingen bredde å angripe med.",
    gain: 0.4,
    risk: 0.25,
    spots: [
      [50, 5, "gk"],
      [15, 24, "wide"],
      [38, 19, "def"],
      [62, 19, "def"],
      [85, 24, "wide"],
      [50, 33, "mid"],
      [36, 46, "mid"],
      [64, 46, "mid"],
      [50, 58, "mid"],
      [40, 74, "att"],
      [60, 74, "att"],
    ],
  },
  {
    id: "3-1-4-2",
    name: "3-1-4-2",
    summary: "Vingbackene gir bredde, og ankeret dekker rommet foran stopperne.",
    gain: 0.65,
    risk: 0.4,
    spots: [
      [50, 5, "gk"],
      [28, 20, "def"],
      [50, 17, "def"],
      [72, 20, "def"],
      [50, 32, "mid"],
      [10, 46, "wide"],
      [38, 48, "mid"],
      [62, 48, "mid"],
      [90, 46, "wide"],
      [40, 72, "att"],
      [60, 72, "att"],
    ],
  },
];

const opponent: Formation = {
  id: "4-2-2-2",
  name: "4-2-2-2",
  summary: "Smalt lag med to tiere mellom linjene. Bredden kommer fra backene.",
  gain: 0,
  risk: 0,
  spots: [
    [50, 5, "gk"],
    [15, 26, "fb"],
    [38, 20, "def"],
    [62, 20, "def"],
    [85, 26, "fb"],
    [40, 38, "mid"],
    [60, 38, "mid"],
    [32, 56, "ten"],
    [68, 56, "ten"],
    [42, 74, "att"],
    [58, 74, "att"],
  ],
};

const plans: Plan[] = [
  {
    id: "press",
    name: "Høyt press",
    summary: "Vinn ballen høyt. Åpner rom bak egen forsvarslinje.",
    gain: 0.1,
    risk: 0.15,
    counterCounter: 60,
    gainBar: 0.8,
    riskBar: 0.7,
  },
  {
    id: "block",
    name: "Lav blokk",
    summary: "Ligg lavt og kompakt. Lite risiko, og lite å angripe med.",
    gain: -0.2,
    risk: -0.15,
    counterCounter: 25,
    gainBar: 0.35,
    riskBar: 0.25,
  },
  {
    id: "counter",
    name: "Kontring",
    summary: "Slipp dem fram, og gå fort på rommet bak backene.",
    gain: 0.05,
    risk: 0,
    counterCounter: 45,
    gainBar: 0.65,
    riskBar: 0.45,
  },
];

const rounds: QuizRound[] = [
  {
    label: "1 · Utgangspunkt",
    start: { you: "hold", they: "hold" },
    situation:
      "De to tierne deres finner rommet mellom kantspillerne og stopperne dine. Hva gjør du?",
    options: [
      {
        label: "Kantene trekker inn og tetter midten",
        score: 1,
        you: "tuck",
        they: "widen",
        feedback:
          "Rommet til tierne er borte. Men de svarer: backene deres går høyt og bredt på den åpne kanten.",
      },
      {
        label: "Hold formasjonen",
        score: 0.35,
        you: "hold",
        they: "push",
        feedback: "Tierne får stå fritt mellom linjene, og hele laget deres flytter seg oppover.",
      },
      {
        label: "Flytt hele laget høyere",
        score: 0.15,
        you: "push",
        they: "push",
        feedback: "Rommet bak deg vokser, og tierne står fortsatt fritt.",
      },
    ],
  },
  {
    label: "2 · Deres mottrekk",
    start: { you: "tuck", they: "widen" },
    situation: "Nå angriper de langs sidene med backene. Midten din er tett. Hva gjør du?",
    options: [
      {
        label: "Kantene går ut igjen og møter backene",
        score: 1,
        you: "widen",
        they: "tuck",
        feedback:
          "Kanten er dekket igjen. De svarer med å gå tilbake gjennom midten: det er kontre-kontringen.",
      },
      {
        label: "Fall dypere med hele laget",
        score: 0.55,
        you: "drop",
        they: "push",
        feedback: "Du tåler innleggene, men gir fra deg banen og kommer deg ikke ut.",
      },
      {
        label: "Bli stående smalt",
        score: 0.1,
        you: "hold",
        they: "widen",
        feedback: "Backene deres får løpe fritt, og innleggene kommer.",
      },
    ],
  },
  {
    label: "3 · Ditt valg",
    start: { you: "hold", they: "push" },
    situation: "De har kontret mottrekket ditt. Det står 0–0 med ti minutter igjen. Bli eller bytt?",
    options: [
      {
        label: "Hold planen, og gå på rommet bak backene deres",
        score: 1,
        you: "push",
        they: "drop",
        feedback: "Backene deres står høyt. Du vinner ballen og har rom å løpe i.",
      },
      {
        label: "Bytt til det tryggeste: alle bak ballen",
        score: 0.5,
        you: "drop",
        they: "push",
        feedback: "Du slipper ikke inn noe, men du skaper heller ingenting.",
      },
      {
        label: "Alle fram",
        score: 0.1,
        you: "push",
        they: "hold",
        feedback: "De har fire mann igjen foran et åpent forsvar.",
      },
    ],
  },
];

const attributes: Attribute[] = [
  { key: "finishing", label: "Avslutning" },
  { key: "pace", label: "Fart" },
  { key: "technique", label: "Teknikk" },
  { key: "physique", label: "Fysikk" },
  { key: "reading", label: "Spilleforståelse" },
  { key: "workRate", label: "Arbeidsrate" },
];

const traits: Trait[] = [
  {
    key: "young",
    label: "Kom før fylte 22",
    implication: "Hent spillere før de er ferdig utviklet.",
  },
  {
    key: "teen",
    label: "Tenåring ved ankomst",
    implication: "Tør å hente tenåringer rett inn i A-stallen.",
  },
  {
    key: "smallerClub",
    label: "Hentet fra en mindre klubb",
    implication: "Let i klubber og ligaer under eget nivå.",
  },
  {
    key: "cheap",
    label: "Kostet €15 mill. eller mindre",
    implication: "Kjøp før markedet har priset inn talentet.",
  },
  {
    key: "minutes",
    label: "Spilletid på A-laget første sesong",
    implication: "Gi spilletid første sesong. Ingen råtner på benken.",
  },
  {
    key: "starter",
    label: "Fast i startelleveren fra første sesong",
    implication: "Gi ansvar tidlig, før spilleren er komfortabel.",
  },
  {
    key: "soldHigh",
    label: "Solgt for over €50 mill.",
    implication: "Utvikling er også økonomi: salg betaler for neste kull.",
  },
  {
    key: "striker",
    label: "Spiss",
    profile: true,
    implication: "Mål er den dyreste egenskapen å kjøpe ferdig. Utvikle spissene selv.",
  },
  {
    key: "fast",
    label: "Fart 17 eller mer",
    profile: true,
    implication: "Fart gir rom bak forsvar som står høyt.",
  },
  {
    key: "strong",
    label: "Fysikk 16 eller mer",
    profile: true,
    implication: "Vurder modning, ikke størrelse: fysikken kom med årene.",
  },
  {
    key: "reads",
    label: "Spilleforståelse 15 eller mer",
    profile: true,
    implication: "Let etter spilleforståelse. Den kan måles i valgene spilleren tar.",
  },
  {
    key: "works",
    label: "Arbeidsrate 15 eller mer",
    profile: true,
    implication: "Arbeidsrate bærer presspillet.",
  },
];

const players: DortmundPlayer[] = [
  {
    id: "lewandowski",
    name: "Lewandowski",
    years: "2010–14",
    image: "/ikstart/lewandowski.webp",
    imageWidth: 495,
    imageHeight: 520,
    facts: [
      { label: "Alder ved ankomst", value: "21 år", note: "Fra Lech Poznań sommeren 2010." },
      { label: "Pris inn", value: "ca. €4,5 mill.", note: "Den billigste av de fire." },
      { label: "Pris ut", value: "gratis", note: "Gikk til Bayern München da kontrakten løp ut." },
      { label: "Tall", value: "74 seriemål", note: "På 131 seriekamper." },
      { label: "Første sesong", value: "innbytter", note: "Klopp brukte ham mest fra benken, så ble han førstevalg." },
    ],
    ratings: {
      finishing: { value: 18, note: "74 seriemål på 131 kamper." },
      pace: { value: 13, note: "Aldri den raskeste. Vant på timing." },
      technique: { value: 16, note: "Mottak og avslutning med begge bein." },
      physique: { value: 16, note: "Holdt unna midtstoppere med ryggen mot mål." },
      reading: { value: 17, note: "Bevegelsen i feltet var det som skilte ham ut." },
      workRate: { value: 15, note: "Første mann i presset til Klopp." },
    },
    traits: ["young", "smallerClub", "cheap", "minutes", "striker", "strong", "reads", "works"],
  },
  {
    id: "dembele",
    name: "Dembélé",
    years: "2016–17",
    image: "/ikstart/dembele.webp",
    imageWidth: 720,
    imageHeight: 520,
    facts: [
      { label: "Alder ved ankomst", value: "19 år", note: "Fra Rennes sommeren 2016." },
      { label: "Pris inn", value: "ca. €15 mill.", note: "Etter én sesong i Ligue 1." },
      { label: "Pris ut", value: "€105 mill.", note: "Solgt til Barcelona ett år senere." },
      { label: "Tall", value: "31 målpoeng", note: "10 mål og 21 målgivende på 49 kamper." },
      { label: "Første sesong", value: "starter", note: "Tuchel lot ham spille nesten hver kamp." },
    ],
    ratings: {
      finishing: { value: 12, note: "10 mål på 49 kamper." },
      pace: { value: 19, note: "Den raskeste av de fire." },
      technique: { value: 18, note: "Dribler like godt med begge bein." },
      physique: { value: 10, note: "Lett og skadeutsatt." },
      reading: { value: 13, note: "Valgene var ujevne, men 21 målgivende." },
      workRate: { value: 11, note: "Mest verdt med ballen." },
    },
    traits: ["young", "teen", "smallerClub", "cheap", "minutes", "starter", "soldHigh", "fast"],
  },
  {
    id: "haaland",
    name: "Haaland",
    years: "2020–22",
    image: "/ikstart/haaland.webp",
    imageWidth: 621,
    imageHeight: 520,
    facts: [
      { label: "Alder ved ankomst", value: "19 år", note: "Fra Salzburg i januar 2020." },
      { label: "Pris inn", value: "ca. €20 mill.", note: "Utkjøpsklausul." },
      { label: "Pris ut", value: "ca. €60 mill.", note: "Solgt til Manchester City." },
      { label: "Tall", value: "86 mål", note: "På 89 kamper." },
      { label: "Første sesong", value: "starter", note: "Rett inn som førstespiss fra første uke." },
    ],
    ratings: {
      finishing: { value: 19, note: "86 mål på 89 kamper." },
      pace: { value: 18, note: "Løpene i bakrom avgjorde kamper." },
      technique: { value: 13, note: "Enkel i spillet, effektiv foran mål." },
      physique: { value: 19, note: "Størrelse og fart sammen." },
      reading: { value: 15, note: "Vet hvor ballen havner i feltet." },
      workRate: { value: 14, note: "Presser i rykk." },
    },
    traits: [
      "young",
      "teen",
      "smallerClub",
      "minutes",
      "starter",
      "soldHigh",
      "striker",
      "fast",
      "strong",
      "reads",
    ],
  },
  {
    id: "bellingham",
    name: "Bellingham",
    years: "2020–23",
    image: "/ikstart/bellingham.webp",
    imageWidth: 377,
    imageHeight: 520,
    facts: [
      { label: "Alder ved ankomst", value: "17 år", note: "Fra Birmingham sommeren 2020." },
      { label: "Pris inn", value: "ca. £25 mill.", note: "Den dyreste av de fire." },
      { label: "Pris ut", value: "€103 mill.", note: "Solgt til Real Madrid." },
      { label: "Tall", value: "92 seriekamper", note: "Før han fylte 20." },
      { label: "Første sesong", value: "starter", note: "Fast plass og ansvar som 17-åring." },
    ],
    ratings: {
      finishing: { value: 13, note: "Målene kom senere i karrieren." },
      pace: { value: 15, note: "Rask nok til å bære ballen gjennom midtbanen." },
      technique: { value: 16, note: "Trygg under press." },
      physique: { value: 16, note: "Vant dueller mot voksne som 17-åring." },
      reading: { value: 17, note: "Kaptein som 19-åring." },
      workRate: { value: 19, note: "Dekker hele banen." },
    },
    traits: [
      "young",
      "teen",
      "smallerClub",
      "minutes",
      "starter",
      "soldHigh",
      "strong",
      "reads",
      "works",
    ],
  },
];

export const presentation = {
  nav: { back: "Tilbake", next: "Videre", start: "Start", restart: "Prøv et annet oppsett" },
  steps: {
    intro: "Start",
    hook: "Fellen",
    club: "IK Start",
    dortmund: "Dortmund",
    dashboard: "Trenerpanelet",
    sim: "Nøkkelpunktene",
    quiz: "Kontringen",
  },
  demoNote: "Demo, oppdiktede data.",

  intro: {
    label: "Prosjekt 2 · Måle og utvikle IK Start-identiteten",
    title: "Vi lærer IK Starts data å lære",
    body: "I dag er du treneren. Du får se det vi så, lese dataene slik treneren skal lese dem, og ta valgene selv.",
    people: "Paulius, Per Rai, Andre', Benjamin og Kevin",
  },

  hook: {
    label: "Hvorfor trengs dette?",
    title: "Jeg stolte på siste kamp, og det var en felle",
    matches: { canadaQatar, swissBosnia, swissCanada },
    headlines: {
      tab: "2 · Overskriftene",
      intro: "Dette leste alle dagen etter.",
      items: [
        {
          text: "Jonathan David scores treble but Ismael Kone suffers bad injury as Jesse Marsch's side sit on brink of knockouts",
          source: "Sky Sports",
        },
        {
          text: "Canada routs Qatar 6-0 for historic first win at FIFA World Cup",
          source: "The Canadian Press",
        },
        {
          text: "Canada Earns Historic First-Ever Victory at a FIFA World Cup in 6-0 Rout Over Qatar",
          source: "Inter Miami CF",
        },
      ],
    },
    read: {
      tab: "4 · Min vurdering",
      intro: "Jeg sammenlignet bare forsvaret, fordi gode spisser ikke veier opp for et svakt forsvar.",
      rows: [
        {
          area: "Keeper",
          swiss: "Gregor Kobel, førstekeeper",
          canada: "Maxime Crépeau, reserve",
          edge: "swiss",
        },
        {
          area: "Forsvar",
          swiss: "Manuel Akanji, den jeg så som trusselen",
          canada: "Uten Koné foran seg etter beinbruddet",
          edge: "swiss",
        },
        {
          area: "Midtbane",
          swiss: "Granit Xhaka styrer tempoet",
          canada: "Koné ute",
          edge: "swiss",
        },
        {
          area: "Angrep",
          swiss: "Johan Manzambi, 20 år og ukjent for de fleste",
          canada: "Jonathan David, stjernen, hat-trick sist",
          edge: "canada",
        },
      ],
      verdict: "Tre av fire pekte mot Sveits. Jeg tippet Canada likevel.",
    },
    lesson: {
      seen: {
        tab: "Det alle så",
        points: [
          "6–0 i forrige kamp",
          "Hat-trick av Jonathan David",
          "Hjemmebane i Vancouver",
        ],
      },
      history: {
        tab: "Det historikken sa",
        points: [
          "Sveits har vært samspilt og taktisk sterkt siden EM 2024",
          "Midtbanen sliter ut motstanderen over 90 minutter",
          "Manzambi hadde allerede avgjort én kamp fra benken",
        ],
      },
      conclusion: "Siste form er en felle. Historikken viser hvem laget er.",
    },
  },

  club: {
    label: "Oppdragsgiver",
    title: "IK Start vil ha en ung stall som likevel vinner",
    tiles: [
      { value: "<25", text: "mål for snittalder i A-lagsstallen" },
      { value: "2026", text: "tilbake i Eliteserien, første sesong siden 2020" },
      { value: "0", text: "ansatte i IT, så løsningen må gå av seg selv" },
      { value: "3", text: "AI-prosjekter som henger sammen. Vårt er nummer 2" },
    ],
    arena: { image: "/ikstart/sor-arena.webp", width: 640, height: 539, caption: "Sør Arena, Kristiansand. Vi får base i møterommet her." },
    tech: [
      {
        name: "Supabase",
        image: "/ikstart/supabase.webp",
        width: 640,
        height: 126,
        text: "Klubbens database: helse, styrke, posisjon og statistikk for hver spiller. De kaller den selv en slags football manager.",
      },
      {
        name: "Wyscout",
        image: "/ikstart/wyscout.webp",
        width: 562,
        height: 126,
        text: "Hver hendelse i hver kamp, som et punkt på banen. Klubben har full tilgang.",
      },
    ],
    question: "Hva gjør de mest vellykkede unge lagene annerledes, og hva kan IK Start lære av dem?",
    stepsLabel: "Klubben har delt spørsmålet i fire steg",
    steps: [
      {
        title: "Finn lagene",
        points: [
          "Snittalder under 25–26",
          "Hva bruker klubben på lønn og overganger?",
          "Hvor ender de på tabellen, målt mot pengebruken?",
          "Slår de jevnlig klubber som bruker mye mer?",
        ],
      },
      {
        title: "Forstå spillet",
        points: [
          "Hvilke formasjoner bruker de?",
          "Ballbesittelse eller direkte spill?",
          "Hvor hardt presser de, og hvor ofte vinner de ballen tilbake?",
          "Hva gjør de rett etter at de vinner eller mister ballen?",
        ],
      },
      {
        title: "Finn fellestrekk",
        points: [
          "Går spillestil, taktikk, fysikk eller spillerprofiler igjen?",
          "Rekrutterer og utvikler de spillere på samme måte?",
        ],
      },
      {
        title: "Bruk det i IK Start",
        points: [
          "Spillestil: hvilke prinsipper skal kjennetegne oss?",
          "Rekruttering: hvilke spillere skal vi lete etter?",
        ],
      },
    ],
  },

  dortmund: {
    label: "Steg 1 til 3 i praksis",
    title: "Første eksempel: slik bygger Dortmund unge lag",
    pick: "Velg én til fire spillere og sammenlign dem.",
    ratingsLabel: "Profil i Dortmund-årene, skala 1–20",
    ratingsNote: "Profilene er vår vurdering, slik de ville stått i klubbens egen football manager.",
    attributes,
    traits,
    players,
    compare: {
      title: "Fellestrekk",
      question:
        "Går spillestil, taktikk, fysikk eller spillerprofiler igjen i de vellykkede unge lagene?",
      one: "Én spiller er en historie, ikke et mønster. Velg flere.",
      shared: "Dette har alle de valgte til felles",
      differs: "Dette skiller dem",
      noProfile:
        "Ingen felles spillertype. Det som går igjen, er alder, pris og tillit, ikke posisjon eller fysikk.",
      someProfile: "Her går også en spillerprofil igjen.",
      forClub: "For IK Start",
    },
    academy: {
      title: "Dette gjør akademiet annerledes",
      items: [
        "Flytter talenter opp tidlig, før de er komfortable",
        "Bio-banding: etter biologisk modning, ikke fødselsår",
        "Ingen råtner på benken: åpenhet, tillit og en ærlig vei ut",
        "Ser forbi fysisk størrelse: utvikling foran ungdomsresultater",
      ],
    },
    money: "Kjøpt for rundt €70 mill. til sammen, solgt for rundt €270 mill.",
  },

  dashboard: {
    label: "Du er treneren",
    title: "Bredt til smalt i fire faser, så velger du",
    brief: "Neste motstander spiller 4-2-2-2. Les dem i fire faser før du ser valgene.",
    opponent,
    phases: [
      {
        name: "Hele bildet",
        text: "Alt motstanderen gjorde med ballen i de siste kampene. Hvert punkt er én hendelse.",
      },
      {
        name: "Mønstrene",
        text: "Det som gjentar seg: de bygger gjennom midten, til tierne mellom linjene. Backene går høyt.",
      },
      {
        name: "Åpningene",
        text: "Der de er sårbare: rommet bak backene når de har gått fram.",
      },
      {
        name: "Valgene",
        text: "Velg formasjon og plan. Ingen av dem er anbefalt.",
      },
    ],
    lockedNote: "Fasene kommer i fast rekkefølge, så det første tallet ikke styrer valget.",
    formationLabel: "Formasjon",
    planLabel: "Plan",
    gain: "Gevinst",
    risk: "Risiko",
    counterCounter: "Sjanse for kontre-kontring",
    formations,
    plans,
    decided: "Treneren bestemmer. Vi gir ingen fasit og ingen garanti.",
  },

  sim: {
    label: "Dataene",
    title: "AI-en følger nøkkelpunktene, ikke hvert datapunkt",
    intro:
      "En kamp er rundt 1 700 hendelser. Spill av de 90 minuttene, og pek på en spiller for å se hvem spilleren henger sammen med uten ball.",
    start: "Start kampen",
    pause: "Pause",
    resume: "Fortsett",
    again: "Spill av på nytt",
    speed: "Hastighet",
    modeRaw: "Alle datapunkter",
    modeKey: "Nøkkelpunkter",
    hint: "Pek på en spiller.",
    you: "Laget ditt",
    them: "Motstanderen",
    nearest: "Nærmeste medspiller",
    longest: "Lengste lenke",
    longGap: "Lange gap er lettere å miste ballen i.",
    support: "Støtte bak",
    supportYes: "ja, så spilleren kan ta større risiko",
    supportNo: "nei",
    farthest: "Lengst fra spillet akkurat nå.",
    path: "Den gule stripen er stien spilleren har gått de siste minuttene, uten ball.",
    stats: [
      { value: "ca. 1 700", text: "hendelser per kamp" },
      { value: "ca. 400 000", text: "per sesong i Eliteserien" },
      { value: "3,25 mill.", text: "i Wyscouts åpne datasett" },
    ],
  },

  quiz: {
    label: "Systemet lærer fortløpende",
    title: "Kontrer du dem, kontrer de kontringen",
    setup: "Du valgte",
    rounds,
    legend: "Gul: spillerne som flytter seg. Hvit: laget ditt. Rød: motstanderen.",
    next: "Neste situasjon",
    finish: "Se utfallet",
    structure: "Strukturell risiko",
    execution: "Gjennomføring",
    formula: "Utfall = strukturell risiko × gjennomføring",
    outcomes: {
      score: {
        title: "Dere scorer",
        body: "Oppsettet tålte kontre-kontringen, og valgene underveis traff. Strukturen gjorde jobben, ikke flaks.",
      },
      tie: {
        title: "Uavgjort",
        body: "Trygt, men uten gjennombrudd. Systemet skal også vise når en kamp står stille, ikke love seire.",
      },
      concede: {
        title: "Dere slipper inn",
        body: "Strukturen var for åpen. Gode svar underveis redder ikke et oppsett som gir fra seg rommet dataene advarte om.",
      },
    } satisfies Record<string, Outcome>,
    closing: "Det er dette systemet skal gjøre for IK Start: vise hva motstanderen pleier å gjøre etter mottrekket ditt.",
    toolsLabel: "Verktøyene bak",
    tools: [
      { name: "kloppy", href: "https://github.com/PySport/kloppy" },
      { name: "socceraction", href: "https://github.com/ML-KULeuven/socceraction" },
      { name: "mplsoccer", href: "https://github.com/andrewRowlinson/mplsoccer" },
      { name: "DuckDB", href: "https://github.com/duckdb/duckdb" },
      { name: "KNIME", href: "https://github.com/knime/knime-core" },
      { name: "Supabase", href: "https://github.com/supabase/supabase" },
    ],
  },
};

export type PresentationContent = typeof presentation;
