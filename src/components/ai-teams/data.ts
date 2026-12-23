export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const AI_TEAMS_SIDEBAR_ITEMS = [
  "Overview",
  "Catalog",
  "Usage",
  "Payouts",
  "Safety",
] as const;

export type AiTeamsSidebarItem = (typeof AI_TEAMS_SIDEBAR_ITEMS)[number];

export interface AiTeamMetric {
  id: string;
  label: string;
  value: string;
}

export const AI_TEAMS_METRICS: readonly AiTeamMetric[] = [
  {
    id: "pay-per-access",
    label: "Pay per access",
    value: "$0.0029",
  },
  {
    id: "sourcing-time",
    label: "Sourcing Time",
    value: "5 min",
  },
  {
    id: "rights-clearance",
    label: "Rights clearance",
    value: "100%",
  },
] as const;

export interface UsageRequestItem {
  id: string;
  receiptTitle: string;
  summary: string;
  details: string;
  terms: string;
  estimatedCost: string;
}

export const USAGE_REQUESTS: readonly UsageRequestItem[] = [
  {
    id: "rcpt-904a",
    receiptTitle: "rcpt_904a · Editorial_Archive_2018_24.jsonl",
    summary: "Vanguard Press Collective · Training...",
    details:
      "Vanguard Press Collective · Training + Eval license for 14,200 curated journalism & long-form editorial articles (2018–2024).",
    terms: "PL-STD-2026 · 100% owner consent · $0.0029/access · p95 71 ms",
    estimatedCost: "$4,820.00",
  },
  {
    id: "rcpt-903f",
    receiptTitle: "rcpt_903f · Regional_Broadcast_Transcripts.jsonl",
    summary: "Lagos Audio Collective · Acoustic...",
    details:
      "Lagos Audio Collective · Acoustic training corpus covering 380 hours of regional broadcast transcripts and cleared speaker audio.",
    terms: "PL-STD-2026 · Voice cloning excluded · Audit receipt attached",
    estimatedCost: "$3,150.00",
  },
  {
    id: "rcpt-902c",
    receiptTitle: "rcpt_902c · Economic_Policy_Briefs_NG.jsonl",
    summary: "Abuja Policy Desk · RAG + Eval...",
    details:
      "Abuja Policy Desk · 1,840 structured economic and regulatory compliance briefs cleared for grounded retrieval and eval benchmarks.",
    terms: "PL-STD-2026 · Citation required · Exportable CSV/JSON log",
    estimatedCost: "$1,840.00",
  },
  {
    id: "rcpt-901e",
    receiptTitle: "rcpt_901e · Clinical_Triage_Manuals_v3.parquet",
    summary: "Beacon Health Systems · Clinical...",
    details:
      "Beacon Health Systems · Peer-reviewed hospital triage protocols and de-identified clinical reference tables (4,800 volumes).",
    terms: "PL-STD-2026 · Zero redistribution · Signed provenance · p95 64 ms",
    estimatedCost: "$6,450.00",
  },
  {
    id: "rcpt-899b",
    receiptTitle: "rcpt_899b · Commercial_Lease_Clauses_2025.jsonl",
    summary: "Meridian Legal Press · Clause...",
    details:
      "Meridian Legal Press · 3,100 de-identified commercial lease filings and structured clause annotations for legal domain tuning.",
    terms: "PL-STD-2026 · 24h removal sync · Full audit trail attached",
    estimatedCost: "$2,940.00",
  },
  {
    id: "rcpt-897d",
    receiptTitle: "rcpt_897d · Urban_Mobility_4K_Roll.tar",
    summary: "Camber Documentary · Spatial...",
    details:
      "Camber Documentary · 620 hours of calibrated 4K urban street-scene and transit B-roll footage cleared for temporal vision models.",
    terms: "PL-STD-2026 · No likeness synthesis · 90% direct creator split",
    estimatedCost: "$7,340.00",
  },
  {
    id: "rcpt-894a",
    receiptTitle: "rcpt_894a · West_African_Language_Corpus.jsonl",
    summary: "Sahel Heritage Publishers · Multilingual...",
    details:
      "Sahel Heritage Publishers · 14,820 verified literary, oral history, and regional news passages across 9 West African languages.",
    terms: "PL-STD-2026 · Creator verified · Per-access metering active",
    estimatedCost: "$5,120.00",
  },
  {
    id: "rcpt-891k",
    receiptTitle: "rcpt_891k · Industrial_Safety_Sequences.parquet",
    summary: "Harbor Logistics Archive · Robotics...",
    details:
      "Harbor Logistics Archive · 240 hours of anonymized warehouse sorting and safety compliance sequences with timestamped provenance.",
    terms: "PL-STD-2026 · Faces anonymized · Exportable PDF/CSV audit log",
    estimatedCost: "$4,180.00",
  },
] as const;
