# TraceBack — UI & Design System Specification (`ui.md`)

> **Product:** TraceBack — *Build beyond the right answer. Trace misconceptions back to their root prerequisite.*  
> **Visual Identity:** **MIT Cardinal & Architectural Limestone** — editorial sharpness inspired by MIT Press & MIT OpenCourseWare, paired with an Obsidian Lab Dark Mode.  
> **Primary Stack:** Next.js (App Router, TypeScript), Tailwind CSS, React Flow (`@xyflow/react`), Lucide Icons.

---

## 1. Design Principles & Brand Identity

1. **MIT Editorial Precision Meets Diagnostic Calm**
   - Stark architectural clarity: crisp limestone paper surfaces, hairline structural grids, Swiss geometric typography, and unmistakable **MIT Cardinal (`#750014`)** as the primary brand stamp.
   - Avoids generic SaaS blue/purple AI-wrapper templates and avoids childish quiz-app aesthetics.
2. **Deliberate Separation of Brand Red vs. Diagnostic Faults**
   - Because MIT Cardinal is the brand primary (brand emblem, primary buttons, active tabs, section rules), **Root Misconception** states use a distinct **Signal Vermilion (`#C94A18` / `#FB8C5B`)** so broken concepts stand out cleanly without making the entire interface feel like an error banner.
3. **Diagnostic, Never Punitive**
   - Never shame the learner ("0/10 WRONG"). Always frame diagnoses constructively: *"Fragile Mental Model"*, *"Root Misconception Isolated"*, *"Mental Model Repaired"*.
4. **Always Show the Structure Under the Hood**
   - Keep the **Reasoning Workspace** (left) and **Live Prerequisite Knowledge Graph** (right) side-by-side on desktop so students and judges watch the deterministic diagnostic walk happen live.
5. **60-Second Judge Click-Test**
   - Zero login wall, zero API-key setup. One-click **Guided Trace** presets immediately load a *"right answer, hidden misconception"* scenario.

---

## 2. Brand Mark: Stylized Collegiate `T.` Monogram

- **Concept:** A bold **collegiate slab-serif `T.`**—a classic bracketed varsity/collegiate `T` with hanging crossbar serifs and a crisp architectural baseline period (`.`), framed inside a `36×36` square crest with an inner hairline border (`rx="1.5"`).
- **Color Treatment:**
  - **Light Mode:** Solid MIT Cardinal `#750014` crest with crisp `#FFFFFF` `T.` mark & 35% inner hairline border.
  - **Dark Mode:** Luminous Cardinal `#EB4C60` crest with deep ink `#120507` `T.` mark (WCAG AA+ contrast).
- **Usage:** Rendered as a reusable `<TraceBackLogo size={36} />` SVG component in the top-left header, favicon, and Devpost cover graphics—never plain default text.

---

## 3. Color System & Theme Tokens

Implemented via CSS custom properties on `<html data-theme="light" | "dark">`, persisted in `localStorage` and hydrated without flash.

### Surfaces, Borders & Text

| Token | Light Mode (*Architectural Limestone*) | Dark Mode (*Obsidian Lab*) | Usage |
| --- | --- | --- | --- |
| `--tb-canvas` | `#F7F6F3` | `#0D0E10` | Main app background & graph canvas |
| `--tb-surface` | `#FFFFFF` | `#15171A` | Cards, panels, React Flow node cards |
| `--tb-subtle` | `#EEEDE9` | `#1E2126` | Secondary strips, tabs, quote boxes, inputs |
| `--tb-dot` | `#CFCFC8` | `#2E333B` | Dotted grid pattern on Knowledge Graph |
| `--tb-border` | `#DFDFD9` | `#282C33` | Hairline structural borders |
| `--tb-border-strong` | `#BFBFB6` | `#3E444F` | Focused inputs, default graph edges |
| `--tb-text` | `#111315` | `#F2F3F5` | Primary ink (headings, body, node titles) |
| `--tb-text-sec` | `#4A4F55` | `#A1A7B0` | Secondary descriptions & subtitles |
| `--tb-text-muted` | `#767C84` | `#717882` | Captions, timestamps, edge annotations |

### Brand Accent & Diagnostic Mastery States

