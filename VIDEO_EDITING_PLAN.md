# TraceBack — Demo Video Editing & Production Plan (`VIDEO_EDITING_PLAN.md`)

> **Project:** TraceBack (ConstructEd 2026 — Deadline: Dec 29, 2026 @ 12:45 PM GMT+7)  
> **Live App:** https://trace-back-blond.vercel.app  
> **Public Repo:** https://github.com/adr1anwashere/TraceBack  
> **Target Runtime:** `~2:28` (`1920×1080`, `60fps`, H.264 + AAC 192 kbps, web-optimized `faststart`)  
> **Creative Direction:** **Kurzgesagt Motion Grammar × MIT Editorial (`ui.md`)**  
> **Status Tracker:** Updated at every checkpoint below.

---

## 1. Creative Direction & Brand Invariants

Our demo video fuses **Kurzgesagt-style geometric SVG motion storytelling** with **TraceBack's MIT Cardinal academic identity** ([ui.md](./ui.md)) and **live founder A-roll**, engineered specifically for technical ConstructEd 2026 judges (Anshul Sharma @ BMS Knowledge Systems, Premsankar Alwarsamy @ Docusign):

### Visual Design System (Strict `ui.md` Continuity)
- **Light Mode Surface (Beats 0–4):** Warm Architectural Limestone (`#FAF9F6`) with subtle `48px` graph-paper grid (`0.15` opacity), crisp white elevated cards (`#FFFFFF`), warm gray ink (`#1C1917` / `#57534E`), **MIT Cardinal primary (`#750014`)**.
- **Dark Mode Surface (Beats 5–6):** Deep Charcoal (`#121110`) with subtle `48px` graph-paper grid (`0.15` opacity), dark slate cards (`#1C1917`), lifted **Cardinal Rose (`#EB4C60`)** primary.
- **Diagnostic Status Signposting:**
  - `Mastered` — Emerald (`#047857` Light / `#34D399` Dark)
  - `Probing` — Amber (`#B45309` Light / `#FBBF24` Dark)
  - `Root Cause` — Vermilion/Cardinal (`#B91C1C` Light / `#F87171` Dark)
- **Typography:**
  - Display headings & kinetic callouts: **`Fraunces`** (soft academic serif)
  - UI & narrative labels: **`Inter`**
  - Metrics, node IDs, code & `git bisect` badges: **`JetBrains Mono`**
- **Brand Mark:** Stylized collegiate slab-serif **`T.`** on MIT Cardinal tile.

### Kurzgesagt Motion Grammar (Powered by HyperFrames + SVG + GSAP)
1. **Snappy Spring Physics (`back.out(1.4)` / `cubic-bezier(0.16, 1, 0.3, 1)`):** Nodes, badges, and metaphors *pop* into place cleanly — zero sluggish linear fades.
2. **Clean Flat-Vector Visual Metaphors (Animated SVG):**
   - *"100% on homework while holding broken mental models underneath"* → Crisp `A+ 100%` sheet lifts to reveal a cracked 4-link prerequisite chain underneath.
   - *"git bisect for how you learn"* → Glowing MIT Cardinal bisect beam sweeps backward across 6 branching DAG nodes and locks onto `Active-Site Saturation`.
   - *"All 10 enzyme active sites fill up & hit a hard ceiling"* → 10 geometric enzyme pockets fill with glowing substrate orbs as the Michaelis-Menten curve draws itself and diverges from the dashed red linear prediction.
   - *"1 × 1 × 1 = 1 instead of 6"* → Dark Mode stacked Call-Stack activation frames (`n=3, n=2, n=1`) contrasted side-by-side against a collapsing buggy shared `n` register.
   - *"87.5% vs 18.8%"* → Spring-animated comparative metric bars + `40% fewer probes` + transparent `8 offline edge cases` callout.
