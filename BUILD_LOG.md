# Provena Build Log

Chronological implementation log for the Provena web application (`provena`).

---

## 1. Project Foundation & Design System Pipeline
- **Core Stack:** Next.js `16.5.1` (Turbopack), React `19.3.1`, TypeScript `^7.0.2`, Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), `motion` `^15.0.2`, `@radix-ui/react-dialog` `^1.3.4`.
- **Module Configuration (`package.json`):** Removed `"type": "commonjs"` so Turbopack resolves ESM `.tsx` components cleanly; scripts configured for `tokens`, `dev`, `build`, `start`, and `typecheck`.
- **Token Compiler (`scripts/generate-tokens.mjs` -> `src/styles/tokens.css`):**
  - Compiles Figma variable JSON exports (`Styles/colour.tokens.json`, `Styles/my_typograhy.tokens.json`, `Styles/Mode 1.tokens.json`) into `:root` CSS custom properties (`--white: #fdfdf8`, `--primary: #edf060`, `--neutral: #171219`, `--blue: #225560`, `--grey-2: rgba(23, 18, 25, 0.05)`, `--neutral-n75: #a09ea1`, `--neutral-n500`, spacing/sizing/tracking variables).
  - Wired `@theme inline` tokens in `src/app/globals.css`.
- **Local Font Integration (`src/app/layout.tsx`):**
  - Copied variable font files (`src/fonts/SpaceGrotesk-Variable.ttf`, `src/fonts/JetBrainsMono-Variable.ttf`) and bound them with `next/font/local` to `--font-space-grotesk` and `--font-jetbrains-mono`.
  - Enabled `suppressHydrationWarning` on `<html>` and `<body>` to prevent browser-extension attribute injections (`webcrx`, `webcrx-bridged`) from triggering hydration mismatch overlays.
- **DevTools & App Icon (`next.config.ts`, `src/app/icon.svg`):**
  - Disabled floating Next.js DevTools indicator (`devIndicators: false`).
  - Added `src/app/icon.svg` to eliminate missing favicon 404s.

---

## 2. Intro Sequence, Navbar & Route Scaffolding (Figma `2105:75`)
- **SVG Brand & Control Assets (`public/assets/`):** Downloaded `logo-intro.svg` (`189×40`), `logo-navbar.svg` (`189×40`), `logo-mark.svg` (`42×42`), `icon-menu.svg` (`40×40`), and `icon-close.svg` (`40×40`).
- **3-Stage Intro Sequence (`src/components/Navbar.tsx`):**
  - Full-viewport `#EDF060` canvas -> centered Provena mark intro (`logo-intro.svg`) -> `0.52s` GPU-composited FLIP transform speed-zoom shrinking directly into the yellow `#EDF060` square inside `logo-navbar.svg`.
- **Sticky Navigation & Interaction Polish (`src/components/Navbar.tsx`, `src/app/globals.css`):**
  - Desktop `100px` bar + mobile collapsed bar + full-screen `100dvh` accessible drawer with focus trap and keyboard `Escape` handling.
  - Replaced jittery hover/click button effects on `.nav-link-tile` with a GPU-composited `::before` pseudo-element (`transform: translate3d(-12px, 12px, 0)`) projecting smoothly outward on press/active states.
- **Sitemap App Routes:** Created initial route pages `/data-owners`, `/ai-teams`, `/case-studies`, `/about`, and `/get-started` wrapped inside `src/components/AppShell.tsx`.

---

## 3. Shared Early Access Conversion Flow
- **Global Modal & Standalone Route (`EarlyAccessContext.tsx`, `EarlyAccessForm.tsx`, `EarlyAccessModal.tsx`, `EarlyAccessButton.tsx`):**
  - Shared 2-step onboarding flow triggered cleanly from navbar/hero CTAs via Radix Dialog (`EarlyAccessModal`) and directly on `/get-started`.

---

## 4. Hero Section & Interactive Dashboard Preview (Figma `2118:1573`, `2118:1571`, `2118:1570`, `2118:1339`)
- **Implementation (`src/components/HeroSection.tsx`, `src/app/page.tsx`):**
  - Replaced initial hero draft with Space Grotesk (`96px`/`76px`/`48px`) display headline (`"Get paid when AI uses your work."`), JetBrains Mono subheadline, dual CTA strip (`"Request Access"` modal trigger + `"Find licensed data"` link to `/ai-teams`).
  - Built the teal-framed (`#225560`) `HeroStream` live product dashboard preview clipped at initial load (`852px` mobile / `1024px` desktop) and smoothly expanding on scroll (`max-h-[2600px]`), featuring interactive sidebar tabs, month bars (`Dec`–`Nov`), timeframe filters (`7 days`..`12 months`), `Receipts` breakdown, and mobile `852px` internal hamburger drawer (`2118:1339`).
- **Verified:** `npm run typecheck`, `npm run build` (9 static routes), and headless Chrome verification at `1440×1024` & `393×852` passed with zero console/page/404 errors and zero horizontal overflow.

---

## 5. Motion Choreography & Scroll Story Section (Figma `2121:2006`)
- **Skills Applied:** `framer-motion` (`motion/react` `useScroll`, `useSpring`, `useMotionValueEvent`, `AnimatePresence`, `LayoutGroup`, `useReducedMotion`) and `page-transition-animation` (`FrozenRouter` + `RouteTransition` in `AppShell`).
- **Story Vector Assets (`public/assets/story/`):**
  - Downloaded 14 local SVGs across active (`#171219`), large single-column, and dimmed (`#a09ea1`) states for both phases (`without-1-articles*`, `without-2-recordings*`, `without-3-research*`, `with-1-who*`, `with-2-what*`, `with-3-why*`).
- **Smooth Page Transitions (`src/components/FrozenRouter.tsx`, `src/components/RouteTransition.tsx`, `src/components/AppShell.tsx`):**
  - Implemented `FrozenRouter` preserving the outgoing route's `LayoutRouterContext` during `AnimatePresence mode="wait"` exit transitions while keeping `<Navbar />` and `<EarlyAccessModal />` persistent across route changes.
  - Updated `src/app/globals.css` `body` overflow from `overflow-x: hidden` to `overflow-x: clip` so `position: sticky` scroll containers remain unbroken across all browsers.
