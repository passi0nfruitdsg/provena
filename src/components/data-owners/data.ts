export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface BuyRequestItem {
  id: string;
  buyer: string;
  summary: string;
  details: string;
  terms: string;
  estimatedPayout: string;
}

export const BUY_REQUESTS: readonly BuyRequestItem[] = [
  {
    id: "morrow-labs",
    buyer: "Morrow Labs",
    summary: "Requesting Multimodal Visual Retrieval...",
    details:
      "Requesting Multimodal Visual Retrieval training license for 14,200 curated editorial photographs and caption pairs.",
    terms: "12-month non-exclusive · Monthly access log · 90/10 bank payout",
    estimatedPayout: "+$4,820.00",
  },
  {
    id: "kestrel-speech",
    buyer: "Kestrel Speech",
    summary: "Requesting conversational voice & podcast...",
    details:
      "Requesting conversational voice & podcast archives (380 hours of regional accents) for acoustic speech recognition.",
    terms: "Acoustic training only · Voice cloning excluded · Monthly statement",
    estimatedPayout: "+$5,160.00",
  },
  {
    id: "veridian-research",
    buyer: "Veridian Research",
    summary: "Requesting regulatory & compliance briefs...",
    details:
      "Requesting annual regulatory & audit compliance briefs (2018–2025) for verified enterprise retrieval benchmarks.",
    terms: "Read-only indexing · Citation attribution required · 90/10 payout",
    estimatedPayout: "+$2,500.00",
  },
  {
    id: "camber-vision",
    buyer: "Camber Vision",
    summary: "Requesting 4K documentary B-roll & clips...",
    details:
      "Requesting 4K documentary B-roll and urban street-scene video clips (620 hours) for temporal scene understanding.",
    terms: "Non-exclusive · No generative likeness · Automatic monthly payout",
    estimatedPayout: "+$7,340.00",
  },
  {
    id: "solstice-press",
    buyer: "Solstice Press",
    summary: "Requesting investigative magazine archives...",
    details:
      "Requesting investigative magazine archives and long-form science reporting (1998–2025) for grounded summarization.",
    terms: "Per-pull metering · Source links preserved · Monthly settlement",
    estimatedPayout: "+$3,910.00",
  },
  {
    id: "harbor-biometrics",
    buyer: "Harbor BioMetrics",
    summary: "Requesting anonymized clinical study...",
    details:
      "Requesting anonymized clinical protocol summaries and reference lab tables (4,800 records) for internal screening.",
    terms: "Internal evaluation only · Zero redistribution · 90/10 split",
    estimatedPayout: "+$6,450.00",
  },
  {
    id: "lattice-robotics",
    buyer: "Lattice Robotics",
    summary: "Requesting industrial warehouse video...",
    details:
      "Requesting calibrated warehouse sorting and assembly-line video sequences (240 hours) for safety perception training.",
    terms: "Spatial perception only · Faces blurred · Automatic monthly payout",
    estimatedPayout: "+$8,200.00",
  },
  {
    id: "meridian-legal",
    buyer: "Meridian Legal AI",
    summary: "Requesting redlined commercial leases...",
    details:
      "Requesting de-identified commercial property lease agreements and standard clause annotations (3,100 filings).",
    terms: "Clause extraction only · Source attribution logged · 90/10 payout",
    estimatedPayout: "+$4,150.00",
  },
  {
    id: "northwind-audio",
    buyer: "Northwind Audio",
    summary: "Requesting broadcast studio narration...",
    details:
      "Requesting studio-grade nonfiction narration and long-form interview tracks (190 hours) with speaker releases.",
    terms: "Prosody alignment only · Zero voice cloning · Monthly statement",
    estimatedPayout: "+$3,280.00",
  },
  {
    id: "beacon-health",
    buyer: "Beacon Health Systems",
    summary: "Requesting medical coding guidelines...",
    details:
      "Requesting historical hospital triage guidelines and peer-reviewed clinical care manuals (1,450 volumes).",
    terms: "Read-only clinical grounding · Full provenance log · 90/10 split",
    estimatedPayout: "+$5,890.00",
  },
] as const;

export interface ContentTypeStep {
  id: string;
  label: string;
  activeSrc: string;
  mutedSrc: string;
  alt: string;
}

export const CONTENT_TYPE_STEPS: readonly ContentTypeStep[] = [
  {
    id: "articles",
    label: "Articles.",
    activeSrc: "/assets/data-owners/articles-active.svg",
    mutedSrc: "/assets/data-owners/articles-muted.svg",
    alt: "Articles — isometric stack of structured editorial publications",
  },
  {
    id: "audio",
    label: "Audio.",
    activeSrc: "/assets/data-owners/audio-active.svg",
    mutedSrc: "/assets/data-owners/audio-muted.svg",
    alt: "Audio — isometric sound note representing voice and podcasts",
  },
  {
    id: "video",
    label: "Video.",
    activeSrc: "/assets/data-owners/video-active.svg",
    mutedSrc: "/assets/data-owners/video-muted.svg",
    alt: "Video — isometric video player frame",
  },
  {
    id: "images",
    label: "Images.",
    activeSrc: "/assets/data-owners/images-active.svg",
    mutedSrc: "/assets/data-owners/images-muted.svg",
    alt: "Images — isometric photography and illustration frame",
  },
  {
    id: "research",
    label: "Research",
    activeSrc: "/assets/data-owners/research-active.svg",
    mutedSrc: "/assets/data-owners/research-muted.svg",
    alt: "Research — isometric archival folders and specialized datasets",
  },
] as const;

export interface UsageMonthDatum {
  month: string;
  barHeight: number;
  gross: string;
  earnings: string;
  accesses: string;
  isCurrent?: boolean;
}

export const USAGE_MONTHS: readonly UsageMonthDatum[] = [
  { month: "Dec", barHeight: 102, gross: "$320.00", earnings: "$288.00", accesses: "34" },
  { month: "Jan", barHeight: 89, gross: "$280.00", earnings: "$252.00", accesses: "29" },
  { month: "Feb", barHeight: 135, gross: "$410.00", earnings: "$369.00", accesses: "45" },
  { month: "Mar", barHeight: 170, gross: "$520.00", earnings: "$468.00", accesses: "54" },
  { month: "Apr", barHeight: 195, gross: "$610.00", earnings: "$549.00", accesses: "63" },
  { month: "Jun", barHeight: 227, gross: "$720.00", earnings: "$648.00", accesses: "74" },
  { month: "Jul", barHeight: 165, gross: "$510.00", earnings: "$459.00", accesses: "52" },
  { month: "Aug", barHeight: 289, gross: "$910.00", earnings: "$819.00", accesses: "95" },
  { month: "Sep", barHeight: 322, gross: "$1,040.00", earnings: "$936.00", accesses: "108" },
  { month: "Oct", barHeight: 244, gross: "$780.00", earnings: "$702.00", accesses: "81" },
  {
    month: "Nov",
    barHeight: 227,
    gross: "$730.00",
    earnings: "$657.00",
    accesses: "76",
    isCurrent: true,
  },
] as const;

export const DASHBOARD_RECEIPTS = [
  {
    title: "Meridian News Archive (2014–2025)",
    buyer: "Northstar AI Labs",
    amount: "+$4,820.00",
  },
  {
    title: "Regional Voice & Podcast Pack",
    buyer: "Kestrel Speech",
    amount: "+$5,160.00",
  },
  {
    title: "Commercial Compliance Briefs",
    buyer: "Veridian Research",
    amount: "+$2,500.00",
  },
] as const;
