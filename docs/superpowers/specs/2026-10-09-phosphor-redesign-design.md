# Phosphor redesign — "Inside the model"

Date: 2026-10-09 · Branch: `redesign/phosphor` · Baseline: `0dfc397` on `main`

## 1. Intent

The current portfolio is well built but reads as a thoughtful *editorial* site. The goal is a
portfolio that is unmistakably **AI in its vibe** and **futuristic** — it should feel like the
inside of a machine-learning model — without looking like a generic AI-generated template.

- **Audience:** hiring managers and recruiters for AI-engineering roles. They must still be able to
  skim everything with an ordinary scroll.
- **Content:** unchanged. `src/content.js` and `src/site.config.js` stay the single source of truth.
  Only the look, motion and interaction layer change.
- **Honesty rule (carried over):** decoration must never pass for a claim. Only measured figures carry
  numbers; anything playful (token IDs, softmax over contact buttons, loss curve) is visibly
  decorative and carries no fabricated metrics.

### Success criteria
1. A first-time visitor reads "I am inside a neural network" within ~5 s (boot + hero).
2. Every existing section and fact is present and reachable by plain scrolling; no scroll-jacking.
3. Performance, accessibility and testing targets in §7–§8 are met.
4. `npm run lint`, `npm run build`, and `npm test` pass.

### Out of scope
Light theme · sound · new copy or projects · a real LLM/API call (all "AI" behaviour is local: the
existing BM25 search plus scripted console commands) · CMS · i18n.

## 2. Decisions taken

| Question | Decision |
| --- | --- |
| Concept | **Inside the model** — scrolling is one forward pass; every section is a layer |
| Visual language | **A · Phosphor** — near-black, one acid-lime signal, Geist + Geist Mono, hairline instrument panels |
| Rendering | **One persistent 3D world** — a single fixed R3F canvas; GSAP ScrollTrigger flies the camera through layers |
| Signature moments | **All four:** boot sequence · cursor-as-probe · streaming text · ⌘K console |
| Defaults | Dark only · lighter world on phones · full reduced-motion path · all content kept |

## 3. Visual system (Phosphor)

### Tokens (replace the aubergine/magma set in `src/index.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--color-void` | `#050705` | page background |
| `--color-panel` | `#0A0D09` | panel fill |
| `--color-line` | `#1A2018` | hairlines, panel borders |
| `--color-line-2` | `#263024` | stronger borders, HUD |
| `--color-rule` | `#6E776B` | decorative only (4.34:1 — **never** for text) |
| `--color-dim` | `#7D877A` | small labels and meta text (5.41:1) |
| `--color-mid` | `#A3AC9F` | body copy (8.62:1) |
| `--color-fg` | `#E6EBE3` | headings, primary text (16.7:1) |
| `--color-signal` | `#CCFF3D` | the one accent: actions, focus, live state (17.3:1) |

**Activation ramp** (replaces `--magma-*`; same rule — *colour means activation/relevance*, one hue,
only intensity changes): `--act-0 #1A2018` · `--act-1 #3A4A14` · `--act-2 #6E8F17` ·
`--act-3 #A6D21F` · `--act-4 #CCFF3D` · `--act-5 #F1FFC9`. `src/fx/activation.js` maps a 0–1 score
to a CSS colour / bar background (successor to `magma.js`, same API shape).

Background: a faint 24 px hairline grid in `rgba(204,255,61,.035)` (CSS, so it also serves as the
no-WebGL fallback).

### Type
- **Geist Variable** — display and body. Display: weight 600, tracking −0.045 em, line-height ~0.96.
- **Geist Mono Variable** — every label, annotation, readout, console. Labels: 11 px, uppercase,
  tracking 0.08 em; a leading `// ` in signal colour marks section kickers.
