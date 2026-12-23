# Provena — Marketing Website Sitemap v2 (Final)

> **Positioning Summary:** A live-ready platform where creators, publishers, and businesses license their content for AI training, see clear digital usage receipts, and get paid automatically via regular bank payouts — simple, fair, and transparent.

---

## Changelog: v1 → v2

| # | What Changed | Why |
|---|---|---|
| 1 | Added **"Why Provena"** competitive differentiation section to Homepage | v1 gave informed buyers zero reason to choose Provena over alternatives or the status quo. Comparison is against generic archetypes only — no named competitors. |
| 2 | Split **How It Works** into dual tracks (Creator + AI Team) | v1's 3 steps only mapped to data owners; AI teams were invisible in the trust-building section. |
| 3 | Added **"Why Now"** urgency to Homepage problem section | v1 had no time pressure — light, factual references to tightening copyright rules and publishers pulling content offline. No specific laws or court cases cited. |
| 4 | Restructured **Case Studies** into separate sub-pages by audience | v1's thin proof page would damage trust. Now `/case-studies/data-owners` and `/case-studies/ai-teams` with per-story result bars and a "Your Story?" enrollment CTA. |
| 5 | Reframed **Data Owners hero** from anger-first to outcome-first | v1's confrontational headline (*"Stop letting AI companies..."*) creates anxiety; aspiration converts better on a self-selected offer page. |
| 6 | Added **inline social proof** to both offer pages | v1 quarantined all proof on `/case-studies` — decision pages without nearby testimonials have higher bounce rates. |
| 7 | Converted **Early Access form** to a **modal overlay** (with `/get-started` as a shareable standalone fallback) and **merged `/contact` into the footer** | v1 mixed "I have a question" and "I'm ready to sign up" on one page, diluting both. Modal keeps visitors in context; footer contact handles general inquiries; standalone URL supports external links from ads/email/social. |
| 8 | Strengthened **About page** with first-person founder origin story and concrete safety commitments | v1's generic about page failed the legitimacy check enterprise buyers run. |
| 9 | Updated payout split to **90% creator / 10% platform** | More aggressive creator-friendly positioning (was 85/15 in v1). |
| 10 | **Removed "No crypto" from trust signals** | Explicitly saying "no crypto" draws attention to crypto and confuses visitors who never thought about it. The absence speaks for itself — just say "Direct bank payouts." |

---

## 1. Locked Strategy & Messaging Rules

- **Site Purpose:** Live-ready MVP marketing site that feels 100% authentic and serves as a portfolio flagship.
- **Primary Audience Priority:** Homepage leads with **Data Owners & Businesses**, with a clear second path for **AI Teams**.
- **Primary Conversion Action:** **Request Early Access** — a modal overlay triggered by CTA buttons across the site. `/get-started` also works as a standalone shareable URL (for ads, emails, social links).
- **Geographic Focus:** **Global-first**, with local bank payout options (USD, EUR, NGN) and direct WhatsApp support mentioned where relevant.
- **Usage & Payout Framing:** Everyday bank-statement language — **"Digital usage receipts"** and **"Automatic monthly bank payouts."** Technical infrastructure stays invisible.
- **Payout Split:** Creators keep **90%**. Provena takes a **10% platform fee** only when creators earn.
- **Zero Crypto / Zero Jargon:** No blockchain, tokens, wallets, "on-chain", smart contracts, or ML buzzwords. And no explicit "no crypto" messaging either — the absence is the message.

### Jargon Strip Guide (Copy Rules)

| Banned Term | Plain-English Replacement |
| :--- | :--- |
| On-chain asset registration | **Registering your content with a verified ownership record** |
| Cryptographic proof | **Digital usage receipt** / **Verified activity log** |
| Autonomous crypto micro-royalties | **Automatic monthly bank payouts when your work is used** |
| Data-lake SaaS platform | **Protected content licensing hub** |
| AI foundation models scraping indiscriminately | **AI companies copying your work without asking or paying** |
| Data chunk / token ingestion | **File, article, audio clip, or record accessed** |
| Closed-garden data lockups | **Valuable archives kept offline out of fear of theft** |
| Provenance tracking | **Clear record of where data came from and who used it** |
| Smart contract | **Automatic payment rule** |
| Tokenized royalty | **Per-use payout** |

---

## 2. Site Architecture

### Navigable Pages (6)

```text
PROVENA (/) — Home
├── /data-owners                     Offer 1: Earn from Your Content
├── /ai-teams                        Offer 2: License Clean Data
├── /case-studies                    Proof Hub (links to sub-pages below)
│   ├── /case-studies/data-owners    Data Owner outcome stories
│   └── /case-studies/ai-teams       AI Team outcome stories
└── /about                           Mission, Origin Story & Team
```

