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
  // What this choice cost or gave, shown in the review after the match.
  lesson: string;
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
  lesson: string;
};

export type Move = "tuck" | "widen" | "push" | "drop";
// What the opponent is doing right now.
export type Threat = "middle" | "wide" | "forward" | "back";

// What happens when you answer a threat with a move.
export type Reply = { score: number; next: Threat; feedback: string };

export type ThreatCard = {
  situation: string;
  short: string;
  best: Move;
  why: string;
  replies: Record<Move, Reply>;
};

export type Outcome = { title: string; body: string };

export type Attribute = { key: string; label: string };

export type Trait = { key: string; label: string; profile?: boolean; implication: string };

// One box in the system diagram. `game` names the step that demonstrates it.
export type SystemNode = {
  id: string;
  icon: string;
  name: string;
  sub: string;
  detail: string;
  game?: "dashboard" | "sim" | "quiz";
  href?: string;
};

export type SystemGroup = { name: string; note: string; nodes: SystemNode[] };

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
  tab: "1. Canada–Qatar",
  home: "Canada",
  away: "Qatar",
  score: "6–0",
  meta: "VM 2026, gruppe B, 18. juni, Vancouver",
  stats: [
    { label: "Ballbesittelse", home: 79, away: 21, unit: "%" },
    { label: "Skudd", home: 32, away: 2 },
    { label: "Forventede mål (xG)", home: 4.6, away: 0.22 },
  ],
  facts: [
    "Jonathan David scoret hat-trick.",
    "Ismael Kone ble båret ut med brukket legg etter 51 minutter.",
    "Maxime Crepeau sto i mål og fikk ikke ett skudd mot seg.",
  ],
  source: "Tall: EspecialMundial og FIFA.",
};

const swissBosnia: MatchCard = {
  id: "sui-bih",
  tab: "3. Sveits",
  home: "Sveits",
  away: "Bosnia",
  score: "4–1",
  meta: "VM 2026, gruppe B, 18. juni, 0–0 til pause",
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
  tab: "5. Fasit",
  home: "Sveits",
  away: "Canada",
  score: "2–1",
  meta: "VM 2026, gruppe B, 24. juni, Vancouver",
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
    lesson:
      "3-3-1-3 ga deg tre mann i rommet bak backene deres, men bare tre bak mot to spisser og to tiere.",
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
    lesson: "Diamanten stengte midten deres, men uten bredde hadde du ingen i rommet bak backene.",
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
    lesson:
      "3-1-4-2 ga bredde fra vingbackene og et anker foran stopperne: balansert mot et smalt lag.",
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
  lesson: "",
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
    lesson:
      "Høyt press ga mer å vinne, men åpnet rommet bak deg. Det var 60 % sjanse for at de kontret mottrekket.",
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
    lesson: "Lav blokk holdt risikoen nede, men ga deg lite å angripe med.",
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
    lesson: "Kontring lot dem komme og brukte rommet bak backene deres, uten å åpne ditt eget.",
  },
];