- **Scroll-Driven Story Choreography (`src/components/ValueStorySection.tsx`, `src/app/page.tsx`):**
  - Built a 9-beat sticky scroll sequence (`h-[460dvh]` track) progressing top-to-bottom from *"Your work powers AI. Share in its value."* through **Without Provena** (Steps 1–4 progressive vector + clause reveal and dimming, Step 5 dimmed spotlight on *"Some creators sue. Most never find out."*) into **With Provena** (Steps 6–9 progressive vector + clause reveal and dimming).
  - Used `LayoutGroup` shared-element FLIP morphing, GPU `transform` + `opacity` transitions, clickable step tabs synced with page scroll position, `--neutral-n100` footer metadata contrast, and `useReducedMotion()` fallbacks.
  - Wired `<ValueStorySection />` below `<HeroSection />` in `src/app/page.tsx`.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed with exit code `0`.
  - `npm run build` (`next build` Next.js 16.5.1 Turbopack) compiled cleanly with 9 static routes.
  - Headless Chrome Playwright verification at `1440×1024` (desktop) and `393×852` (mobile) confirmed all 9 scroll steps (`without-1` through `with-4`), interactive tab jumping, `/data-owners` route navigation, `brokenImgs: []`, `overflowX: false`, zero console/page errors, and zero `>= 400` responses.

---

## 6. Licensing Comparison Section & Scroll Story Pacing Refinements (Figma `2125:2767`)
- **Slowed Scroll Pacing (`src/components/ValueStorySection.tsx`):**
  - Expanded the scroll track from `h-[460dvh]` to `h-[740dvh]` (`7578px` desktop / `6305px` mobile), tuned step thresholds (`[0.09, 0.20, 0.31, 0.43, 0.57, 0.68, 0.79, 0.90]`), softened `useSpring` (`stiffness: 160, damping: 32`), and extended transition timings (`layout: 0.62–0.68s`, `opacity/scale/y: 0.46–0.56s`, `duration-500` color and image crossfades).
- **Licensing Comparison Section (`src/components/ComparisonSection.tsx`, `src/app/page.tsx`):**
  - Implemented Section 19 (`2125:2767`, *"Three ways to license. Only one keeps the clarity."*) as a full-bleed dark architectural section transitioning smoothly from `--neutral` (`#171219`) to `--neutral-n500` (`#0e0b0f`) as rows unlock top-to-bottom on scroll (`Stage 0` collapsed -> `Stage 1: Setup` -> `Stage 2: Creator cut` -> `Stage 3: Visibility` -> `Stage 4: Lock-in`).
  - Engineered invariant `sectionTop`-relative thresholds with upward hysteresis (`OPEN_THRESHOLDS` / `CLOSE_THRESHOLDS`), minimum dark scroll runway (`min-h-[1520px] lg:min-h-[1740px]`), and a page-bottom fallback so all 4 rows unfold cleanly without height-feedback oscillation or scroll deadlock.
  - Applied `LayoutGroup` (`layout="position"`) so each dimension title glides smoothly from left-aligned collapsed trigger to centered label beneath its 3 cards (`Manual deals`, `Walled gardens`, and Provena highlighted in `--primary` `#edf060`), paired with a sticky desktop column bar (`lg:top-[100px]`), horizontal snap track + compact column switcher bar on mobile (`< lg`), manual accordion toggles (`aria-expanded`), and `useReducedMotion()` support.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed with exit code `0`.
  - `npm run build` (`next build` Next.js 16.5.1 Turbopack) compiled cleanly with 9 static routes.
  - Headless Chrome verification at `1440×1024` and `393×852` confirmed `ValueStorySection` spot checks (`without-1` -> `without-5` -> `with-4`), progressive top-to-bottom expansion across `ComparisonSection` Stages `0 -> 1 -> 2 -> 3 -> 4`, bidirectional collapse (`stageAfterBackUp: "0"`), mobile `Provena` horizontal column jumping (`scrollLeft: 499`), zero horizontal overflow (`overflowX: false`), zero console/page errors, and zero `>= 400` responses.

---

## 7. Dual-Audience Workflow, Yellow CTA Feed & Animated Footer (`2131:3307`, `2131:3683`, `2102:5498`, `2131:3695`)
- **Dual-Audience Fair Exchange Section (`src/components/FairExchangeSection.tsx`, `public/assets/exchange/`):**
  - Downloaded all 12 desktop (`670×670`) and mobile (`353×353`) vector illustrations into `public/assets/exchange/` (`providers-1..3` and `labs-1..3`).
  - Implemented Section 20 (`2131:3307`, *"A fair exchange, from either side."*) with a `h-[360dvh]` sticky scroll progression flowing Steps `1 -> 2 -> 3` cleanly top-to-bottom, interactive `LayoutGroup` sliding pill audience tabs (`For data providers` / `For AI labs`), responsive `<picture>` media switching, clickable step navigation tabs, and `useReducedMotion()` support.
  - Removed `-mb-[60px] lg:-mb-[100px]` from `ComparisonSection` now that subsequent sections continue below it.
- **Yellow Ethical AI CTA Section (`src/components/FinalCtaSection.tsx`, `public/assets/cta-pattern.svg`, `src/app/globals.css`):**
  - Downloaded `cta-pattern.svg` (`1968×1400`) and built a seamless `2×2` tiled marquee keyframe (`.cta-pattern-marquee`: `translate3d(-1988px, -1420px, 0)` over `48s linear infinite`) drifting smoothly in both horizontal and vertical directions behind the `#edf060` full-bleed canvas (disabled cleanly under `prefers-reduced-motion`).
  - Built *"The verifiable data layer for ethical AI."* (`2131:3683`) pairing the left copy + CTAs (`Request Early Access` modal trigger + `/ai-teams` link) with the clipped obsidian live telemetry `HeroStream` feed (`p95 latency 112 ms`, `Cache hit 71.3%`, `Royalty accrued $12.8611`, and `att_1yl87xc-p1r3` retrieval log rows), flush-aligned to meet the footer cleanly via `-mb-[60px] lg:-mb-[100px]`.