### Modal Overlay (triggered from any CTA button)
```text
[Request Early Access] modal
├── Step 1: "I am a..." (Data Owner / AI Team / Partner)
├── Step 2: Name, Email, short note, optional "Book a demo" checkbox
└── Trust signals below form
```

### Standalone Conversion URL (shareable fallback for the modal)
```text
/get-started → renders the same early access form as a full page
               (for external links: ads, email campaigns, social shares)
```

### Footer (replaces standalone /contact page)
```text
Footer
├── Contact: hello@provena.example · WhatsApp link · "Replies within 1 business day"
├── Links: Privacy Policy (/privacy) · Terms & License (/terms)
└── Nudge: "Ready to join? [Request Early Access]" (opens modal)
```

### Header Bar (4 nav links + 1 CTA)
- **Left:** Provena wordmark → `/`
- **Center:** `For Data Owners` · `For AI Teams` · `Case Studies` · `About`
- **Right:** Primary button → `Request Early Access` (opens modal)

---

## 3. Page-by-Page Breakdown

---

### Page 1: Home (`/`)

**Audience:** Data owners and businesses first; AI teams second.
**Goal:** Explain Provena in 5 seconds and drive visitors to request early access or their matching offer page.

| # | Section | What Goes Here | Problem Solved |
|---|---|---|---|
| 1 | **Hero** | **Headline:** *Get paid fairly when AI uses your work.*<br>**Subheadline:** *Provena helps creators and businesses protect their content, see clear usage receipts every time an AI team accesses it, and earn automatic monthly bank payouts.*<br>**Primary CTA:** `Request Early Access` (opens modal)<br>**Secondary text link:** *Building AI? Find clean, licensed data →* (`/ai-teams`)<br>**Visual:** Dashboard preview — uploaded files, usage log entries, monthly payout total. | Instant clarity; addresses scraping and zero pay in one sentence. |
| 2 | **Trust Strip** | 3 scannable signals: *You keep 100% ownership* · *Verified usage receipts* · *Direct bank payouts worldwide*. | Builds trust before the scroll. |
| 3 | **The Problem + Why Now** | **Without Provena:** Work gets copied silently, no record of who used it, lawsuits pile up, valuable archives stay locked offline.<br>**Why now:** Copyright rules around AI training are tightening. Major publishers are already pulling their content offline. The window to license your work on *your* terms — before regulations decide for you — is narrowing.<br>**With Provena:** Clear permission rules, logged usage receipts, automatic monthly pay. | Addresses scraping, closed-garden lockups, and adds urgency without fear-mongering. |
| 4 | **How It Works — Dual Track** | **If you own content (3 steps):**<br>1. Upload & set your rules<br>2. See a receipt every time your work is accessed<br>3. Get paid automatically every month<br><br>**If you're building AI (3 steps):**<br>1. Browse or search licensed datasets<br>2. Access files with built-in permission records<br>3. Pay only for what you use — receipts included for your compliance team | Both audiences see themselves in the product. |
| 5 | **Why Provena** | Comparison grid (no named competitors):<br><br>| | Manual Deals | Walled-Garden Platforms | Provena |<br>|---|---|---|---|<br>| **Setup** | Months of negotiation | Platform lock-in | Upload in minutes |<br>| **Creator cut** | Varies, often opaque | Large platform fees | You keep 90% |<br>| **Usage visibility** | None after signing | Opaque dashboards | Real-time receipts |<br>| **Lock-in** | Long contract terms | Platform-dependent | Leave anytime | | Informed buyers get a clear reason to choose Provena. |
| 6 | **Two-Path Cards** | **Card A — For Data Owners:** *"Earn from your articles, audio, video, and records — without losing control."* → `/data-owners`<br>**Card B — For AI Teams:** *"Access clean, pre-licensed datasets with audit-ready records."* → `/ai-teams` | Routes each audience after trust is built. |
| 7 | **Proof Snapshot** | 1 creator story card + 1 AI team story card from `/case-studies` *(placeholder)*. | Proof near the conversion point. |
| 8 | **Quick FAQ + Final CTA** | Top 4 objections: *Do I lose ownership? How secure is my data? How do payouts work? What does it cost?* + `Request Early Access` button (opens modal). | Last-ditch objection handling. |

---

### Page 2: For Data Owners (`/data-owners`)

**Audience:** Writers, publishers, studios, researchers, educators, and businesses with archives.
**Goal:** Convince content owners to request early access.