3. **Authentic App UI Proof (Option B):** Every animated stage mirrors the real deployed TraceBack UI (`Live · gemini-3.5-flash-lite` badge, exact 6-node DAG layout, real Enzyme Kinetics & Call-Stack controls, real `evalResults.json` metrics) so judges immediately recognize the working product.
4. **Founder A-Roll Framing:**
   - **Full-Screen Founder** (with subtle kinetic overlays) during the opening Hook (`0:03–0:22`) and closing Finger-Snap Finale (`2:22–2:25`).
   - **Rounded Corner Founder PiP Card** (smooth spring resize, subtle warm-lighting color balance, limestone/cardinal hairline border, shadow) during product walkthrough beats so your expressive hand gestures (e.g., *"hard ceiling"* gesture in Chunk 2!) stay visible without blocking the app stage.

---

## 2. Audited Winning A-Roll Lineup (From 9 Clips Across Takes 1–3)

All 9 clips in `demo video/` were verified (`1920×1080 @ 60fps H.264`, `48kHz stereo AAC`, zero corruption, zero clipping). We selected the highest-scoring chunk from each group:

| Slot | Winning Source Clip | Raw Dur | Clean Trim Window | Trimmed Dur | Rain Floor | Why It Won |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Chunk 1** | `demo video/Take 2/2026-12-19 14-57-11.mov` | `54.4s` | `~1.7s → 52.1s` | `~50.4s` | `-44.1 dB` | Zero wording slips, confident cadence, crisp *"walks backward to probe the highest information-gain prerequisite"*. |
| **Chunk 2** | `demo video/Take 3/2026-12-19 15-02-31.mov` | `41.8s` | `~1.6s → 40.1s` | `~38.5s` | `-45.7 dB` | Flawless technical terms (*"Active-Site Saturation"*, *"not just memorized"*), expressive *"hard ceiling"* hand gesture, quietest rain floor. |
| **Chunk 3** | `demo video/Take 3/2026-12-19 15-03-18.mov` | `55.8s` | `~1.0s → 53.4s` | `~52.4s` | `-45.7 dB` | Crisp *"semantic LLM classification beats keyword heuristics"*, quietest rain floor, razor-sharp **finger snap at `~0:51.5`** right before *"TraceBack"*. |
| **Total A-Roll** | — | `152.0s` | — | **`~141.3s` (`2:21`)** | — | Leaves `~7s` for Intro (`3.0s`) + Snap Outro (`4.0s`) → **`~2:28` final runtime**. |

---

## 3. Audio, Rain-Removal & Sound Design Architecture

### A. Voiceover Rain Reduction & Broadcast Mastering (`ffmpeg`)
Raw voice tracks sit around `-35 dB` mean with steady rain hiss (`~-44 to -45.7 dB` floor). Every winning clip runs through a calibrated, natural-sounding speech chain:
1. **`highpass=f=85`** — removes low-frequency room & heavy-rain rumble without thinning voice warmth.
2. **`afftdn=nf=-42:nr=12:nt=w:om=o`** — broadband FFT rain-hiss reduction tuned conservatively so voice consonants stay crisp (zero robotic/underwater artifacts).
3. **Gentle speech presence EQ + soft compression (`acompressor`)** — evens out dynamics across all 3 chunks.
4. **Two-pass EBU R128 `loudnorm` (`I=-16:TP=-1.5:LRA=9`)** — lifts voice cleanly from `-35 dB` to broadcast YouTube/Loom level with uniform loudness across all 3 takes.

### B. Custom Background Score (~100 BPM *"Curious Forward-Moving Calm"*)
- **Style:** Kurzgesagt / 3Blue1Brown-inspired **soft marimba + felt-piano arpeggios + warm sustained pad + gentle understated pulse** (`~100 BPM`, key of D major / B minor shifting subtly during Dark Mode CS, resolving warmly on the final snap!).
- **Licensing:** 100% locally synthesized (`Python` + `numpy`/`scipy` + `ffmpeg`) — zero copyright flags on YouTube.
- **Dynamic Ducking:** Automatically sits at **`-25 dB` under voiceover** (masks any microscopic residual rain floor while keeping speech crystal clear), gently swelling to **`-14 dB`** on the 3s Intro and 4s Outro.