const threats: Record<Threat, ThreatCard> = {
  middle: {
    situation:
      "De spiller gjennom midten: de to tierne finner rommet mellom kantene og stopperne dine.",
    short: "De gikk gjennom midten",
    best: "tuck",
    why: "Tierne lever av rommet mellom linjene. Trekker kantene inn, er det rommet borte.",
    replies: {
      tuck: {
        score: 1,
        next: "wide",
        feedback:
          "Rommet til tierne er borte. De svarer: backene deres går høyt og bredt på den åpne kanten.",
      },
      drop: {
        score: 0.5,
        next: "forward",
        feedback:
          "Du tetter foran eget mål, men gir fra deg banen. Hele laget deres flytter seg fram.",
      },
      push: {
        score: 0.25,
        next: "middle",
        feedback: "Du presser, men tierne står fritt bak presset. De spiller seg gjennom igjen.",
      },
      widen: {
        score: 0.1,
        next: "middle",
        feedback: "Midten blir enda åpnere. Tierne får ballen vendt mot mål.",
      },
    },
  },
  wide: {
    situation: "De angriper langs sidene: backene deres står høyt og bredt.",
    short: "De gikk langs sidene",
    best: "widen",
    why: "Backene deres er eneste bredde de har. Møter kantene dine dem, er innleggene borte.",
    replies: {
      widen: {
        score: 1,
        next: "middle",
        feedback: "Kanten er dekket. De går tilbake gjennom midten: det er kontre-kontringen.",
      },
      push: {
        score: 0.8,
        next: "back",
        feedback:
          "Backene deres står høyt, så du vinner ballen og har rom bak dem. De må løpe hjemover.",
      },
      drop: {
        score: 0.55,
        next: "forward",
        feedback: "Du tåler innleggene, men kommer deg ikke ut. De flytter hele laget fram.",
      },
      tuck: {
        score: 0.1,
        next: "wide",
        feedback: "Backene deres får løpe fritt, og innleggene kommer.",
      },
    },
  },
  forward: {
    situation: "Hele laget deres har flyttet seg fram og holder deg lavt.",
    short: "De flyttet hele laget fram",
    best: "push",
    why: "Når hele laget deres står høyt, er rommet bak dem størst. Da må du ut.",
    replies: {
      push: {
        score: 0.9,
        next: "back",
        feedback: "Du vinner ballen og går i rommet bak dem. De må løpe hjemover.",
      },
      tuck: {
        score: 0.55,
        next: "wide",
        feedback: "Midten holder, men de flytter ballen ut til backene.",
      },
      widen: {
        score: 0.45,
        next: "middle",
        feedback: "Du dekker sidene, og de går gjennom midten i stedet.",
      },
      drop: {
        score: 0.3,
        next: "forward",
        feedback: "Du ligger enda lavere, og de blir stående rundt feltet ditt.",
      },
    },
  },
  back: {
    situation: "De har falt av og ligger lavt i egen halvdel.",
    short: "De falt av",
    best: "push",
    why: "Et lag som har falt av, skal holdes der. Slipper du presset, kommer de tilbake.",
    replies: {
      push: {
        score: 0.9,
        next: "middle",
        feedback: "Du holder dem nede. Når de først kommer ut, er det gjennom midten.",
      },
      widen: {
        score: 0.7,
        next: "middle",
        feedback: "Du strekker dem i bredden. De svarer med å spille seg ut gjennom midten.",
      },
      tuck: {
        score: 0.5,
        next: "wide",
        feedback: "Du står smalt, så de får fred til å gå ut på sidene.",
      },
      drop: {
        score: 0.3,
        next: "forward",
        feedback: "Du gir dem banen tilbake, og hele laget deres flytter seg fram.",
      },
    },
  },
};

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
      {
        label: "Første sesong",
        value: "innbytter",
        note: "Klopp brukte ham mest fra benken, så ble han førstevalg.",
      },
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
    name: "Dembele",
    years: "2016–17",
    image: "/ikstart/dembele.webp",
    imageWidth: 720,
    imageHeight: 520,
    facts: [
      { label: "Alder ved ankomst", value: "19 år", note: "Fra Rennes sommeren 2016." },
      { label: "Pris inn", value: "ca. €15 mill.", note: "Etter en sesong i Ligue 1." },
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
      {
        label: "Første sesong",
        value: "starter",
        note: "Rett inn som førstespiss fra første uke.",
      },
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

const systemGroups: SystemGroup[] = [
  {
    name: "Inn",
    note: "finnes allerede",
    nodes: [
      {
        id: "wyscout",
        icon: "activity",
        name: "Wyscout",
        sub: "ca. 1 700 hendelser per kamp",
        detail:
          "Hver pasning, duell og gjenvinning i en kamp, med koordinater og tidspunkt. Klubben har full tilgang.",
      },
      {
        id: "app",
        icon: "phone",
        name: "Klubbappen",
        sub: "helse, styrke, posisjon",
        detail:
          "Klubbens egen app og database i Supabase, der de registrerer hver spiller. Vi bygger ikke den på nytt, vi legger analysen oppå.",
      },
      {
        id: "gps",
        icon: "pin",
        name: "GPS-logger",
        sub: "også bevegelse uten ball",
        detail:
          "Hvor hver spiller er, flere ganger i sekundet. Det er her bevegelsen uten ball finnes.",
      },
    ],
  },
  {
    name: "Dataflyt i KNIME",
    note: "kan overleveres og etterprøves",
    nodes: [
      {
        id: "duckdb",
        icon: "database",
        name: "DuckDB",
        sub: "rålogger blir på laptopen",
        detail: "Regner på råloggene lokalt, så klubbens database ikke fylles opp.",
        href: "https://github.com/duckdb/duckdb",
      },
      {
        id: "kloppy",
        icon: "grid",
        name: "kloppy",
        sub: "alle kilder på samme bane",
        detail:
          "Legger Wyscout, GPS og klubbdata på de samme banekoordinatene, så de kan sammenlignes.",
        href: "https://github.com/PySport/kloppy",
      },
      {
        id: "socceraction",
        icon: "coins",
        name: "socceraction",
        sub: "hva hver handling er verdt",
        detail:
          "Regner ut hvor mye hver handling øker sjansen for mål, i stedet for å telle pasninger.",
        href: "https://github.com/ML-KULeuven/socceraction",
      },
      {
        id: "anchor",
        icon: "scan",
        name: "Nøkkelpunkter",
        sub: "komprimer, sil bort støy",
        detail:
          "Som ansiktsgjenkjenning: noen få faste punkter beskriver hele bildet. Resten er støy.",
        game: "sim",
      },
      {
        id: "history",
        icon: "history",
        name: "Historikkmodell",
        sub: "flere sesonger, ikke siste kamp",
        detail:
          "Lagets historie og hver spillers egne prestasjoner over flere sesonger. Siste form er ett signal blant mange.",
      },
    ],
  },
  {
    name: "Læringsmotor",
    note: "forsterkende læring",
    nodes: [
      {
        id: "learn",
        icon: "brain",
        name: "Lærer av utfall",
        sub: "prøv, se hva som skjer, juster",
        detail:
          "Modellen prøver et trekk i en simulert kamp, ser hva motstanderen gjør, og får poeng for gode utfall. Slik lærer den hva som pleier å skje etter mottrekket ditt.",
        game: "quiz",
        href: "https://github.com/DLR-RM/stable-baselines3",
      },
      {
        id: "why",
        icon: "flask",
        name: "Hvorfor denne metoden",
        sub: "lite finjustering, lærer av gamle kamper",
        detail:
          "Vi har valgt en metode som trenger lite finjustering og kan lære av gamle kamper om igjen, så vi slipper mye prøving og feiling. Valget er ikke endelig.",
      },
      {
        id: "test",
        icon: "shield",
        name: "Test før den brukes",
        sub: "simulator og alarm",
        detail:
          "Hver ny versjon spilles mot en simulator og sammenlignes med den forrige. Blir den dårligere, går en alarm, og den gamle beholdes.",
        href: "https://github.com/google-research/football",
      },
    ],
  },
  {
    name: "Ut",
    note: "til treneren og klubben",
    nodes: [
      {
        id: "panels",
        icon: "dashboard",
        name: "Trenerpanelet",
        sub: "fire faser, ingen anbefaling",
        detail:
          "Hele bildet, mønstrene, åpningene og valgene, alltid i samme rekkefølge. Treneren bestemmer.",
        game: "dashboard",
      },
      {
        id: "mplsoccer",
        icon: "ruler",
        name: "mplsoccer",
        sub: "banebilder treneren kan lese",
        detail: "Tegner dataene på en bane, slik treneren er vant til å se spillet.",
        href: "https://github.com/andrewRowlinson/mplsoccer",
      },
      {
        id: "supabase",
        icon: "server",
        name: "Supabase",
        sub: "bare rene sammendrag tilbake",
        detail:
          "Bare de rensede sammendragene går tilbake til klubbens database. Persondata anonymiseres før analysen.",
        href: "https://github.com/supabase/supabase",
      },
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
    system: "Systemet",
    dashboard: "Trenerpanelet",
    sim: "Nøkkelpunktene",
    quiz: "Kontringen",
  },
  demoNote: "Demo, oppdiktede data.",

  intro: {
    label: "Måle og utvikle IK Start-identiteten",
    title: "Et system som lærer av hver kamp",
    body: "I dag er du treneren. Du får se det vi så, lese dataene slik treneren skal lese dem, og ta valgene selv.",
    people: "Andre', Benjamin, Kevin, Paulius og Per Rai",
  },

  hook: {
    label: "Hvorfor trengs dette?",
    title: "Jeg stolte på siste kamp, og det var en felle",
    matches: { canadaQatar, swissBosnia, swissCanada },
    headlines: {
      tab: "2. Overskriftene",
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
      tab: "4. Min vurdering",
      intro:
        "Jeg sammenlignet bare forsvaret, fordi gode spisser ikke veier opp for et svakt forsvar.",
      rows: [
        {
          area: "Keeper",
          swiss: "Gregor Kobel, førstekeeper",
          canada: "Maxime Crepeau, reserve",
          edge: "swiss",
        },
        {
          area: "Forsvar",
          swiss: "Manuel Akanji, den jeg så som trusselen",
          canada: "Uten Kone foran seg etter beinbruddet",
          edge: "swiss",
        },
        {
          area: "Midtbane",
          swiss: "Granit Xhaka styrer tempoet",
          canada: "Kone ute",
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
        points: ["6–0 i forrige kamp", "Hat-trick av Jonathan David", "Hjemmebane i Vancouver"],
      },
      history: {
        tab: "Det historikken sa",
        points: [
          "Sveits har vært samspilt og taktisk sterkt siden EM 2024",
          "Midtbanen sliter ut motstanderen over 90 minutter",
          "Manzambi hadde allerede avgjort en kamp fra benken",
        ],
      },
      conclusion: "Siste form er en felle. Historikken viser hvem laget er.",
    },
  },

  club: {
    label: "Oppdragsgiver",
    title: "IK Start vil vinne med en ung stall",
    tiles: [
      { value: "<25", text: "mål for snittalder i A-lagsstallen" },
      { value: "2026", text: "tilbake i Eliteserien, første sesong siden 2020" },
      { value: "0", text: "ansatte i IT, så løsningen må gå av seg selv" },
      { value: "3", text: "AI-prosjekter som henger sammen. Vårt er nummer 2" },
    ],
    arena: { name: "Sør Arena", caption: "Kristiansand. Vi får base i møterommet her." },
    tech: [
      {
        name: "supabase",
        mark: "bolt",
        text: "Klubbens database: helse, styrke, posisjon og statistikk for hver spiller. De kaller den selv en slags football manager.",
      },
      {
        name: "wyscout",
        mark: "wave",
        text: "Hver hendelse i hver kamp, som et punkt på banen. Klubben har full tilgang.",
      },
    ],
    question:
      "Hva gjør de mest vellykkede unge lagene annerledes, og hva kan IK Start lære av dem?",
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
    pick: "Velg en til fire spillere og sammenlign dem.",
    ratingsLabel: "Profil i Dortmund-årene, skala 1–20",
    ratingsNote:
      "Profilene er vår vurdering, slik de ville stått i klubbens egen football manager.",
    attributes,
    traits,
    players,
    ui: {
      select: "Velg",
      selected: "Valgt",
      showStats: "Vis tall",
      hideStats: "Skjul tall",
      average: "Snitt for de valgte",
    },
    archetypeLabel: "Spillertype",
    // Picked from the attribute the chosen players are strongest in together.
    archetypes: [
      {
        key: "finishing",
        icon: "target",
        name: "Målmaskinen",
        text: "Avslutningen er det som skiller dem ut. Mål er den dyreste egenskapen å kjøpe ferdig.",
        forClub: "Utvikle spissene selv, og gi dem kamper før de er ferdige.",
      },
      {
        key: "pace",
        icon: "zap",
        name: "Bakromsløperen",
        text: "Farten er fellesnevneren. Den gir rom bak forsvar som står høyt.",
        forClub: "Fart kan måles tidlig. Let etter den før teknikken er på plass.",
      },
      {
        key: "technique",
        icon: "wand",
        name: "Teknikeren",
        text: "Ballbehandlingen bærer dem. De løser trange situasjoner selv.",
        forClub: "Teknikk tar år å bygge. Hent den ferdig, og bygg fysikken etterpa.",
      },
      {
        key: "physique",
        icon: "dumbbell",
        name: "Kraftpakken",
        text: "De vinner dueller mot voksne. Fysikken kom tidlig eller ble bygget fort.",
        forClub: "Vurder biologisk modning, ikke fødselsår. Sen modning er ikke svak fysikk.",
      },
      {
        key: "reading",
        icon: "eye",
        name: "Spillforståeren",
        text: "De leser spillet før det skjer. Det synes i valgene, ikke i farten.",
        forClub: "Spilleforståelse kan måles i valgene spilleren tar uten ball.",
      },
      {
        key: "workRate",
        icon: "gauge",
        name: "Motoren",
        text: "Arbeidsraten bærer laget. De dekker banen og driver presset.",
        forClub: "Presspill trenger motorer. Løpskapasitet gir spilletid tidlig.",
      },
      {
        key: "balanced",
        icon: "layers",
        name: "Allrounderen",
        text: "Ingen enkelt egenskap går igjen. Det de deler, er alder, pris og tillit, ikke posisjon eller fysikk.",
        forClub: "Ikke let etter en type. Let etter unge spillere som får spille med en gang.",
      },
    ],
    compare: {
      title: "Fellestrekk",
      question:
        "Går spillestil, taktikk, fysikk eller spillerprofiler igjen i de vellykkede unge lagene?",
      one: "En spiller er en historie, ikke et mønster. Velg flere.",
      shared: "Dette har alle de valgte til felles",
      differs: "Dette skiller dem",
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
        text: "Alt motstanderen gjorde med ballen i de siste kampene. Hvert punkt er en hendelse.",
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

  system: {
    label: "Slik henger det sammen",
    title: "Et analyselag oppå det klubben allerede har",
    intro: "Trykk på en boks for å se hva den gjør.",
    seeIn: "Du ser det i",
    github: "Kildekode",
    groups: systemGroups,
    loopLabel: "Læringssløyfen: lær på nytt etter hver kamp",
    loop: [
      "Samle inn",
      "Vask og slå sammen",
      "Modeller historikken",
      "Vis panelene",
      "Treneren velger",
      "Lær på nytt",
    ],
  },

  sim: {
    label: "Dataene",
    title: "AI-en følger nøkkelpunktene, ikke hvert datapunkt",
    intro: "Start kampen, og pek på en spiller for å se hva som skjer uten ball.",
    start: "Start kampen",
    pause: "Pause",
    resume: "Fortsett",
    again: "Spill av på nytt",
    speed: "Hastighet",
    modes: [
      {
        id: "raw",
        name: "Alle datapunkter",
        text: "Hver hendelse som et punkt. Slik ser dataene ut før noen har lest dem.",
      },
      {
        id: "key",
        name: "Nøkkelpunkter",
        text: "Hver spiller knyttet til sine nærmeste. Formen på laget, uten støyen.",
      },
      {
        id: "ai",
        name: "AI-punkter",
        text: "En vei fra keeper til spiss: de leddene som akkurat nå gir mest rom, tryggest pasning og best bevegelse uten ball.",
      },
    ],
    hint: "Pek på en spiller.",
    you: "Laget ditt",
    them: "Motstanderen",
    ball: "Ballen",
    roles: {
      gk: "Keeper",
      def: "Stopper",
      wide: "Kant",
      mid: "Midtbane",
      att: "Spiss",
      fb: "Back",
      ten: "Tier",
    },
    states: {
      ball: "Har ballen",
      run: "I løp framover",
      draws: "Trekker forsvarere på seg",
      open: "Star i åpent rom",
      holds: "Holder posisjonen",
    },
    metrics: {
      space: "Rom til nærmeste motstander",
      pressure: "Motstandere innen 8 m",
      teammate: "Nærmeste medspiller",
      lane: "Pasningslinje fra ballfører",
      laneOpen: "åpen",
      laneBlocked: "stengt",
      laneNone: "ingen",
    },
    profile: {
      title: "Spillerens egne tall",
      pass: "Pasningssikkerhet",
      scan: "Blikk før mottak",
      scanUnit: "per 10 s",
      speed: "Toppfart",
      duels: "Dueller vunnet",
    },
    chainTitle: "Veien AI-en følger akkurat nå",
    reasons: {
      start: "starter oppspillet",
      run: "i løp framover",
      draws: "trekker forsvarere på seg og åpner rom for andre",
      open: "står i åpent rom",
      scan: "ser seg mest rundt før mottak",
      pass: "tryggest med ballen",
      end: "lengst framme",
    },
    research:
      "Målene bygger på forskning: blikk før mottak (Jordet), romskaping uten ball (Fernandez og Bornn) og banekontroll (Spearman).",
  },

  quiz: {
    label: "Systemet lærer fortløpende",
    title: "Kontrer du dem, kontrer de kontringen",
    setup: "Du valgte",
    roundLabel: "Situasjon",
    of: "av",
    ask: "Hva gjør du?",
    first: "middle" as Threat,
    moves: [
      { id: "tuck" as Move, label: "Trekk kantene inn og tett midten" },
      { id: "widen" as Move, label: "Send kantene ut og dekk sidene" },
      { id: "push" as Move, label: "Flytt laget høyere og gå på rommet bak dem" },
      { id: "drop" as Move, label: "Fall dypere med hele laget" },
    ],
    threats,
    legend:
      "Stiplet linje: hvor spillerne kom fra. Hvit: laget ditt. Rød: motstanderen. Gul prikk: ballen.",
    youMoved: "Du",
    theyMoved: "De svarte",
    history: "Valgene dine så langt",
    next: "Neste situasjon",
    finish: "Se kampen ut",
    structure: "Strukturell risiko",
    execution: "Gjennomføring",
    formula: "Utfall = strukturell risiko x gjennomføring",
    outcomes: {
      score: {
        title: "Seier 1-0",
        body: "Dere scorer. Ballen ligger i målet deres.",
      },
      tie: {
        title: "Uavgjort 0-0",
        body: "Ingen kommer gjennom. Kampen ender uten mål.",
      },
      concede: {
        title: "Tap 0-1",
        body: "De scorer. Ballen ligger i målet ditt.",
      },
    } satisfies Record<string, Outcome>,
    review: {
      title: "Dette skjedde",
      setup: "Oppsettet ditt",
      answers: "Situasjon for situasjon",
      you: "Du valgte",
      better: "Bedre valg",
      why: "Hvorfor",
      good: "Riktig lest",
      okay: "Halvveis",
      bad: "Feil lest",
      causes: {
        risky:
          "Oppsettet var for åpent. Gode svar underveis redder ikke en struktur som gir fra seg rommet dataene advarte om.",
        thin: "Oppsettet ga for lite å angripe med. Det er trygt, men da ender kampen uavgjort.",
        misread:
          "Du leste motstanderen feil underveis. Se hva som hadde vært bedre i hver situasjon.",
        sound:
          "Oppsettet tålte kontre-kontringen, og du leste trekkene deres riktig. Strukturen gjorde jobben, ikke flaks.",
      },
    },
    closing:
      "Det er dette systemet skal gjøre for IK Start: vise hva motstanderen pleier å gjøre etter mottrekket ditt.",
  },
};

export type PresentationContent = typeof presentation;