| # | Section | What Goes Here | Problem Solved |
|---|---|---|---|
| 1 | **Hero** | **Headline:** *Your content has value. Now earn from it — safely.*<br>**Subheadline:** *License your work to AI teams on your own terms. See every use logged clearly. Collect automatic monthly bank payouts — without giving up copyright or control.*<br>**CTA:** `Request Early Access` (modal) | Outcome-first framing; aspiration converts better than anger on a self-selected page. |
| 2 | **What You Can License** | Visual grid: Articles & Books · Podcasts & Voice · Video & Footage · Photos & Artwork · Industry & Specialized Records. | Makes abstract "datasets" tangible. |
| 3 | **You Stay in Control** | Permission switches: allow training, allow search only, block specific buyers, require manual approval. Remove files anytime — no lock-in. | Directly solves fear of losing control. |
| 4 | **Digital Usage Receipts** | Visual mock of a monthly statement: *File Used → AI Buyer → Date → Amount Earned*. "Like checking your bank statement." | Makes provenance tracking tangible. |
| 5 | **Inline Proof** | Short testimonial quote or metric from a creator pilot *(placeholder)*. E.g., *"I uploaded 400 archived articles and earned [amount] in the first 60 days — with full visibility into every access."* | Proof at the decision point. |
| 6 | **Transparent Payouts** | **Free to upload and list.** Provena takes a flat **10% platform fee** only when you earn — **you keep 90%.** Payouts monthly to local or international bank accounts (USD, EUR, NGN). | Pricing clarity; strongest creator-friendly split in the market. |
| 7 | **FAQ + CTA** | Copyright retention, file safety, minimum payout threshold, opt-out process + `Request Early Access` (modal). | Clears remaining doubts. |

---

### Page 3: For AI Teams (`/ai-teams`)

**Audience:** AI startups, ML leads, product managers, legal/compliance officers.
**Goal:** Drive catalog access requests or demo bookings.

| # | Section | What Goes Here | Problem Solved |
|---|---|---|---|
| 1 | **Hero** | **Headline:** *Build better AI on clean, legally licensed data.*<br>**Subheadline:** *Replace noisy, legally risky web scrapes with verified, domain-specific datasets — complete with creator permission and audit-ready usage records.*<br>**CTA:** `Request Early Access` (modal) + *Book a Demo* text link | Data scarcity, quality, and legal risk. |
| 2 | **Why Scraped Data Fails** | Recycled AI-generated content, missing niche/regional expertise, rising copyright takedowns. | Validates why clean data is a business advantage. |
| 3 | **Built for Speed & Compliance** | 1. **Pre-Cleared Rights:** Every dataset has explicit owner permission.<br>2. **Audit-Ready Receipts:** Export usage logs for customers, enterprise buyers, and regulators.<br>3. **One Standard License:** Hundreds of creators under one agreement. | Solves slow negotiations and compliance anxiety. |
| 4 | **Dataset Categories** | Journalism & Publishing · Audio & Speech · Regional Languages & Culture · Legal, Finance & Business Docs · Visual & Media Archives. | Shows breadth of niche training data. |
| 5 | **Inline Proof** | Short testimonial or metric from an AI team pilot *(placeholder)*. E.g., *"We replaced 3 months of manual data sourcing with one Provena integration. Our compliance team approved it in a week."* | Proof at the decision point. |
| 6 | **Tiered Pricing** | **Pay-As-You-Go:** Per-record/unit fees.<br>**Growth:** Monthly credits + API access + consolidated receipts.<br>**Custom:** Dedicated datasets, custom licensing, SLA, demo. | Transparent pricing. |
| 7 | **FAQ + CTA** | Formats, indemnity, billing, integration timeline + `Request Early Access` (modal). | Closes procurement questions. |

---

### Page 4: Case Studies (`/case-studies`)

**Audience:** Skeptical visitors looking for proof.
**Goal:** Route visitors to the proof most relevant to them.

| # | Section | What Goes Here |
|---|---|---|
| 1 | **Hero** | **Headline:** *Real results for creators and AI teams.* |
| 2 | **Two Path Cards** | **Data Owner Stories** → `/case-studies/data-owners`<br>**AI Team Stories** → `/case-studies/ai-teams` |
| 3 | **Impact Numbers Bar** | Aggregate callouts: *Datasets Protected · Total Payouts Distributed · Average Onboarding Time · Zero Copyright Disputes* *(placeholder metrics)*. |
| 4 | **"Your Story?" CTA** | *"Join early access and become one of our first success stories."* + `Request Early Access` (modal). |

#### Sub-Page: `/case-studies/data-owners`