- **Site Footer & Spring-Rebound Wordmark Loop (`src/components/Footer.tsx`, `src/components/AppShell.tsx`, `src/app/globals.css`, `public/assets/`):**
  - Downloaded `icon-arrow-yellow.svg`, `logo-footer-desktop.svg` (`1360×288.284`), and `logo-footer-mobile.svg` (`353×74.8266`).
  - Built `Footer` (`2102:5498`) across all routes inside `AppShell.tsx` with validated newsletter subscription form (`Enter email` + desktop yellow arrow / mobile `Submit`), 3-column directory (`Explore`, `Socials`, `Contact Us`), bottom legal strip (`© 2026 Provena`, `Privacy`, `Terms & License`), and `.footer-link-tile` (`default` `#171219`/`#a09ea1` -> `hover` `#0e0b0f`/`#fdfdf8` -> `active` `#a09ea1`/`#171219`) interaction states.
  - Applied `2131:3695` updates (`FooterAnimatedWordmark`): replaced the clipped height wrapper with full `aspect-[1360/288.284]` framing and a GPU-composited looped animation reducing bottom-up (`1 -> 0.5 -> 0.25 -> 0.125 -> 0.0625 -> 0`) before springing smoothly back to full height (`type: "spring", stiffness: 230, damping: 14, mass: 0.95`) on both desktop and mobile (static full mark under `prefers-reduced-motion`).
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed with exit code `0`.
  - `npm run build` (`node scripts/generate-tokens.mjs && next build` on Next.js 16.5.1 Turbopack) exited `0` with all 9 static routes prerendered.
  - Headless Chrome verification at `1440×1024` and `393×852` verified `FairExchangeSection` Steps `1 -> 2 -> 3` + `"For AI labs"` tab switch, `FinalCtaSection` marquee animation (`cta-pattern-scroll`), `Footer` newsletter subscription confirmation, `FooterAnimatedWordmark` curtain halving + spring rebound transforms across samples (`0 -> 0.499 -> 0.730 -> 0.861 -> 0.937 -> 1 -> 0.315 -> 0` desktop / `0 -> 0.356 -> 0.607 -> 0.783 -> 0.893 -> 0.987 -> 1 -> 0` mobile), zero broken images (`brokenImgs: 0`), zero horizontal overflow (`overflowX: false`), zero console/page errors, and zero `>= 400` HTTP responses.



## 8. Control Work, FAQ Sections, Sticky Hero Dashboard & Responsive Footer Zoom (`2134:4024`, `2134:4023`, `2118:1571`)
- **Homepage Placement & Sequential Order (`src/app/page.tsx`):**
  - Inserted `ControlWorkSection` (`2134:4024`) followed immediately by `FaqSection` (`2134:4023`) between `ComparisonSection` / `FairExchangeSection` and `FinalCtaSection`.
- **Control Work Section (`src/components/ControlWorkSection.tsx`, `public/assets/work/*.svg`):**
  - Downloaded all active (`#171219`) and dimmed (`#A09EA1`) isometric SVGs from Figma `2134:4024` into `public/assets/work/`.
  - Implemented top-to-bottom sticky scroll choreography (`useScroll`) across `"For data providers"` (`Articles`, `Audio`, `Video`, `Research` -> 2x2 grid) and `"For AI labs"` (`Domain-specific`, `Creator-verified`, `Audit-ready` -> 3-column desktop / 2+1 mobile row) with Framer Motion `LayoutGroup` tab pill (`control-work-tab-pill`) and route-mapped `Explore` CTA (`/data-owners` vs `/ai-teams`).
  - Added mouse-only `onPointerEnter` / `onPointerLeave`, `:focus-visible` keyboard activation, and touch-safe `onClick` toggle on `InteractiveTile` so hovered/tapped tiles transition smoothly to `#171219` with revealed labels (`Articles.`, `Audio.`, `Video.`, `Research.`, `Domain-specific.`, `Creator-verified.`, `Audit-ready.`) while sibling tiles dim cleanly on desktop and mobile.
- **Quick FAQ Section (`src/components/FaqSection.tsx`, `public/assets/faq/*.svg`):**
  - Downloaded chevron icons (`chevron-default.svg`, `chevron-active.svg`) and built closed-by-default accordion items structured from Figma `2134:4023` (`wireframe - 40` / `156`) with copy grounded in `copy.md` (7 Q&As, zero placeholder items).
  - Animated outward `-12px 12px 0` and `+12px 12px 0` `#171219` side-and-bottom bracket shadows, smooth `180deg` chevron rotation, muted active question state (`#a09ea1`), and GPU-smooth Grid row answer reveals.
- **Sticky Hero Dashboard Upgrade (`src/components/HeroSection.tsx`):**
  - Standardized initial desktop and mobile presentation to Figma `2118:1571` (96px desktop / 44-48px mobile headline, CTAs, and immediate full teal `#225560` framed dashboard).
  - Measured live `<header>` height and inner `HeroStream` overflow via `ResizeObserver` so scrolling locks the green frame sticky right below the fixed navbar and translates internal KPIs, Usage chart, Timeframes, and Receipts (`-865px` of `881px` max desktop scroll; `-1481px` of `1485px` max mobile scroll) completely into view before unpinning to continue down the page.
- **Footer Speed-Zoom & Responsive Height Collapse (`src/components/Footer.tsx`):**
  - Added an `IntersectionObserver`-triggered `#EDF060` speed-zoom entrance (`0.52s`, `EASE_OUT_EXPO [0.16, 1, 0.3, 1]`) targeting the exact yellow square coordinates in `logo-footer-desktop.svg` and `logo-footer-mobile.svg` upon scrolling into the footer (`footerZoomStage`: `idle -> yellow -> logo -> clearing -> zoom -> done`).
  - Updated `FooterAnimatedWordmark` to drive real wrapper layout height (`useTransform(visibleRatio, r => r * baseHeight)`) rather than an overlay mask so the entire `<footer>` smoothly shrinks (`1209px -> 870px`) and springs back in height across the `339px` wordmark collapse cycle (respecting `prefers-reduced-motion`).
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed with exit code `0`.
  - `npm run build` (`node scripts/generate-tokens.mjs && next build` on Next.js 16.5.1 Turbopack) passed with exit code `0` across all 9 static routes.
  - Headless Chrome verification (`1440×1024` desktop & `393×852` mobile against production server `next start`) verified zero horizontal overflow (`desktopOverflowInitial: 0`, `mobileOverflow: 0`), zero broken images (`brokenImgsDesktop: []`), zero console/page/HTTP `>= 400` errors, Hero sticky lock & inner stream translation (`dashTop: 100`, `y: -485 -> -865` desktop; `dashTop: 84`, `y: -1481` mobile), `ControlWorkSection` step `4` hover (`Audio.`, `Creator-verified.`) + mobile tap (`mobileVideoPressed: "true"`), `FaqSection` closed-by-default (`0 -> 1`), and Footer yellow-square zoom completion (`zoomMidStage: "zoom" -> zoomDoneStage: "done"`) followed by `339px` footer height collapse (`footerHeightRange: 870..1209`).