| Token | Light Mode | Dark Mode | Semantic Meaning |
| --- | --- | --- | --- |
| `--tb-accent` | `#750014` | `#EB4C60` | **MIT Cardinal** — brand crest, primary CTAs, active tabs, accent rules |
| `--tb-accent-bright` | `#A31F34` | `#FF6B7D` | Hover state for primary MIT Cardinal buttons |
| `--tb-accent-fg` | `#FFFFFF` | `#120507` | High-contrast text on `--tb-accent` surfaces |
| `--tb-accent-soft` | `#F9EBEE` | `#36121A` | Active tab tint, selected focus chips |
| `--tb-mastered` | `#0D6E52` | `#3DD4A3` | **Lab Emerald-Teal** — verified mastery / repaired concept |
| `--tb-mastered-bg` | `#E6F5F0` | `#0B3025` | Mastered badge & success summary tint |
| `--tb-probing` | `#B37400` | `#F5BE4F` | **Technical Ochre** — currently investigating / uncertain belief |
| `--tb-probing-bg` | `#FEF7E6` | `#362608` | Probing badge & active hypothesis tint |
| `--tb-root` | `#C94A18` | `#FB8C5B` | **Signal Vermilion** — isolated root-cause misconception *(distinct from Cardinal)* |
| `--tb-root-bg` | `#FFF0EA` | `#3B1A0D` | Root-cause alert border & badge tint |
| `--tb-unvisited` | `#6B727A` | `#8B959E` | **MIT Silver-Gray** — unvisited / neutral concept node |
| `--tb-unvisited-bg` | `#EEEFF1` | `#20242A` | Unvisited badge tint |

> **Geometry Rule:** Use crisp, architectural corner radii (`rounded` `4px` for badges/buttons/inputs, `rounded-lg` `8px` for cards/nodes) paired with subtle `2px` cardinal or semantic accent top/left rules rather than overly bubbly pill cards.

---

## 4. Typography & Scale

| Role | Font Stack | Weight / Size | Usage |
| --- | --- | --- | --- |
| **Architectural Display** | `Inter` / `Helvetica Neue`, system-ui, sans-serif (`tracking-tight`) | 700 / `18px–26px` | Wordmark, headings, root-cause callouts |
| **UI Body** | `Inter`, system-ui, sans-serif | 400–600 / `13px–15px` | Questions, explanations, micro-lab controls |
| **Diagnostic Mono** | `JetBrains Mono`, ui-monospace, monospace | 400–600 / `12px–13px` | Belief `%`, equations, call-stack frames, engine trace logs, benchmark tables |

- Minimum font size everywhere (including graph nodes & SVG labels): **`12px` (`text-xs`)**.
- All numeric metrics, belief probabilities, and table cells use `font-variant-numeric: tabular-nums`.

---

## 5. Layout & Navigation Architecture

### 5.1 Top Header Bar (`56px`, sticky)
- **Left:** Stylized Collegiate `T.` Mark + `TraceBack` wordmark + `/ diagnostic engine` subtle mono tag + **Domain Switcher** (`Biology · Enzymes` | `CS · Recursion`).
- **Center:** **View Tabs** (`Diagnostic Lab` | `Evaluation & Architecture`).
- **Right:** `Reset` button + **Light / Dark Theme Toggle**.

### 5.2 Guided Judge Onboarding Strip (Compact, Dismissible)
Directly below the header on `Diagnostic Lab`:
- Label in MIT Cardinal mono: `GUIDED TRACE:`
- Two 1-click scenario triggers tailored to the active domain:
  - **Biology:** *"Right Answer, Broken Intuition: Active-Site Saturation"* | *"Competitive vs. Non-Competitive Mix-Up"*
  - **CS:** *"Right Output, Shared-Variable Stack Myth"* | *"Base-Case Termination Blind Spot"*

---

## 6. Primary Screen: Split-Pane Diagnostic Lab

- **Desktop (`>= 1024px`):** 2-column split — **Left 50% (`Reasoning Workspace`)** | **Right 50% (`Live Prerequisite Knowledge Graph`)**, separated by a `1px` `--tb-border` hairline.
- **Mobile & Tablet (`< 1024px`):** Sticky segmented bar (`Reasoning Workspace` | `Live Concept Map`) so both views stay full-width and legible.

### 6.1 Left Pane — 4-Stage Diagnostic Stepper
Compact horizontal stepper: `01 Stress Test` → `02 Root-Cause Trace` → `03 Visual Repair Lab` → `04 Transfer Check`

1. **Stage 01 — Stress Test (*Beyond the Right Answer*):**
   - Problem card with `4px` MIT Cardinal left rule, `Final Answer: Correct ✓` (Lab Emerald) + `Mental Model: Unverified` (Ochre) badges.
   - Counterfactual twist prompt + 2–3 line free-text reasoning input + quick-fill sample reasoning chips + `Analyze Reasoning →` CTA.
2. **Stage 02 — Root-Cause Trace (*Backward DAG Bisection*):**
   - **Structured Reasoning Classification Card:** Highlighted evidence quote from the student's text, matched misconception trap + confidence `%`, and monospace engine step (`Walking upstream → Testing prerequisite...`).
   - **Upstream Probe & Root Isolation Card** (`2px` Signal Vermilion border once isolated): Non-punitive explanation of *how many hops upstream* the mental model broke, interactive upstream probe choices, and `Open Visual Repair Lab →` CTA.