| # | Section | What Goes Here |
|---|---|---|
| 1 | **Page Title** | *Data Owner Success Stories* |
| 2 | **Story Cards (2+)** | Each: **Challenge** (1–2 sentences) → **What Provena Did** (1–2 sentences) → **Result Bar** (key metric in bold).<br><br>Placeholder stories:<br>• **Independent Regional Publisher:** Unlocked 12 years of archived articles; earned steady monthly payouts with full access visibility.<br>• **Audio & Language Collective:** Licensed local voice recordings to speech-AI builders; received local bank payouts without losing cultural ownership. |
| 3 | **CTA** | `Request Early Access` (modal) + link to *AI Team Stories →* |

#### Sub-Page: `/case-studies/ai-teams`

| # | Section | What Goes Here |
|---|---|---|
| 1 | **Page Title** | *AI Team Success Stories* |
| 2 | **Story Cards (2+)** | Placeholder stories:<br>• **Applied AI Startup:** Cut dataset sourcing from 4 months to 5 days with exportable permission receipts for enterprise clients.<br>• **Enterprise ML Product Team:** Replaced legally risky scraped data with verified niche datasets; compliance approved in under 2 weeks. |
| 3 | **CTA** | `Request Early Access` (modal) + link to *Data Owner Stories →* |

---

### Page 5: About (`/about`)

**Audience:** Creators, enterprise buyers, partners, and press evaluating legitimacy.
**Goal:** Show the human story, concrete safety promises, and credibility behind Provena.

| # | Section | What Goes Here |
|---|---|---|
| 1 | **Mission Hero** | **Headline:** *AI should reward the people who make it possible.* |
| 2 | **The Problem That Started This** *(First-Person Founder Narrative)* | 2–3 short paragraphs in the founder's own voice: the moment they saw how AI training data was sourced, what felt broken, and why they decided to build a fairer alternative. Conversational, honest, no corporate boilerplate. *(Placeholder text — swap with real founder story.)* |
| 3 | **Our 3 Commitments** | 1. **Permission First:** Nothing is shared without clear owner consent.<br>2. **Plain Proof:** Usage tracking anyone can read like a bank statement.<br>3. **Fair, Accessible Pay:** Real money to real bank accounts, globally and locally. |
| 4 | **Our Safety Commitments** | Concrete, scannable promises:<br>• **Instant removal:** Delete your content anytime; it's pulled from all access within 24 hours.<br>• **No unauthorized resale:** Files only accessed by buyers you approve.<br>• **Encrypted storage:** All content encrypted at rest and in transit.<br>• **Clear audit trail:** Every access logged with buyer identity, timestamp, and file reference — visible to you at all times. |
| 5 | **Team & Background** *(Placeholder)* | Founder/team cards with photo slots, roles, and 1–2 sentence backgrounds. |
| 6 | **Global Reach, Local Support** | Serving AI teams and creators worldwide. Local bank payout options. Direct WhatsApp and email support. |
| 7 | **CTA** | `Request Early Access` (modal). |

---

### Modal: Request Early Access (Global)

**Triggered from:** Every `Request Early Access` button across the site.
**Also accessible as:** `/get-started` (standalone URL for ads, emails, social shares).
**Goal:** Capture signups in under 30 seconds with zero friction.

| # | Element | Details |
|---|---|---|
| 1 | **Headline** | *Join the future of fair AI data licensing.* |
| 2 | **Value reminder** | 1 line: *"Protect your content, track every use, and get paid — or access clean, licensed data for your AI."* |
| 3 | **Step 1** | *I am a...* → `Data Owner / Creator` · `AI Team / Data Buyer` · `Partner / Press` |
| 4 | **Step 2** | Name · Email · Short note *(optional: "Tell us about your content or data needs")* · Checkbox: *"I'd also like to book a 15-minute demo."* |
| 5 | **Trust strip** | 3 micro-signals below the submit button: *Free to join · No commitment · We reply within 1 business day*. |

---

### Footer (All Pages)

| Element | Details |
|---|---|
| **Contact** | `hello@provena.example` · WhatsApp one-click link · *"Replies within 1 business day"* |
| **Links** | Privacy Policy (`/privacy`) · Terms & License (`/terms`) |
| **CTA nudge** | *"Ready to join?"* → `Request Early Access` (opens modal) |
| **Brand** | © Provena · Tagline or one-liner |

---

## 4. Cross-Page CTA Flow

```text
Every page and section funnels to → [Request Early Access] modal

Homepage hero CTA           → modal
Homepage final CTA           → modal
/data-owners hero + bottom   → modal
/ai-teams hero + bottom      → modal
/case-studies bottom          → modal
/case-studies/data-owners     → modal
/case-studies/ai-teams        → modal
/about bottom                 → modal
Footer nudge (every page)     → modal
Header button (every page)    → modal

External links (ads/email)    → /get-started (standalone page renders same form)
```

> [!IMPORTANT]
> Every single page ends with a path to the early access modal. No dead ends anywhere on the site.