## 9. Request Access Form, Button State Reset, Hero Spacing & Un-Squeezed CTA (`2137:4713`, `2135:4136`, `2131:3683`)
- **Request Access Popup Form (`src/components/EarlyAccessModal.tsx`, `src/components/EarlyAccessForm.tsx`, `public/assets/modal/*.svg`):**
  - Replaced modal layout and form steps to match Figma `2137:4713` (`880px` desktop / `333px` mobile framing, `Step 1: What brings you to Provena?`, `Step 2: Tell us where to reach you.`, `Step 3: You're in!`).
  - Downloaded role icons (`icon-provider.svg`, `icon-lab.svg`, `icon-partner.svg`) and bottom confirmation wordmarks (`wordmark-crop-desktop.svg`, `wordmark-crop-mobile.svg`).
  - Implemented hover-expandable role choices on Step 1, optional short note & 15-minute demo toggle on Step 2 with validation, and a `createPortal` `#EDF060` speed-zoom entrance (`0.52s`, `EASE_OUT_EXPO`) directly into the yellow square of the form's bottom wordmark on `"You're in!"`.
- **Button & Nav Link State Reset (`src/app/globals.css`, `src/components/Navbar.tsx`, `src/components/EarlyAccessButton.tsx`):**
  - Updated `.nav-link-tile` per `2135:4136` so hover tints softly and press/click flashes `#EDF060` with outward `-12px 12px 0 #171219` shadow, then returns to transparent `#171219` default upon release (removed persistent `data-active="true"` hold on `Navbar` links while keeping `:focus-visible` and `aria-current="page"`).
  - Added `.btn-ghost-tile` per `2137:4630` (`Back` and subtle buttons: `#171219` default -> `--grey-2` hover -> `--neutral-n75` pressed -> returns to default).
- **Hero-to-Navbar Gap (`src/components/HeroSection.tsx`):**
  - Reduced Hero heading top padding by `40px` (`pt-[56px] lg:pt-[80px]` -> `pt-[16px] lg:pt-[40px]`), shifting `h1Top - headerBottom` from `180px` to `140px` on desktop (`1440×1024`).
- **Un-Squeezed Sticky Slidable & Live-Ticking CTA Section (`src/components/FinalCtaSection.tsx`, `src/app/globals.css`):**
  - Restored full un-squeezed `1480px` obsidian `Frame 167` ledger (`HeroStream` `1360px` wide) bleeding past the right viewport edge with `"Request Access"` + `"Find licensed data"`.
  - Followed embedded notes `2131:3558` & `2138:4717`: continuous 2D diagonal icon scroll (`.cta-pattern-marquee`), live-updating metrics (`p95 latency`, `Cache hit`, monotonically accruing `Royalty accrued`) and 3-column infinite vertical retrieval tape (`.cta-ticker-stream`), sticky section pin across horizontal left-to-right slide (`maxSlide`), plus direct pointer drag/swipe support (`cursor-grab`).
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`next build`, Next.js 16.5.1 Turbopack) passed across all 9 static routes (`exit 0`).
  - Headless Chrome verification (`1440×1024` desktop & `393×852` mobile against `next start`) verified zero overflow (`desktopOverflow: 0`, `mobileOverflow: 0`), zero console/page/HTTP `>= 400` errors, `heroGapDesktop` `140px`, full 3-step modal flow + `You're in!` yellow-square zoom (`zoom -> done`), `/data-owners` nav click returning to default (`hasDataActive: false`, `hasDataPressed: false`, `afterBg: "rgba(0, 0, 0, 0)"`, `beforeOpacity: "0"`), and `FinalCtaSection` un-squeezed `1480px` black frame sticky sliding (`0 -> -733.8px` desktop, `-608.8px` mobile) with live-updating ticker figures (`111 ms / $12.8782 -> 115 ms / $12.8811`).

## 10. Updated Footer Yellow Entrance, Progress Bar Removal, Tab Step Resets & Input States (`2102:5498`, `2131:3695`, `2146:5865`)
- **Footer Pure-Yellow Approach & Wordmark Loop (`src/components/Footer.tsx`):**
  - Updated `IntersectionObserver` to observe `<footer ref={footerRef}>` directly (`threshold: 0.02`) and removed the centered `/assets/logo-intro.svg` flash so a solid `#EDF060` frame (`2144:5862` / `2144:5863`) appears immediately as the user approaches `<footer>`, aligns the footer wordmark behind the curtain, speed-zooms (`0.52s`, `EASE_OUT_EXPO`) straight into the yellow square of the footer logo, and starts the recursive height-halving loop (`2131:3695`).
  - Added pointer click `.blur()` on `.footer-link-tile` links (`Explore`, `Socials`, `Contact Us`) so clicked links return immediately to their resting `#a09ea1` / `#171219` state.
- **Fair Exchange Progress Bar Removal & Tab Reset (`src/components/FairExchangeSection.tsx`):**
  - Removed the bottom architectural scroll progress bar, `01 / 03` counter, and step jump buttons (`smoothProgress` / `jumpToStep` removed).
  - Updated tab selection (`handleAudienceSelect`) with `suppressScrollUntilRef` to reset `stepIndex` to `0` (Step 1) and rewind `window.scrollTo` back to the top of `trackRef` so switching from `"For data providers"` at Step 3 to `"For AI labs"` always begins from Step 1.
- **Control Work Tab Reset (`src/components/ControlWorkSection.tsx`):**
  - Updated tab selection (`handleAudienceSelect`) with `suppressScrollUntilRef` and sticky-offset calculation so switching tabs after scrolling down resets `stepIndex` to `0`, clears active tile highlight (`hoveredItemId`), and returns to the top of `ControlWorkSection`'s scroll runway.