- Loaded via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`; Archivo removed.

### Surfaces and components
- **Panel** (`fx/Panel.jsx`, replaces `GlassCard`): 1 px `line` border, panel-to-void vertical
  gradient fill, **lime crop marks** on all four corners, a mono header strip
  (`HEAD 01 · COMPLAINT-AGENT … ON-PREM`), and a slow scanline sweep clipped to the panel.
  No blur/glassmorphism.
- **Buttons:** primary = lime fill, dark mono uppercase label, clipped diagonal corners; secondary =
  hairline border that turns lime on hover.
- **Token chips:** mono text with a small sub-label (token id or score); "hot" chips get a lime
  border and 6 % lime fill.
- **Bars:** 6 px tracks in `line`; fills use the activation ramp; the winning bar glows.
- **Motion character:** mechanical, not bouncy — expo/quart easings, short durations, decode and
  scan effects instead of springs.

The approved style tile lives at
`.superpowers/brainstorm/347-1791553992/content/style-tile.html` (local, git-ignored) and is the
visual reference for implementation.

## 4. Page structure — the forward pass

Section order is unchanged. Each section is assigned a layer; `sections` in `site.config.js` gains
`layer` metadata (e.g. `{ id: "work", label: "Work", nav: true, layer: "L2", name: "attention" }`)
read by the HUD, the scroll director and the boot screen.

| Layer | Section(s) | Treatment | World formation |
| --- | --- | --- | --- |
| BOOT | overlay | §5.1 | network powers on |
| **L0 · input** | Hero | headline; `ask_the_model` console (existing BM25) | **token grid** — passages placed by `retrieval/layout.js`, lit by query score |
| **L1 · embedding** | Stats + Marquee | stats as a tensor-readout panel (95 % headline, 70→95 delta); tools stream past as a token sequence | **embedding columns** — points form vertical vectors |
| **L2 · attention** | Work (4 projects) | each project is an attention head (`HEAD 01…04`), panel per project, eval panel "measured, not estimated" | **attention lattice** — 4 head regions; the head of the project in view brightens |
| **L3 · inference** | Pipeline | the retrieval walkthrough as a live inference trace: expansion → BM25/dense lanes → RRF → rerank → answer streaming out | **dense layered network** — pulses travel forward, synced to the active stage |
| **L4 · training log** | Experience | roles as epochs (Accenture → Primal Infosys → AM/NS India); a stylised falling loss curve with **no axis values** | **loss ribbon** |
| **L5 · weights** | Skills + Credentials | skills as a hoverable weight matrix (cluster × item heat); degrees and certificates as **checkpoints** | **weight matrix plane** |
| **SYS · system prompt** | Principles | rendered as `<system> … </system>` | world dims; no layer advance |
| **L6 · output** | Contact | softmax over next actions (email / LinkedIn / GitHub), predicted next token `hire`; probabilities are visibly playful | **softmax bars** rising |

The fixed **HUD** (`hud/Hud.jsx`, replaces `Nav` and `SectionIndex`) shows
`ABHIMANYU.MODEL / AI ENGINEER`, a 7-segment layer progress bar (L0–L6; done = `act-2`,
current = signal with glow), the readout `L2 · ATTENTION · 3/7`, a `LIVE` beacon, nav links to the
`nav: true` sections, and a `console ⌘K` button. On phones the links collapse into a menu; the
progress bar and readout remain.

## 5. Signature moments — behaviour

### 5.1 Boot sequence (`hud/Boot.jsx`)
- Full-screen overlay on first visit per session (`sessionStorage`, wrapped in try/catch), ≤ ~2 s.
- Typed lines with **real counts derived from content at runtime**:
  `init abhimanyu.model` → `loading {projects.length} systems · {experience.length} roles ·
  {skills.length} skill clusters · {passages.length} passages indexed` → name tokenised into chips
  with **deterministic hash token ids** (decorative) → `forward pass ready ● LIVE` → lime scan wipe
  reveals the world.
- Any key, click or the `skip →` button ends it immediately. Never shown under reduced motion.
- The page renders underneath from the start (content in DOM; no effect on LCP or SEO).

### 5.2 Cursor is a probe (`fx/Probe.jsx`, replaces `Cursor.jsx`)
- Fine pointers only: system cursor replaced by a crosshair reticle with a small `x=… y=…` readout.
- The pointer is projected into the world (`world/probe.js`); neurons within a radius gain
  activation and pulses ripple outward.
- Over interactive elements, corner brackets snap to the target's bounds; `data-cursor="…"` shows a
  label (`open`, `copy email`).
- Headings decode through glyph noise on first entering view and on hover (`fx/Decode.jsx`,
  ~500 ms).
- Touch: native cursor kept; a tap emits a pulse.
- Pointer updates write to refs / the world store — never React state.

### 5.3 Text streams like output (`fx/StreamText.jsx`)
- Section ledes and the key project paragraphs (problem / built / result) reveal token-by-token
  the first time they enter view, with a caret and a `generating · N tok/s` tag where N is the
  animation's actual rate.
- Each paragraph completes in ≤ ~900 ms. Metric phrases (e.g. `95%`) flash lime as they land.
- Full text is in the DOM from the start (visual reveal only); plays once per element.

### 5.4 ⌘K console (`hud/Console.jsx` + pure `hud/commands.js`)
- Opens with ⌘K / Ctrl+K, `/` (when not typing in a field), or the HUD button.
- Commands: `help`, `ls projects`, `open <project-id>` (scrolls to it), `cat experience`, `skills`,
  `contact`, `email` (copies to clipboard), `github`, `linkedin`, `resume` (only when
  `site.resumeUrl` is set), `clear`, `sudo hire abhimanyu` (short success sequence, then scroll to
  Contact). Tab completion; ↑/↓ history.
- **Unrecognised input falls through to the existing BM25 search** and prints cited passages with
  `goto` links. The hero's `ask_the_model` uses the same `search()`; both push scores to the world
  store so the L0 token grid lights the real passages that matched.
- Accessible dialog: `role="dialog"`, `aria-modal`, focus trapped while open, Esc closes, focus
  returns to the opener.

### 5.5 Scroll journey (`fx/ScrollDirector.jsx`)
- Lenis drives scrolling and is synced to GSAP's ticker; one ScrollTrigger per layer section writes
  `progress` (0–1 overall), `layer`, and `layerProgress` into the world store.
- Sections scroll normally; nothing is pinned. The camera eases along `world/cameraPath.js`,
  descending through stacked layers; the instanced points morph between formations as layer
  boundaries are crossed.
- Existing in-page anchor routing (clear of the fixed HUD) is preserved.

## 6. Architecture

### Dependencies
- **Add:** `gsap` (^3.15, ScrollTrigger), `@fontsource-variable/geist`,
  `@fontsource-variable/geist-mono`, dev `vitest`.
- **Keep:** `@react-three/fiber`, `three`, `motion` (component enter/exit — console, results,
  panels), `lenis`, Tailwind v4, `lucide-react`.
- **Remove:** `@fontsource-variable/archivo`.

### Modules
```
src/
  world/                  the one 3D world — lazy-loaded chunk
    World.jsx             fixed full-screen <Canvas>; camera rig; pauses when hidden/off-screen
    Network.jsx           one Points cloud of neurons (square sprites) + one LineSegments of edges; morphs formations
    formations.js         pure: (layer, count, data) → Float32Array of target positions
    cameraPath.js         pure: progress → { position, lookAt }; progress → layer
    probe.js              pointer ray → activation pulses
    shaders/              neuron + edge GLSL (activation ramp, glow)
  state/worldStore.js     tiny external store (subscribe/get/set; no React re-renders)
  hud/
    Hud.jsx · Boot.jsx · Console.jsx
    commands.js           pure parser/executor
  fx/
    ScrollDirector.jsx · Probe.jsx · Decode.jsx · StreamText.jsx · Panel.jsx
    activation.js         successor to magma.js
    kept: CountUp.jsx, Magnetic.jsx, Reveal.jsx (restyled)
    deleted: Ambient.jsx, Tilt.jsx, GlassCard.jsx, Cursor.jsx, magma.js,
             SmoothScroll.jsx (ScrollDirector takes over Lenis and its in-page anchor routing)
  components/             every section restyled
    Hero (+ hero/AskConsole, hero/Results) · Stats · Marquee · Work · ProjectCard · EvalPanel ·
    FlowGlyph · Lightbox · Pipeline · TrainingLog (was Experience) · WeightMatrix (was Skills) ·
    Checkpoints (was Credentials) · SystemPrompt (was Principles) · Output (was Contact) ·
    SectionHeading · Footer
    deleted: Nav, SectionIndex (→ HUD), hero/LatentSpace.jsx (→ world/),
             Constellation (only used by Skills, which WeightMatrix replaces)
  retrieval/              unchanged (corpus, BM25 search, layout)