3. **Stage 03 — Hand-Crafted Visual Repair Micro-Labs:**
   - **Biology Micro-Lab (Enzyme Kinetics & Saturation):** Interactive `[Substrate]` slider (`2–100 mM`) + `Inhibitor` selector (`None` | `Competitive` | `Non-Comp`). Live SVG plots **Actual Michaelis-Menten Curve** (solid Emerald) vs. **Student's Faulty Rule Prediction** (dashed Signal Vermilion) with divergence indicator, live `Free Sites / 10` readout, and cognitive-conflict callout.
   - **CS Micro-Lab (Call-Stack Frame Stepper):** Interactive `← Back` / `Step →` walkthrough of `factorial(3)` displaying vertically stacked isolated memory frames (`local n = 3`, `local n = 2`, `local n = 1`) + live toggle **`Actual Frames` vs. `Buggy Shared n`** showing why overwriting `n` in place breaks unwinding (`1*1*1 = 1` vs `6`).
4. **Stage 04 — Transfer Check & Mastery Ripple:**
   - Novel transfer scenario verifying the fix generalized; passing turns the root node Emerald and visually ripples mastery back up to the target surface topic.

### 6.2 Right Pane — Live Prerequisite Knowledge Graph (React Flow)
- **Branching Prerequisite DAG (6–7 nodes per domain):** Target surface topic at top, branching intermediate prerequisites in middle tiers, foundational concepts at bottom, laid out cleanly on a dotted `--tb-dot` canvas.
- **Node Card Anatomy:** Status badge + Belief `%` (`tabular-nums`), concept title, 1-line subtitle, `4px` mastery bar, crisp focus ring when active/selected.
- **Animated Trace Edges:** Upstream diagnostic walk renders as an animated dashed Signal Vermilion path (`prefers-reduced-motion` safe); flips to solid Lab Emerald when repaired.
- **Bottom Inspector Drawer (2 tabs):**
  - `Node Ontology` — Formal concept definition, prerequisite links, and tracked misconception catalog (`M1`, `M2`, `M3`).
  - `Engine Trace Log` — Live monospace log of deterministic belief updates, Gemini Flash classification latency/confidence, and bisection steps + transparent mode badge (`Live · Gemini Flash` or `Offline · Fallback`).

---

## 7. Secondary Screen: Evaluation & Architecture Tab

Built directly for ConstructEd's **20% Depth of Evaluation and Planning** criterion:
- **Top 4 KPI Cards** (crisp `2px` semantic top-border accent): Root-Cause Accuracy (TraceBack vs. Vanilla LLM), Mean Probes to Diagnosis, *"Right-Answer / Broken-Reasoning"* Catch Rate, and Curated Corpus Size (`N = 60`).
- **Side-by-Side Recall Bars:** Comparing TraceBack vs. Vanilla LLM across Biology & CS.
- **3-Stage Architecture Card:** `01. Ontology DAG` → `02. Belief Engine (Pure TS)` ↔ `03. Gemini Classifier (Zod JSON)`.
- **Filterable Sample Benchmark Trace Table:** Shows real student quotes, ground-truth upstream root cause, TraceBack's isolation result, and where the vanilla LLM failed.

---

## 8. Impeccable UI/UX Craft Integration

All frontend surfaces in TraceBack are designed and audited using the installed **Impeccable** design skill (`.agent/skills/impeccable/SKILL.md`, v4.13.16):

- **Surface Mode — `Operate`:** Both the **Diagnostic Lab** and **Evaluation & Architecture** views are operational analytical tools. Ambition shows through **precision, scanability, typographic restraint, and immediate task clarity** (`reference/operate.md` & `reference/mode-operate.md`), never decorative bloat.
- **Pinned Brief Rule (*"The brief wins"*):** Impeccable elevates layout rhythm, hierarchy, empty/loading/error states, and micro-interactions **while strictly preserving** our pinned **MIT Cardinal (`#750014` / `#EB4C60`) & Architectural Limestone / Obsidian Lab** palette, **Signal Vermilion** root-cause separation, and the **Stylized Collegiate `T.` Mark**.
- **Mandatory UI Authoring & Review Workflow:**
  1. Read `.agent/skills/impeccable/reference/craft-floor.md` immediately before any UI code edit.
  2. Apply `new-work` + `operate` + `onboard` playbooks when building the Phase 4 split-pane Diagnostic Lab and 1-click judge onboarding strip.
  3. Apply `animate` + `delight` playbooks for Phase 5 visual micro-labs (respecting `prefers-reduced-motion`).
  4. Apply `critique`, `audit`, `harden`, and `polish` playbooks + run `npx impeccable detect src/` during Phase 7 QA to eliminate UI anti-patterns, contrast defects, overflow bugs, and weak UX copy.

---

## 9. Accessibility & Reliability Standards
- WCAG AA text contrast (`>= 4.5:1`) verified across both Light (*Architectural Limestone*) and Dark (*Obsidian Lab*) themes.
- Inline loading shimmer during Gemini classification (never full-screen blocking loaders).
- Full keyboard navigation across stepper, probe choices, micro-lab sliders/steppers, and theme toggle.
- Automatic `localStorage` persistence for domain, session state, belief scores, and theme preference.