- **Request Access Modal Drop-Shadow Removal & Form Input States (`src/components/EarlyAccessModal.tsx`, `src/components/EarlyAccessForm.tsx`, `src/app/globals.css`):**
  - Removed `shadow-[-12px_12px_0px_0px_var(--neutral)]` from `<Dialog.Content>` in `EarlyAccessModal.tsx`.
  - Added `.form-input-tile` states matching Figma `2146:5865` (`default`: `var(--grey-2)`, `hover`: `var(--neutral-n50)`, `focus`/`active`: darkened 20% black gradient over `rgba(23, 18, 25, 0.05)` without an outline border ring) on `Name`, `Email`, and `Note` inputs.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed with exit code `0`.
  - `npm run build` (`node scripts/generate-tokens.mjs && next build` on Next.js 16.5.1 Turbopack) passed with exit code `0` across all 9 static routes.
  - Headless Chrome verification (`1440×1024` desktop & `393×852` mobile against `next start`) verified zero horizontal overflow (`overflowX: null`), zero broken images (`brokenImgs: []`), zero console/page/HTTP `>= 400` errors, `FairExchangeSection` progress text removal (`hasProgressText: 0`) and tab-switch reset (`3 -> 1`, then `1 -> 2 -> 3` scroll progression), `ControlWorkSection` tab-switch reset to runway top (`top: 100` desktop, `top: 68` mobile, progressing to Step 3 on `"For AI labs"` scroll), `EarlyAccessModal` zero drop-shadow (`boxShadow: "none"`) with verified `.form-input-tile` default/hover/focus styles (`outlineStyle: "none"`), and `Footer` pure-yellow entrance (`stage: "yellow"`, `overlayCenteredLogoCount: 0`) zooming into `"done"` followed by live footer height animation (`delta: 283.2px` desktop, `delta: 71.2px` mobile) and footer link blur-on-click (`footerLinkFocusedAfterClick: false`).

## 11. Modal Wordmark Collapse Loop & Value Story Section Rebuild (`2151:6638`)
- **Shared Wordmark Collapse Loop (`src/components/WordmarkCollapse.tsx`, `src/components/EarlyAccessForm.tsx`, `src/components/Footer.tsx`):**
  - Extracted the recursive height-halving + spring rebound animation loop (`1 -> 0.5 -> 0.25 -> 0.125 -> 0.0625 -> 0 -> 1`) into a shared `WordmarkCollapse` component (`ResizeObserver` measuring live child `offsetHeight`) reused by both `Footer` and the `You're in!` modal confirmation (`EarlyAccessForm.tsx`).
  - Starts the modal confirmation wordmark loop (`marker="modal"`) after the `#EDF060` yellow-square speed-zoom completes (`confirmZoomStage === "done"`) across both desktop (`wordmark-crop-desktop.svg`, `81px`) and mobile (`wordmark-crop-mobile.svg`, `30px`) viewports.
- **Value Story Section Rebuild (`src/components/ValueStorySection.tsx`, `public/assets/story/story-*.svg`):**
  - Downloaded all 12 vector assets for Figma `2151:6638` (`story-without-1-who*.svg` .. `story-without-3-why*.svg`, `story-with-1-articles-*.svg` .. `story-with-3-research-*.svg`).
  - Built default `"Without Provena"` (`var(--white)` canvas) and `"With Provena"` (`var(--blue)` `#225560` canvas) with desktop hover and mobile tap interactions (`2148:5997`), progressive subtitle clause lighting (`Who` / `What` / `Why` on white), and bright white vector + label highlights (`Articles` / `Recordings` / `Research` on teal).
  - Connected scroll choreography (`340dvh` sticky track): staggered horizontal 3D `rotateY(0deg -> 180deg)` card flips progressing left-to-right / top-to-bottom (`2148:6200`: `[0.1, 0.46]`, `[0.2, 0.56]`, `[0.3, 0.66]`), paired with `"Without Provena"` scaling inward (`1 -> 0.944`) while `"With Provena"` rises upward from below (`y: 100% -> 0%`, `scale: 0.96 -> 1`, per `2148:6199`).
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) passed across all 9 static routes (`exit 0`).
  - Full desktop (`1440×1024`) and mobile (`393×852`) headless Chrome E2E verification against `next start` passed with zero horizontal overflow, zero broken images, and zero console/page/HTTP `>= 400` errors across all checks:
    - Modal wordmark collapse/rebound verified (`heightDelta: 81px` desktop `81 -> 0 -> 47.4`; `heightDelta: 30px` mobile `30 -> 0 -> 28.2` after `confirmZoomStage === "done"`).
    - `ValueStorySection` verified (`initialPhase: "without"`, `whoCaptionCount: 1`, staggered `rotateY` matrices at `35%` scroll, `settledPhase: "with"`, `articlesCaptionCount: 1` on both desktop hover & mobile tap).
    - Regression suite confirmed `Footer` yellow-square entrance (`yellow -> done`) + `WordmarkCollapse` height delta (`284.5px` desktop, `70.2px` mobile), `FairExchangeSection` tab reset (`3 -> 1`), and `ControlWorkSection` runway reset.