### C. Tactile Academic Micro-SFX (100% Synthesized, `-18 to -22 dB` under voice)
| SFX ID | Sound Character | Trigger Moments |
| :--- | :--- | :--- |
| `sfx_tick` | Crisp soft mechanical wood/paper click | Chapter pill pops, `git bisect` badge, stat counters |
| `sfx_pop` | Short elastic marimba bubble pop | SVG nodes & enzyme pockets snapping in |
| `sfx_bisect` | Soft descending 2-tone scan sweep | Knowledge Graph walking upstream |
| `sfx_root_lock` | Subtle low warm tension pulse | Red `Root Cause: Active-Site Saturation` lock-in |
| `sfx_mastery` | Warm muted emerald major-7th chime | Transfer check pass & green Mastery Ripple |
| `sfx_snap_outro` | Clean low sub-thump + bright resolve chord | Exact frame of founder's `0:51.5` finger snap into `T.` End Card |

---

## 4. Master Storyboard & Scene Choreography (`~2:28`)

| Beat | Window | A-Roll Layout | HyperFrames Visual Stage (`1920×1080`) | Audio / SFX Cue |
| :---: | :---: | :--- | :--- | :--- |
| **00** | `0:00–0:03` | *(Intro card)* | Warm limestone `48px` grid → MIT Cardinal **`T.`** tile springs in → *"Build beyond the right answer."* | Music swell (`-14 dB`) + `sfx_pop` |
| **01** | `0:03–0:22` | **Full-Screen Founder** *(with overlays)* | Left/right kinetic floating cards: `A+ 100%` sheet lifts to show cracked prerequisite chain → `git bisect` pill snaps in on *"git bisect for how you learn."* | Music ducks (`-25 dB`) · `sfx_pop`, `sfx_tick` |
| **02** | `0:22–0:53` | **Rounded PiP** *(bottom-left)* | **Biology Diagnostic Lab** (`Light Mode`): `01 · Stress Test` pill, `Final Answer: Correct` vs `Mental Model: Unverified`, **`Live · gemini-3.5-flash-lite`** badge, `Linear Rate Myth` highlight, 6-node **Prerequisite DAG** sweeping backward upstream. | `sfx_tick` · `sfx_bisect` |
| **03** | `0:53–1:18` | **Rounded PiP** *(bottom-left)* | `02–03 · Visual Repair Lab`: Red **`Root Cause: Active-Site Saturation`** locks in → **Enzyme Kinetics Micro-Lab** animates `[S]` `20 → 90 mM`, 10 SVG enzyme pockets fill with substrate orbs, Michaelis-Menten curve splits from dashed linear myth right on your *"hard ceiling"* gesture! | `sfx_root_lock` · `sfx_pop` |
| **04** | `1:18–1:32` | **Rounded PiP** *(bottom-left)* | **Transfer Check → Mastery Ripple:** Transfer card checks green → Emerald wave ripples bottom-up across the 6-node Knowledge Graph (`Active-Site Saturation` → `Michaelis-Menten` → `Competitive Inhibition`). | `sfx_mastery` |
| **05** | `1:32–1:56` | **Rounded PiP** *(bottom-left, Dark border)* | Smooth **Light → Dark Mode** diagonal wipe → `Domain-Agnostic · CS Recursion` → Dark syntax-highlighted `factorial(n)` code block + **Call-Stack Stepper** contrasting isolated frames (`3→2→1=6`) vs buggy shared `n` (`1×1×1=1`). | `sfx_tick` · `sfx_pop` |
| **06** | `1:56–2:22` | **Rounded PiP** *(bottom-left)* | `04 · 60-Trace Reproducible Eval` → Animated bar chart & counters springing up (**`87.5%`** TraceBack vs **`18.8%`** Baseline, **`40% fewer probes`**, **`8 offline edge cases`** card). | `sfx_tick` · `sfx_pop` |
| **07** | `2:22–2:28` | **Full-Screen Founder → Snap Cut** | Full-screen founder delivers *"Build beyond the right answer…"* → **EXACT FINGER SNAP** hard-cuts to MIT Cardinal **`T. TraceBack`** End Card (`trace-back-blond.vercel.app`, `github.com/adr1anwashere/TraceBack`, ConstructEd 2026). | `sfx_snap_outro` · Music resolves & fades cleanly |