```

Renamed components keep their **section ids and anchors** (`experience`, `skills`, `credentials`,
`approach`, `contact`, `project-*`, `role-*`) — the corpus's "Go to source" links and the HUD nav
depend on them.

`package.json` gains a `"test": "vitest run"` script.

### Data flow
- `content.js` / `site.config.js` → sections, corpus, boot counts, console commands.
- ScrollDirector, Probe, hero search and console search **write** to `worldStore`; `Network` and the
  camera rig **read** it inside `useFrame`. HUD subscribes to coarse fields only (`layer`), so React
  re-renders at most once per layer change.
- Search results (`search()` hits with scores) → `worldStore.scores` → L0 formation brightness.

## 7. Performance

- World chunk loaded lazily after first paint; text is readable and interactive before WebGL starts.
- No WebGL → the CSS hairline grid is the background; everything else works.
- Budgets: ~12 k neurons on desktop; ~3 k on the **low tier**, defined as
  `(pointer: coarse) or (max-width: 768px)` or `navigator.hardwareConcurrency ≤ 4`. Low tier also
  uses a simpler, purely vertical camera path. DPR clamped to 1.5;
  render loop paused when the tab is hidden or the canvas is off-screen.
- Targets: 60 fps on a mid-range laptop; LCP ≲ 2.5 s; main bundle (excluding the world chunk) not
  materially larger than today's.

## 8. Accessibility

- `prefers-reduced-motion`: no boot, text appears instantly, no decode, Lenis disabled, and no
  camera flight — the world shows the current layer's formation from a fixed camera with no
  ambient pulses, cross-fading to the next formation when the layer changes. Hero search still
  lights the token grid (a state change, not motion).
- Focus rings in signal lime (`:focus-visible`); the probe cursor never hides focus.
- Text contrast per §3 tokens (small text ≥ 5.4:1). `--color-rule` is never used for text.
- Console is a proper modal dialog (§5.4). Skip link retained. All streamed/decoded text exists in
  the DOM as real text from the start.
- Hero search keeps its polite live-region announcement.

## 9. Testing

- **Vitest unit tests** for pure logic:
  - `hud/commands.js` — each command, Tab completion, history, `sudo hire`, fallthrough to search.
  - `world/cameraPath.js` — progress → layer mapping at boundaries; monotonic descent.
  - `world/formations.js` — correct point counts per formation; deterministic output for a seed.
  - Boot counts equal `projects.length`, `experience.length`, `skills.length`, `passages.length`.
  - `fx/activation.js` — 0 → the first legible stop (`act-1`; `act-0` is the empty-track colour), 1 → `act-5`, clamping, and the hex copy for WebGL matching `index.css`.
- **Playwright visual pass:** screenshots at 1440 × 900 and 390 × 844 for every layer; zero console
  errors; one run with reduced motion emulated; console open/close via keyboard.
- `npm run lint` and `npm run build` clean.

## 10. Rollout

- Work happens on `redesign/phosphor`; `main` (checkpoint `0dfc397`) keeps the current site.
- Suggested build order (for the implementation plan):
  1. Foundations — deps, fonts, tokens, `activation.js`, `Panel`, `worldStore`, layer metadata,
     `ScrollDirector`, HUD.
  2. World — canvas, `Network`, formations, camera path, L0 search lighting, probe.
  3. Sections — restyle L0 → L6 in page order.
  4. Signature moments — Boot, StreamText, Decode, Console.
  5. Hardening — mobile, reduced motion, perf budget, tests, delete retired files, update README
     and `index.html` meta (`theme-color` → `#050705`).
- Merge to `main` (Netlify deploys from it) only after the user reviews the running branch.