## 12. Value Story Transition Redesign & Seamless Black Seam (`2148:6053`, `2148:6086`)
- **Removed 3D Rotations & Unified Motion Stack (`src/components/ValueStorySection.tsx`):**
  - Switched `ValueStorySection.tsx` imports from `"framer-motion"` to `"motion/react"` (consistent with `AppShell.tsx`'s `<MotionConfig reducedMotion="user">`) and extracted a shared `StoryTile` component used by both `"Without Provena"` and `"With Provena"`.
  - Removed all horizontal `rotateY(0 -> 180deg)` 3D card flips, `perspective`, and `preserve-3d` layers from `"Without Provena"`, keeping desktop hover, `:focus-visible`, and mobile tap highlights (`Who` / `What` / `Why` and `Articles` / `Recordings` / `Research`).
  - Added a post-mount guard (`hasMounted`) before switching into the static `prefersReducedMotion` markup so SSR HTML and initial client hydration match cleanly.
- **Step-Back Recession, `40px` Peek & Staggered Vector Rise (`src/components/ValueStorySection.tsx`, `src/components/ComparisonSection.tsx`):**
  - Made `ValueStorySection` full-bleed (`ml-[calc(50%-50vw)] w-screen`) with a `360dvh` scroll runway (`trackRef`) whose sticky viewport clears the measured `<header>` height (`top-[84px] lg:top-[100px]`, measured via `ResizeObserver`) over a `var(--neutral)` (`#171219`) backdrop.
  - **Beat 1 (`[0.08, 0.34]`):** `"Without Provena"` steps backward (`scale: 1 -> stepBackScale`, responsive `(vw - 80) / vw` clamped `[0.7964, 0.9444]` for exact `40px` inset flanking `#171219` margins on `1440px` desktop and `393px` mobile) and dims (`opacity: 1 -> 0.90` -> `#E6E5E0` off-white) via `cubicBezier(0.16, 1, 0.3, 1)`.
  - **Beat 2 (`[0.28, 0.56]`):** Full-bleed `"With Provena"` (`var(--blue)` `#225560`) rises smoothly from below (`y: "102%" -> "0%"` with `cubicBezier(0.16, 1, 0.3, 1)` fast initial surge and cushioned deceleration) and settles at `top-[40px]`, preserving the `40px` top peek of the recessed white stage flanked by `#171219` (`2148:6086`).
  - **Beat 3 (`[0.50, 0.86]`):** As the teal sheet settles at the top, the three `"With Provena"` vector frames (`Articles` `[0.50, 0.74]`, `Recordings` `[0.56, 0.80]`, `Research` `[0.62, 0.86]`) stagger-slide upward (`y: 120 -> 0`, `opacity: 0 -> 1`) using `cubicBezier(0.16, 1, 0.3, 1)` deceleration without rotations.
  - **Seamless Exit into Dark Section (`src/components/ComparisonSection.tsx`):** Removed `mt-[40px] lg:mt-[80px]` (`-> mt-0`) so scrolling past `"With Provena"` flows flush (`seamGapPx: 0`) directly into the `#171219` `ComparisonSection`.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) compiled cleanly with 9 static routes (`exit 0`).
  - Headless Chrome CDP verification against `next start` across `1440×1024` desktop, `1280×720` laptop, and `393×852` mobile confirmed:
    - Zero horizontal overflow (`overflowX: false`), zero broken images (`brokenImgs: []`), zero console/page/HTTP `>= 400` errors on desktop, laptop, and mobile, and `hasRotate3d: false` at every scroll beat.
    - Step-back recession & `40px` flanking `#171219` edges at `p = 0.40` (`scale: 0.9444`, `opacity: 0.9`, `leftInset/rightInset: 40` desktop; `scale: 0.7964`, `leftInset/rightInset: 40` mobile).
    - Teal sheet arrival at `topOffsetInSticky: 40` with staggered vector slide-up (`p = 0.58`: `articles y = 20.89`, `recordings y = 119.84`, `research y = 120` desktop) settling cleanly by `p = 0.92` (`y = 0`, `opacity = 1`), preserving `"Who"` and `"Articles"` interactive clicks and `seamGapPx: 0` into `ComparisonSection` (`compExpandedStage: "4"`).
    - `prefers-reduced-motion: reduce` fallback rendered static `"Without Provena"` and `"With Provena"` stages (`hasStickyViewport: false`, all 6 card buttons present, `brokenImgs: 0`, `overflowX: false`).

## 13. Data Owners Page (`/data-owners`) & Global Audience Copy Update (`2174:14565`, `2174:14624`, `2174:14564`, `2174:14655`, `2174:14672`)
- **Global Audience Copy Normalization (`2174:14567`):**
  - Updated UI audience copy across `src/components/ControlWorkSection.tsx`, `src/components/FairExchangeSection.tsx`, `src/components/EarlyAccessForm.tsx`, and `src/components/Footer.tsx` (`"data providers"` -> `"data owners"` and `"AI labs"` -> `"AI teams"`, plus matching role labels `"Data Owner/Creator"` / `"AI Team/Data Buyer"`), keeping all existing visual styles unchanged.
- **Data Owners Route (`src/app/data-owners/page.tsx`) & Shared Modules (`src/components/data-owners/`):**
  - **Shared Data & Header Hook (`data.ts`, `useHeaderOffset.ts`, `DashboardOverviewPreview.tsx`):** Downloaded all Section 2 SVG assets (`articles-*`, `audio-*`, `video-*`, `images-*`, `research-*`) into `public/assets/data-owners/` and shared domain buy requests (`BUY_REQUESTS`), usage monthly bars (`USAGE_MONTHS`), and `<header>` `ResizeObserver` height tracking.
  - **Section 1 (`DataOwnersHeroSection.tsx` — `2174:14565` & `2174:14624`):** Implemented `"Your files. Your terms."`, `"Request Access"` modal trigger, `"Find licensed data"` link, and interactive `"Buy requests"` board with `"See all"` toggle (3 -> 6 varied buy requests), expandable details (`#0e0b0f` desktop / `#171219` mobile cards, `#91923b` `see more` toggle), and tactile `"Approve"` / `"Decline"` state buttons.
  - **Section 2 (`DataOwnersContentTypesSection.tsx` — `2174:14564`):** Built sticky top-to-bottom progressive reveal (`Articles.` -> `Audio.` -> `Video.` -> `Images.` -> `Research`) with `EASE_OUT_EXPO` step entrances and interactive desktop hover / focus-visible / mobile tap highlight & dimming in the final 5-item view.
  - **Section 3 (`DataOwnersRequestsZoomSection.tsx` — `2174:14655`):** Built sticky two-column stage (`"Know who uses your work."`) transitioning via scroll speed-zoom from `DashboardOverviewPreview` into the interactive `"Buy requests"` feed on desktop and mobile.
  - **Section 4 (`DataOwnersFeeZoomSection.tsx` — `2174:14672` & `2174:14670`):** Built sticky two-column stage (`"Only 10 percent."`) transitioning from `DashboardOverviewPreview` -> full `Usage` chart -> zoomed closeup centered on `Apr` (`$610.00` Gross usage / `$549.00` Earnings / `Accesses: 63`) with clickable month bars.
  - **Bottom CTA & Hydration Safety (`FinalCtaSection.tsx`):** Appended homepage `FinalCtaSection` directly above `Footer` (`seamGap: 0`) and added post-mount `hasMounted` gating for `prefersReducedMotion` in `FinalCtaSection.tsx` to eliminate SSR React error `#418` under `prefers-reduced-motion: reduce`.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) compiled cleanly across all 9 static routes (`exit 0`).
  - Headless Chrome CDP verification against `next start` confirmed zero console/page/HTTP `>= 400` errors, zero broken images, and zero horizontal overflow across `1440×1024` desktop, `1280×720` laptop, `393×852` mobile, `/` global copy modal check, and `prefers-reduced-motion: reduce` fallback (including interactive `See all` -> 6 rows, `Approve` state update, Step 4 tile click `articles`, `Jun` usage closeup selection, and `seamGap: 0` CTA-to-Footer alignment).