---

## 5. Phased Production Roadmap & Checkpoints

Every phase ends with a clear verifiable deliverable and checkpoint update in this file.

### Video Phase 0 — Setup, Repo Hygiene & Tooling Check ✅
- [x] Add `demo video/`, `demo-video-studio/`, `demo-recording-script.html`, and exported demo `.mp4`/`.srt` files to `.gitignore` (and `eslint.config.mjs`) so large video assets never bloat GitHub or ESLint.
- [x] Verify local toolchain: `ffmpeg` (`libx264`, `aac`, `afftdn`, `loudnorm`), `ffprobe`, **`hyperframes v0.10.49`** (`init`, `render`, `check`, `snapshot`, `audio`, `beats`, `capture`), Google Chrome, and Python `numpy` + `PIL`.
- [x] Scaffold `demo-video-studio/` working directory (`assets/`, `audio/`, `scenes/`, `out/`).
- **Checkpoint 0:** ✅ **PASSED** — All tools verified & `.gitignore` / ESLint clean.

### Video Phase 1 — A-Roll Mastering, Rain Denoising & Timestamp Map ✅
- [x] Trim exact clean head/tail boundaries on `T2_C1` (`51.00s`), `T3_C2` (`39.20s`), `T3_C3` (`52.30s`) and pinpoint the exact millisecond of the `T3_C3` finger snap (**`143.8595s`** in master clock, `-4.5 dB` peak).
- [x] Run calibrated Ephraim-Malah STFT Wiener rain denoiser (trained per-clip on each clip's exact pure-rain intro spectrum, lifting speech-to-rain SNR from **`17.2 dB → 58.3 dB`** with natural vocal warmth!) + highpass `85 Hz` + vocal presence EQ + gentle compression + `-16 LUFS` broadcast loudness normalization + subtle color balance (`color_ab_check.jpg`) on all 3 winning `1080p60` masters (`c1_master.mp4`, `c2_master.mp4`, `c3_master.mp4`, `voice_timeline.wav` = **`149.00s`** exact).
- [x] Generate Before/After rain check ([rain_ab_check.mp3](./demo-video-studio/audio/rain_ab_check.mp3)), Before/After color check ([color_ab_check.jpg](./demo-video-studio/assets/color_ab_check.jpg)), and exact beat/syllable/SFX timestamp map ([timestamps.json](./demo-video-studio/timestamps.json)).
- **Checkpoint 1:** ✅ **PASSED** — Studio-clean denoised A-roll masters & exact `149.00s` timeline locked.

### Video Phase 2 — Custom ~100 BPM Ambient Score & Tactile Micro-SFX ✅
- [x] Synthesize custom 100% royalty-free **100 BPM Kurzgesagt/3Blue1Brown-style marimba + felt-piano + warm stereo pad score** ([bgm_master.wav](./demo-video-studio/audio/bgm_master.wav)) in D Major (`Light Mode`), shifting subtly into thoughtful B minor during Dark Mode CS (`96s–115s`), lifting on the 60-trace Eval (`115s–141s`), dropping dramatically right before the `143.86s` finger snap, and blooming into a shimmering Dmaj9 resolve chord on the End Card.
- [x] Synthesize all 6 tactile micro-SFX stems (`demo-video-studio/audio/sfx/`: `sfx_tick`, `sfx_pop`, `sfx_bisect`, `sfx_root_lock`, `sfx_mastery`, `sfx_snap_outro`) and trigger all 19 timestamped cues from `timestamps.json`.
- [x] Mix voice-first ducked master timeline ([master_audio.wav](./demo-video-studio/audio/master_audio.wav): `149.00s`, `-16.3 LUFS` broadcast speech level, `-1.89 dBTP` true peak, zero clipping) + export highlight preview ([phase2_mix_preview.mp3](./demo-video-studio/audio/phase2_mix_preview.mp3)) verified by ear.
- **Checkpoint 2:** ✅ **PASSED** — Broadcast-ready master audio mix verified (zero rain, zero clipping, exact snap-synced music bloom).

### Video Phase 3 — HyperFrames Visual Studio (`ui.md` × Kurzgesagt SVG Scenes) ✅
- [x] Build the full `1920×1080` HyperFrames composition ([demo-video-studio/hf-project/index.html](./demo-video-studio/hf-project/index.html)) using exact `ui.md` Light & Dark tokens, `Fraunces`/`Inter`/`JetBrains Mono` fonts, `48px` graph-paper grid, collegiate `T.` crest, Kurzgesagt spring SVG metaphors (`A+ 100%` cracked foundation, 6-node Bayesian DAG bisect, 10-pocket Enzyme Kinetics Micro-Lab, Emerald Mastery Ripple, Dark Mode CS Call-Stack `3×2×1=6` vs `1×1×1=1`, animated `87.5% vs 18.8%` Eval Dashboard, and exact `143.86s` finger-snap MIT Cardinal End Card), plus GPU-smooth Full-Screen ↔ Bottom-Left Rounded PiP Founder framing.
- [x] Pass `npx hyperframes lint` with **`0 errors`** (fixed nested video timing, CSS/GSAP transform conflicts, and sub-pixel GPU transforms) and verify all 8 beats via full-res snapshots ([contact-sheet-1.jpg](./demo-video-studio/out/snapshots/contact-sheet-1.jpg) & polished [contact-sheet.jpg](./demo-video-studio/out/snapshots_v2/contact-sheet.jpg)).
- **Checkpoint 3:** ✅ **PASSED** — `0` HyperFrames lint errors; every beat snapshot visually verified (zero clipping, exact gesture sync, razor-sharp typography & PiP safe-zones).

### Video Phase 4 — Fast Preview Composite & User Review ✅
- [x] Render full `2:29` playable HyperFrames preview ([preview_1080p30.mp4](./demo-video-studio/out/preview_1080p30.mp4): `1920×1080 @ 30fps`, `26.5 MB`, `149.00s` exact, `48 kHz` stereo AAC with denoised voice + 100 BPM ambient score + 19 micro-SFX).
- [x] Verify frame-accurate transitions via rendered MP4 QA sheet ([transitions_check.jpg](./demo-video-studio/out/qa_preview/transitions_check.jpg)): silky Full-Screen → PiP glide (`24.15s`), horizontal Light → Obsidian Dark Mode wipe (`95.95s`), and exact frame-accurate **Finger-Snap Hard Cut (`143.86s`)** into the MIT Cardinal `T.` End Card.
- **Checkpoint 4:** ✅ **PASSED** — Full playable preview ready for user review before final Phase 5 broadcast master & `.srt` captions.

### Video Phase 5 — Final `1080p60` Master Export & Captions ✅
- [x] Render final broadcast master: **[TraceBack_ConstructEd2026_Demo.mp4](./demo%20video/TraceBack_ConstructEd2026_Demo.mp4)** (`1920×1080`, `60fps` / `8,940` frames, `H.264 High`, `56.0 MB`, `AAC-LC 48 kHz Stereo`, `movflags +faststart`, `149.00s` exact).
- [x] Generate synced English captions file: **[TraceBack_ConstructEd2026_Demo.srt](./demo%20video/TraceBack_ConstructEd2026_Demo.srt)** (`36` synced cues ready for YouTube Studio upload, matching burned-in editorial captions).
- [x] Run final `ffprobe` + EBU R128 loudness (`-16.6 LUFS`, `LRA 3.3 LU`) + transition QA + `git status` hygiene gate (zero large media tracked in Git).
- **Checkpoint 5:** ✅ **PASSED — COMPLETE!** Final `1080p60` demo master & `.srt` captions ready for YouTube/Loom upload and Devpost submission!