## 14. Static Scroll Copy, Expanded Buy Requests, Teal-Framed 2D Canvas Travel & Updated Fee Layout (`2174:13516`, `2174:14672`, `2174:14670`)
- **Expanded Hero Buy Requests (`src/components/data-owners/data.ts`, `src/components/data-owners/DataOwnersHeroSection.tsx`):**
  - Added 4 additional buyer requests (`Lattice Robotics`, `Meridian Legal AI`, `Northwind Audio`, `Beacon Health Systems`, bringing `BUY_REQUESTS` to 10 entries total) and increased the default visible feed in `DataOwnersHeroSection` from 3 to 7 rows (`"See all"` expands to all 10).
- **Static Body Copy During Scroll SVG Swaps (`src/components/data-owners/DataOwnersContentTypesSection.tsx`, `src/components/FairExchangeSection.tsx`, `src/components/ControlWorkSection.tsx`):**
  - Kept the copy block outside `<AnimatePresence>` across `DataOwnersContentTypesSection`, homepage `FairExchangeSection`, and homepage `ControlWorkSection` so text stays mounted at `opacity: 1` without unmounting or skipping on scroll while only the SVG artwork transitions.
  - Preloaded all muted/active content-type SVGs on mount and switched the desktop stage in `DataOwnersContentTypesSection` to persistent per-item layout motion (`key={item.id}`) so previously revealed icons remain visible without flicker or decode blanks.
- **Section 3 Teal-Framed 2D Canvas Tour & Continuous Marquee (`src/components/data-owners/DataOwnersRequestsZoomSection.tsx`, `src/components/data-owners/DashboardOverviewPreview.tsx`):**
  - Extracted shared HeroStream primitives (`HeroStreamTopBar`, `HeroStreamSidebar`, `HeroStreamKpiGrid`) and housed a single `2200×2520` workspace canvas inside the `#225560` (`var(--blue)`) top-left L-border (`2174:13516`).
  - Replaced opacity crossfades with multi-stop scroll-driven 2D canvas panning/scaling (`Start` HeroStream overview -> fast canvas hops across `Active catalogs`, `Receipts`, and `Settlement log` -> cushioned deceleration onto the `Buy requests` card) containing a continuous infinite vertical marquee loop (`.cta-ticker-stream`).
- **Section 4 Swapped Layout & Measured Canvas Close-Up (`src/components/data-owners/DataOwnersFeeZoomSection.tsx`):**
  - Applied updated Figma `2174:14672` ordering across breakpoints: desktop places the `#225560` bottom-right L-framed canvas on the left (`Only 10 percent.` top-right, `Free to upload and list...` bottom-right), while mobile places the teal canvas on top with the subtitle in the middle and `Only 10 percent.` at the bottom.
  - Added measured union bounds across the `Apr` column (`aprBarRef`) and indicator summary (`indicatorBoxRef`) so the fast multi-hop workspace pan settles cleanly on `Apr` + `$610.00` Gross usage / `$549.00` Earnings / `Accesses: 63` without clipping on desktop, laptop, or mobile.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) compiled cleanly across all 9 static routes (`exit 0`).
  - Headless Chrome CDP verification (`verify-data-owners.mjs`, `exit 0`) confirmed:
    - Hero displays 7 initial buy requests (`rowsInitial: 7`), expands to 10 (`rowsExpanded: 10`), and retains interactive expand + `Approve` state updates.
    - DOM identity & `opacity: "1"` preserved for static body/heading copy across scroll steps in `DataOwnersContentTypesSection`, `FairExchangeSection`, and `ControlWorkSection` (`sameBodyNode: true`, `sameTitleNode: true`).
    - Single continuous canvas transform waypoints and running `.cta-ticker-stream` marquee (`rowCount: 20`, `animationPlayState: "running"`) in Section 3 (`requests-zoom`) and Section 4 (`fee-zoom`), verified visually across `1440×1024`, `1280×720`, and `393×852` with zero horizontal overflow, zero broken images, zero console/page/HTTP `>= 400` errors, and verified `prefers-reduced-motion: reduce` fallback.

## 15. About Hero Typing Effect & Initial Case Studies Split Entrance (`2214:5209`, `2214:5445`)
- **Zero-CLS Typewriter Hook (`src/components/useTypewriterReveal.ts`):**
  - Extracted shared typewriter reveal hook (`120ms` start delay, `34ms`/char cadence, `520ms` caret linger, optional `pauseAtIndex`, `prefers-reduced-motion` bypass) driving both `src/components/case-studies/CaseStudiesHeroSection.tsx` and `src/components/about/AboutHeroSection.tsx` with invisible ghost text reserving exact multi-line height.
- **Case Studies Split Entrance (`src/components/case-studies/CaseStudiesSplitSection.tsx`):**
  - Updated split showcase to open on the centered Figma `2214:5209` yellow stage with subtle scroll-in lift, then FLIP yellow text and board left as the teal pane pushes in from the right (`2214:5445`).
- **Verified (retroactively logged):**
  - Passed `npm run typecheck`, `npm run build`, and headless Chrome CDP checks on `/about` and `/case-studies` before Section 16 superseded the split-section scroll choreography.

## 16. Case Studies Framed Sticky Split, AI Teams Pricing & Mobile Numbers, and About Completion (`2264:11427`, `2212:512`, `2264:11958`, `2264:11959`, `2214:8501`)
- **Case Studies Framed Split & Dual Inner Sticky Scroll (`src/components/case-studies/CaseStudiesSplitSection.tsx`):**
  - Updated desktop choreography for Figma `2264:11427` / `2264:10693` (note `2264:11429`): `2214:5209` centered yellow enters -> `2214:5445` teal slides in from right -> `#171219` `40px` outer frame zooms out around both halves -> stage pans so both `Buy requests` (`2264:10740`) and `HeroStream` (`2264:10883`) stay sticky and scroll through all rows before unsticking.
  - Updated mobile choreography (`2214:6809` -> `2214:7285` -> `2264:10974`): `#171219` `20px` outer frame zooms out while both compact inner boards scroll through all 10 buy requests and 8 usage requests before releasing. Switched mobile receipt title from `break-words` to `truncate`, removed unused `mobileYellowPushY` / `mobileTealBottomOpacity` motion values, and kept reduced-motion static `#171219`-framed fallbacks.
- **AI Teams Pricing Growth Frame & Cup-Fill Motion (`src/components/ai-teams/AiTeamsPricingSection.tsx`):**
  - Rebuilt pricing interaction for Figma `2212:512` (defaults `2203:2815` / `2212:428`, non-growth `2264:11626` / `2212:162`, growth `2264:11847` / `2264:11514`): default renders all 3 cards at `opacity: 1` with flush top-to-bottom 3-sided `#171219` U-frame on `Growth` (`top-0 -inset-x-[12px] -bottom-[12px]`).
  - Hover/click on `Pay as you go` or `Custom` rises `#edf060` cup-fill from bottom, switches checks to `icon-check-growth.svg`, sets button text yellow, and dims siblings (`opacity: 0.42`). Hover/click on `Growth` keeps the interior white, rises a yellow U-outline cup-fill over the black frame, rises yellow fill inside `Request access` with `#171219` text, and dims siblings (`opacity: 0.42`). Kept `Custom` button label as `"Book a demo"` (Figma `2264:11626` copied `"Request access"` erroneously).
- **AI Teams Collections Mobile Numbers (`src/components/ai-teams/AiTeamsCollectionsSection.tsx`):**
  - Removed `!mobile` and `hidden lg:block` guards so bold collection step numbers `1`–`5` render cleanly on mobile viewports, tightening mobile artwork max-width from `30dvh` to `26dvh` for balanced vertical spacing.
- **About Promises, Real Payouts Loop & Bottom CTA (`src/components/about/`, `src/app/about/page.tsx`, `src/components/case-studies/CaseStudiesCtaSection.tsx`):**
  - Downloaded 5 SVGs (`promise-1-removal.svg`, `promise-2-resale.svg`, `promise-3-encryption.svg`, `promise-4-audit.svg`, `payouts-rings.svg`) into `public/assets/about/`.
  - Removed bottom negative margin overlap from `AboutStandardsSection.tsx` so subsequent sections align flush at `0px`.
  - Created `AboutPromisesSection.tsx` (`2264:11958` / `2214:8112`, instruction `2264:11512`) as a dark `#171219` sticky alternating scroll morph matching `AiTeamsCollectionsSection`, with mobile vertical stack and reduced-motion static layout.
  - Created `AboutPayoutsSection.tsx` (`2264:11959`) with `"Real payouts. Real answers."`, `mailto:hello@provena.io`, and a DPR-clamped Canvas2D dual-ring isometric 3D extrusion loop (`LOOP_DURATION_MS = 8400`, zero pause/seam; outer ring spins top -> right -> down -> bottom / bottom -> left -> up -> top around `normalize([0.46, 0.14, -0.876])`; inner ring spins horizontally left around `[0, 1, 0]`, non-intersecting radius clearance `0.594 < 0.80`, inline depth-sorted silhouette rim strokes, reduced-motion static `payouts-rings.svg` fallback, sized `max-w-[min(100%,520px)] lg:max-w-[min(640px,62dvh)]` to fit comfortably in desktop viewport).
  - Generalized `CaseStudiesCtaSection.tsx` with optional `heading`, `sectionId`, and `headingId` props, created `AboutCtaSection.tsx` (`2214:8501`) with `"If this standard sounds right, join us early."` and shared yellow marquee pattern flush above `Footer`, and wired all sections in `src/app/about/page.tsx`.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) passed (`exit 0`).
  - `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) compiled cleanly across all 9 static routes (`exit 0`) after final visual polish edits.
  - Headless Chrome CDP verification (`verify-all.mjs` + `verify-patch.mjs`, `exit 0`, zero console errors, zero horizontal overflow across `1440×900`, `1280×720`, and `375×812`) confirmed:
    - Case Studies split desktop/laptop/mobile choreography, `#171219` outer matte frame zoom-out, full inner scroll completion (`buyGapBottom: -0.34px`, `dashGapBottom: -0.55px`), clean truncated mobile receipt title (`rcpt_891k · Industrial_Safety_Seq...`), and reduced-motion static layout.
    - AI Teams Pricing default flush Growth U-frame (`topDelta: 0`, `bottomDelta: 12`, `leftDelta: -12`, `rightDelta: 12`, all opacities `"1"`), active cup-fill states & sibling dimming on hover/click across desktop and mobile, and Collections mobile numbers `1`–`5` visible with zero clipping/overlap.
    - About `0px` section seams (`standardsToPromises: 0`, `promisesToPayouts: 0`, `payoutsToCta: 0`, `ctaToFooter: 0`), live Hero typing, 4 alternating Promises steps (desktop + mobile), depth-sorted multi-frame dual-ring isometric animation (`558×558` canvas inside `1440×900` viewport) + `prefers-reduced-motion: reduce` static SVG (`reducedMotionAboutSvg: true`), and Bottom CTA layout matching Case Studies.

## 17. X Profile Link Redirect & Full-Height Case Studies Inner Boards
- **`hello@provena.io` Links (`src/components/Footer.tsx`, `src/components/about/AboutPayoutsSection.tsx`):**
  - Updated both `hello@provena.io` anchors from `mailto:hello@provena.io` to `https://x.com/passi0nfruitdsg` with `target="_blank" rel="noopener noreferrer"`, matching the existing social links in `Footer.tsx`.
- **Full-Height Case Studies Desktop Inner Boards (`src/components/case-studies/CaseStudiesSplitSection.tsx`):**
  - Replaced the fixed `stickyH * 0.68` cap on `desktopBoardHeight` with exact unscaled vertical space computation (`(stickyH - 80) / frameScale - 80`, matching the `40px` horizontal inset symmetrically at top and bottom) and aligned `desktopPanTravel` to `visibleLocalTop + 40`, removing the empty vertical bottom void while keeping board widths unchanged.
- **Verified:**
  - `npm run typecheck` (`tsc --noEmit`) and `npm run build` (`node scripts/generate-tokens.mjs && next build`, Next.js 16.5.1 Turbopack) passed (`exit 0`).
  - Headless Chrome CDP check (`verify-follow-up.mjs`, `exit 0`, `0` console errors) confirmed both `hello@provena.io` links route to `https://x.com/passi0nfruitdsg` (`mailtoCount: 0`), exact `~37.5px` top/bottom/side symmetry at `1280×720` (`buyTopGap: 37.85`, `buyBottomGap: 37.15`, `tealTopGap: 37.85`, `tealBottomGap: 37.15`) and `1440×900` (visually confirmed in `f-cs-1440-start.png`, `f-cs-1440-end.png`, `f-cs-1280-start.png`), and complete end-of-scroll inner alignment (`buyGapBottom: -0.07px`, `dashGapBottom: -0.12px`).




