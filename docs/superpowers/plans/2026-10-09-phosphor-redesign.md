# Phosphor Redesign ("Inside the model") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the portfolio into one continuous forward pass through a neural network — a single fixed 3D world the camera descends through as you scroll, Phosphor styling (near-black, acid lime, Geist / Geist Mono), and four signature moments (boot sequence, cursor-as-probe, streaming text, ⌘K console) — without changing any content.

**Architecture:** A tiny external store (`src/state/worldStore.js`) is the only bridge between the DOM page and the WebGL world: coarse state (layer, boot, console, scores, active project) goes through `set`/`subscribe`; per-frame state (scroll station, pointer, pulses) is written straight into a mutable `frame` object that the world reads inside `useFrame`. GSAP ScrollTrigger (driving Lenis) maps scroll to a continuous `station`; pure modules (`cameraPath.js`, `formations.js`, `commands.js`, `hudModel.js`, `text.js`, `tokens.js`, `boot.js`, `training.js`) hold all the logic and carry the unit tests; components render.

**Tech Stack:** React 19, Vite 8, Tailwind CSS v4, three r186 + @react-three/fiber 9, motion 13, Lenis 1.3, GSAP 3.15 (ScrollTrigger), Geist / Geist Mono (Fontsource), Vitest 5.

**Spec:** `docs/superpowers/specs/2026-10-09-phosphor-redesign-design.md`

## Global Constraints

- Work on branch `redesign/phosphor`. Run every command from the repo root `E:\Portfolio` in Git Bash.
- Dependencies to add, exactly: `gsap@^3.15.0`, `@fontsource-variable/geist@^5.3.0`, `@fontsource-variable/geist-mono@^5.3.0`, dev `vitest@^5.0.3`. Remove `@fontsource-variable/archivo`. No other new dependencies.
- Colour tokens, exactly: void `#050705`, panel `#0a0d09`, line `#1a2018`, line-2 `#263024`, rule `#6e776b` (**never** for text), dim `#7d877a`, mid `#a3ac9f`, fg `#e6ebe3`, signal `#ccff3d`. Activation ramp: act-0 `#1a2018`, act-1 `#3a4a14`, act-2 `#6e8f17`, act-3 `#a6d21f`, act-4 `#ccff3d`, act-5 `#f1ffc9`.
- Fonts: "Geist Variable" for display/body; "Geist Mono Variable" for every label, readout and console.
- Honesty rule: decoration never passes for a claim. Token ids are hashes, the loss curve has no axis values, softmax probabilities are labelled playful, boot counts are derived from `content.js` at runtime.
- Copy in `src/content.js` and `src/site.config.js` text fields does not change. UI labels (kickers, panel headers, button labels) may.
- Section ids and anchors never change: `top`, `stats`, `work`, `pipeline`, `experience`, `skills`, `credentials`, `approach`, `contact`, plus `project-*` and `role-*`.
- Per-frame values (scroll, pointer, animation progress) are never React state. Write to `frame`, refs, uniforms or the DOM directly.
- `npm run lint` must stay clean after every task. It runs `eslint-plugin-react-hooks` v7: no synchronous `setState` in an effect body, no `ref.current` reads during render, no impure calls (`Math.random`, `performance.now`) during render. Component files (`.jsx`) export components only; helpers live in `.js` modules.
- `prefers-reduced-motion: reduce`: no boot, no streaming, no decode, no Lenis, no camera flight, no ambient pulses.
- Low tier = `(pointer: coarse)` or `(max-width: 768px)` or `navigator.hardwareConcurrency <= 4`: 3,000 neurons and a straight-down camera; otherwise 12,000.
- Bundle budget: the main JS chunk stays ≤ 165 kB gzip (baseline before this plan: 135.5 kB gzip main, 241.9 kB gzip 3D chunk). The 3D world is a separate lazy chunk.
- Every commit message ends with a blank line and `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Content growth overflowing the relevance uniform.** The world lights passages through a 64-slot uniform array, and slot 63 is reserved for dust. Adding projects or bullets could push the passage count past 62 and silently stop lighting the newest passages. *Pinned by:* Task 7, `formations.test.js` → "leaves room for every passage in the relevance uniform".
2. **Activation ramp drifting between CSS and WebGL.** WebGL can't read CSS variables, so `ACT_STOPS` duplicates the hex values in `index.css`. Editing one copy and not the other would make the 3D world and the score bars disagree. *Pinned by:* Task 1, `activation.test.js` → "matches the stops in index.css".
3. **Console input that is sloppy but obviously meant.** Inputs like `OPEN complaint`, `  ls   Projects `, `Sudo Hire ABHIMANYU`, or `open` with no argument should still work, or give a helpful usage line. They must not fall through to search or throw. *Pinned by:* Task 19, `commands.test.js` → "tolerates case and spacing" and "explains a missing argument".
4. **A renamed section losing its id.** Five components are renamed. If any of them drops its `id`, the HUD, the ScrollTrigger layer map and the search's "go to source" links break silently. *Pinned by:* Task 2, `site.config.test.js` → "every section id is rendered by some component".
5. **Private browsing / blocked storage.** In Safari private mode, or with storage disabled, `sessionStorage` throws, which would crash the boot. The boot must quietly not run, and the page must work. *Pinned by:* Task 18, `boot.test.js` → "does not boot when storage throws".

## File Map

| Path | Status | Responsibility |
| --- | --- | --- |
| `vite.config.js` | modify | adds Vitest config |
| `package.json` | modify | deps, `test` script |
| `index.html` | modify | `theme-color` |
| `src/main.jsx` | modify | fonts; decides boot before first render |
| `src/index.css` | modify | Phosphor tokens, primitives, effect CSS |
| `src/App.jsx` | modify | composition |
| `src/site.config.js` | modify | `sections` gain `layer`/`name`; `layers`, `kickerFor`, `nextActions` |
| `src/state/worldStore.js` | create | store + `frame` + `useWorld` |
| `src/fx/activation.js` | create | score → ramp colour; `ACT_STOPS` (replaces `magma.js`) |
| `src/fx/tokens.js` | create | `tokenId`, `tokenizeName` |
| `src/fx/text.js` | create | `scrambleFrame`, `streamTokens`, `isMetric`, `streamDuration` |
| `src/fx/Panel.jsx` | create | crop-mark surface (replaces `GlassCard`) |
| `src/fx/Decode.jsx` | create | glyph-decode text |
| `src/fx/StreamText.jsx` | create | token-streamed paragraph |
| `src/fx/scroll.js` | create | Lenis holder, `scrollToHash` |
| `src/fx/ScrollDirector.jsx` | create | Lenis ⇄ GSAP, layer triggers, scroll lock (replaces `SmoothScroll`) |
| `src/fx/Probe.jsx` | create | cursor-as-probe (replaces `Cursor`) |
| `src/hud/hudModel.js` | create | readout / segments / active nav |
| `src/hud/Hud.jsx` | create | fixed instrument bar (replaces `Nav`, `SectionIndex`) |
| `src/hud/boot.js` | create | boot script + `shouldBoot` |
| `src/hud/Boot.jsx` | create | boot overlay |
| `src/hud/commands.js` | create | console commands, completion, history |
| `src/hud/Console.jsx` | create | ⌘K dialog |
| `src/world/cameraPath.js` | create | station → camera, easing |
| `src/world/tier.js` | create | low-tier detection, `hasWebGL` |
| `src/world/formations.js` | create | point formations + inference edges |
| `src/world/probe.js` | create | pulse ring buffer |
| `src/world/shaders.js` | create | GLSL |
| `src/world/Network.jsx` | create | morphing points + edges |
| `src/world/Gates.jsx` | create | grid floors between layers |
| `src/world/World.jsx` | create | canvas + camera rig |
| `src/world/LazyWorld.jsx` | create | loads the world after first paint |
| `src/components/training.js` | create | `epochs`, `lossPath` |
| `src/components/*` | modify/rename | every section restyled; Experience→TrainingLog, Skills→WeightMatrix, Credentials→Checkpoints, Principles→SystemPrompt, Contact→Output |
| deleted | — | `Nav`, `SectionIndex`, `Constellation`, `hero/LatentSpace`, `fx/Ambient`, `fx/Tilt`, `fx/GlassCard`, `fx/Cursor`, `fx/SmoothScroll`, `fx/useActiveSection`, `fx/magma.js` |

---

### Task 1: Tooling, Phosphor tokens, activation ramp

**Files:**
- Modify: `package.json`, `vite.config.js`, `src/main.jsx`, `src/index.css`
- Create: `src/fx/activation.js`
- Test: `src/fx/activation.test.js`

**Interfaces:**
- Produces: `actCss(t: number): string` (CSS colour), `actBar(t: number): { backgroundImage: string, backgroundSize: string }`, `ACT_STOPS: string[6]` (hex), CSS custom properties `--act-0…5`, `--act-ramp`, Tailwind colours `void panel line line-2 rule dim mid fg signal`, `font-mono`. Transitional aliases `ink mist haze link slate deep abyss` and `--magma-*` stay until Task 20.

- [ ] **Step 1: Install dependencies and add the test script**

```bash
npm install gsap@^3.15.0 @fontsource-variable/geist@^5.3.0 @fontsource-variable/geist-mono@^5.3.0
npm install -D vitest@^5.0.3
npm uninstall @fontsource-variable/archivo
npm pkg set scripts.test="vitest run"
```

- [ ] **Step 2: Configure Vitest** — replace `vite.config.js` entirely:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Unit tests cover the pure modules only (retrieval, world maths, console
  // commands); nothing renders, so a DOM is not needed.
  test: { environment: 'node', include: ['src/**/*.test.js'] },
})
```

- [ ] **Step 3: Swap the fonts** — in `src/main.jsx` replace the line `import "@fontsource-variable/archivo/wdth.css";` with:

```js
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
```

- [ ] **Step 4: Write the failing test** — create `src/fx/activation.test.js`:

```js
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACT_STOPS, actBar, actCss } from "./activation";

describe("actCss", () => {
  it("starts on the first legible stop, not the track colour", () => {
    expect(actCss(0)).toBe("color-mix(in oklab, var(--act-1) 100.0%, var(--act-2))");
  });
  it("ends white-hot", () => {
    expect(actCss(1)).toBe("color-mix(in oklab, var(--act-4) 0.0%, var(--act-5))");
  });
  it("lands on a stop at the midpoint", () => {
    expect(actCss(0.5)).toBe("color-mix(in oklab, var(--act-3) 100.0%, var(--act-4))");
  });
  it("clamps out-of-range scores", () => {
    expect(actCss(-3)).toBe(actCss(0));
    expect(actCss(7)).toBe(actCss(1));
  });
});

describe("actBar", () => {
  it("sizes the ramp to the track so a short bar ends cold", () => {
    expect(actBar(0.5)).toEqual({ backgroundImage: "var(--act-ramp)", backgroundSize: "200.0% 100%" });
  });
  it("never divides by zero", () => {
    expect(actBar(0).backgroundSize).toBe("10000.0% 100%");
  });
});

describe("ACT_STOPS", () => {
  it("matches the stops in index.css", () => {
    const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");
    const fromCss = [...css.matchAll(/--act-(\d):\s*(#[0-9a-f]{6});/g)]
      .sort((a, b) => Number(a[1]) - Number(b[1]))
      .map((m) => m[2]);
    expect(fromCss).toEqual(ACT_STOPS);
  });
});
```

- [ ] **Step 5: Run it to verify it fails**

Run: `npm test -- src/fx/activation.test.js`
Expected: FAIL — `Failed to resolve import "./activation"`.

- [ ] **Step 6: Implement** — create `src/fx/activation.js`:

```js
/**
 * A point on the activation ramp as a CSS colour, for a score between 0 and 1.
 *
 * Mixes the two neighbouring `--act-*` stops from index.css rather than
 * holding colours of its own, so the ramp is written down once for CSS. The
 * bottom stop is skipped: it is the colour of an empty track, and a low score
 * should still be legible against it.
 */
export function actCss(t) {
  const x = 1 + Math.min(Math.max(t, 0), 1) * 4;
  const i = Math.min(Math.floor(x), 4);
  const f = x - i;
  return `color-mix(in oklab, var(--act-${i}) ${((1 - f) * 100).toFixed(1)}%, var(--act-${i + 1}))`;
}

/**
 * Background for a bar filled to `t` of its track: the full ramp, sized to the
 * track, so a short bar ends cold and a full one ends hot.
 */
export function actBar(t) {
  return {
    backgroundImage: "var(--act-ramp)",
    backgroundSize: `${(100 / Math.max(t, 0.01)).toFixed(1)}% 100%`,
  };
}

/**
 * The same six stops as hex, for WebGL, which cannot read CSS variables.
 * activation.test.js fails if these drift from index.css.
 */
export const ACT_STOPS = ["#1a2018", "#3a4a14", "#6e8f17", "#a6d21f", "#ccff3d", "#f1ffc9"];
```

- [ ] **Step 7: Replace the theme** — in `src/index.css`, replace the whole `@theme { … }` block (line 3 to its closing brace) with:

```css
@theme {
  /* Phosphor: a near-black ground, bone-green text, and one acid-lime signal.
     Every colour on the page resolves through these tokens. `rule` is for
     lines and decoration only — at 4.34:1 it is too dim for text; small text
     uses `dim` (5.4:1) or brighter. */
  --color-void: #050705;
  --color-panel: #0a0d09;
  --color-line: #1a2018;
  --color-line-2: #263024;
  --color-rule: #6e776b;
  --color-dim: #7d877a;
  --color-mid: #a3ac9f;
  --color-fg: #e6ebe3;
  --color-signal: #ccff3d;

  /* Transitional: the pre-redesign names, pointed at Phosphor values so the
     sections not migrated yet stay legible. Removed in the final task. */
  --color-abyss: #050705;
  --color-ink: #050705;
  --color-deep: #0a0d09;
  --color-slate: #263024;
  --color-mist: #e6ebe3;
  --color-haze: #a3ac9f;
  --color-link: #e6ebe3;

  --font-sans: "Geist Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    sans-serif;
  --font-mono: "Geist Mono Variable", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  --text-display: clamp(2.6rem, 5vw, 4.75rem);
  --text-display--line-height: 0.96;
  --text-display--letter-spacing: -0.045em;

  --text-section: clamp(2.1rem, 3.9vw, 3.4rem);
  --text-section--line-height: 1;
  --text-section--letter-spacing: -0.04em;

  --text-figure: clamp(3rem, 5.5vw, 5rem);
  --text-figure--line-height: 0.95;
  --text-figure--letter-spacing: -0.05em;

  --text-title: clamp(1.6rem, 3vw, 2.4rem);
  --text-title--line-height: 1.08;
  --text-title--letter-spacing: -0.03em;

  --text-lede: clamp(1.0625rem, 1.4vw, 1.25rem);
  --text-lede--line-height: 1.55;

  --radius-panel: 2px;
  --radius-glass: 2px;
}
```

- [ ] **Step 8: Replace the ramp** — replace the whole `:root { … }` block that defines `--magma-*` (and the comment above it) with:

```css
/* Activation, and only activation, is drawn in colour: one hue from a cold
   miss to a white-hot hit. The 3D world, the search results and every score
   bar on the page read from these six stops, so "brighter" means the same
   thing everywhere. src/fx/activation.js repeats them as hex for WebGL, and a
   test keeps the two copies in step. */
:root {
  --act-0: #1a2018;
  --act-1: #3a4a14;
  --act-2: #6e8f17;
  --act-3: #a6d21f;
  --act-4: #ccff3d;
  --act-5: #f1ffc9;
  --act-ramp: linear-gradient(
    to right,
    var(--act-1),
    var(--act-2),
    var(--act-3),
    var(--act-4),
    var(--act-5)
  );

  /* Transitional, for magma.js until every section is migrated. */
  --magma-0: #1a2018;
  --magma-1: #3a4a14;
  --magma-2: #6e8f17;
  --magma-3: #a6d21f;
  --magma-4: #ccff3d;
  --magma-5: #f1ffc9;
  --magma-ramp: var(--act-ramp);
}
```

- [ ] **Step 9: Re-ground the base layer** — inside `@layer base`, replace the `body { … }`, `::selection { … }` and the four `::-webkit-scrollbar…` rules with:

```css
  body {
    background-color: var(--color-void);
    /* The hairline grid. With no WebGL it is the whole background. */
    background-image:
      linear-gradient(rgb(204 255 61 / 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgb(204 255 61 / 0.035) 1px, transparent 1px);
    background-size: 24px 24px;
    color: var(--color-fg);
    font-family: var(--font-sans);
    font-synthesis-weight: none;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  ::selection {
    background-color: var(--color-signal);
    color: var(--color-void);
  }

  ::-webkit-scrollbar {
    width: 10px;
  }
  ::-webkit-scrollbar-track {
    background: var(--color-void);
  }
  ::-webkit-scrollbar-thumb {
    background: var(--color-line-2);
    border: 2px solid var(--color-void);
  }
  ::-webkit-scrollbar-thumb:hover {
    background: var(--color-rule);
  }
```

- [ ] **Step 10: Flatten the glass, recolour the hits** — replace the `.glass { … }` rule with:

```css
  .glass {
    position: relative;
    background-color: color-mix(in srgb, var(--color-panel) 92%, transparent);
    border: 1px solid var(--color-line);
    border-radius: var(--radius-glass);
  }
```

Replace the `.word-hit { … }` and `.hit { … }` rules with:

```css
  .word-hit {
    color: var(--color-signal);
    text-shadow: 0 0 28px rgb(204 255 61 / 0.45);
  }

  .hit {
    color: var(--color-fg);
    background-image: linear-gradient(transparent 60%, rgb(204 255 61 / 0.28) 60%);
    border-radius: 1px;
  }
```

- [ ] **Step 11: Run the tests, lint and build**

Run: `npm test && npm run lint && npm run build`
Expected: 7 tests PASS; lint prints nothing after the header; build succeeds with no `archivo` files in `dist/assets`.

- [ ] **Step 12: Look at it** — with the dev server on http://localhost:5199 (`npx vite --port 5199 --strictPort` in the background if not running), take a 1440×900 Playwright screenshot of the top of the page. Expected: near-black ground with a faint lime grid, Geist type, lime accents, no purple anywhere.

- [ ] **Step 13: Commit**

```bash
git add package.json package-lock.json vite.config.js src/main.jsx src/index.css src/fx/activation.js src/fx/activation.test.js
git commit -m "Phosphor tokens, Geist fonts, activation ramp, Vitest" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: World store and layer metadata

**Files:**
- Create: `src/state/worldStore.js`, `src/state/worldStore.test.js`, `src/site.config.test.js`
- Modify: `src/site.config.js` (the `sections` export; new `layers`, `kickerFor`, `nextActions`)

**Interfaces:**
- Produces:
  - `worldStore: { get(): State, set(patch: Partial<State>): void, subscribe(fn: () => void): () => void }` where `State = { layer: string, boot: "running" | "done", consoleOpen: boolean, head: number, scores: Float32Array | null }`.
  - `frame: { station: number, pointer: { x: number, y: number, active: boolean }, pulses: Array<{ x: number, y: number }> }` (mutable; never notifies).
  - `useWorld(selector: (State) => primitive)`.
  - `createStore(initial)`.
  - `sections: Array<{ id, label, nav?, layer, name }>`, `layers: Array<{ layer, name, id }>` (one per distinct layer, in order: L0 L1 L2 L3 L4 L5 SYS L6), `kickerFor(id): string`, `nextActions: Array<{ key: "email" | "linkedin" | "github", p: number }>`.

- [ ] **Step 1: Write the failing store test** — create `src/state/worldStore.test.js`:

```js
import { describe, expect, it, vi } from "vitest";
import { createStore, frame, initialState, worldStore } from "./worldStore";

describe("createStore", () => {
  it("merges a patch and notifies", () => {
    const store = createStore({ a: 1, b: 2 });
    const fn = vi.fn();
    store.subscribe(fn);
    store.set({ a: 3 });
    expect(store.get()).toEqual({ a: 3, b: 2 });
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("does not notify when nothing changed", () => {
    const store = createStore({ a: 1 });
    const fn = vi.fn();
    store.subscribe(fn);
    store.set({ a: 1 });
    expect(fn).not.toHaveBeenCalled();
  });
  it("stops notifying after unsubscribe", () => {
    const store = createStore({ a: 1 });
    const fn = vi.fn();
    const off = store.subscribe(fn);
    off();
    store.set({ a: 2 });
    expect(fn).not.toHaveBeenCalled();
  });
  it("replaces the state object on change, so selectors see a new snapshot", () => {
    const store = createStore({ a: 1 });
    const before = store.get();
    store.set({ a: 2 });
    expect(store.get()).not.toBe(before);
  });
});

describe("worldStore", () => {
  it("starts at the input layer with nothing running", () => {
    expect(worldStore.get()).toEqual(initialState);
    expect(initialState).toEqual({ layer: "L0", boot: "done", consoleOpen: false, head: 0, scores: null });
  });
  it("exposes a mutable per-frame channel", () => {
    expect(frame).toEqual({ station: 0, pointer: { x: 0, y: 0, active: false }, pulses: [] });
  });
});
```

- [ ] **Step 2: Write the failing config test** — create `src/site.config.test.js`:

```js
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kickerFor, layers, nextActions, sections } from "./site.config";

describe("sections and layers", () => {
  it("runs the forward pass in order", () => {
    expect(layers.map((l) => l.layer)).toEqual(["L0", "L1", "L2", "L3", "L4", "L5", "SYS", "L6"]);
  });
  it("starts each layer at its first section", () => {
    expect(layers.map((l) => l.id)).toEqual(["top", "stats", "work", "pipeline", "experience", "skills", "approach", "contact"]);
  });
  it("keeps the header to five links", () => {
    expect(sections.filter((s) => s.nav).map((s) => s.id)).toEqual(["work", "pipeline", "experience", "skills", "contact"]);
  });
  it("has unique ids", () => {
    expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length);
  });
  it("every section id is rendered by some component", () => {
    const dir = new URL("./components/", import.meta.url);
    const source = readdirSync(dir, { recursive: true })
      .filter((file) => file.endsWith(".jsx"))
      .map((file) => readFileSync(new URL(file.replaceAll("\\", "/"), dir), "utf8"))
      .join("\n");
    for (const { id } of sections) expect(source).toContain(`id="${id}"`);
  });
});

describe("kickerFor", () => {
  it("names a section's layer", () => {
    expect(kickerFor("work")).toBe("L2 · attention");
    expect(kickerFor("credentials")).toBe("L5 · weights");
  });
  it("is empty for an unknown id", () => {
    expect(kickerFor("nope")).toBe("");
  });
});

describe("nextActions", () => {
  it("is a distribution, most likely first", () => {
    expect(nextActions.reduce((sum, a) => sum + a.p, 0)).toBeCloseTo(1);
    const ps = nextActions.map((a) => a.p);
    expect([...ps].sort((a, b) => b - a)).toEqual(ps);
  });
});
```

- [ ] **Step 3: Run both to verify they fail**

Run: `npm test -- src/state src/site.config.test.js`
Expected: FAIL — `./worldStore` cannot be resolved; `layers` / `kickerFor` / `nextActions` are not exported.

- [ ] **Step 4: Implement the store** — create `src/state/worldStore.js`:

```js
import { useSyncExternalStore } from "react";

/**
 * The one place the page and the 3D world meet.
 *
 * Coarse state — which layer you are in, whether the boot has finished,
 * whether the console is open, what the last search scored, which project is
 * being read — changes a handful of times a visit. It goes through `set`,
 * which notifies subscribers, so React can render from it.
 *
 * Per-frame state — the scroll station, the pointer, queued pulses — is
 * written straight into `frame` and read inside the world's render loop. It
 * never notifies anyone, so scrolling and moving the mouse never re-render
 * React.
 */
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      let changed = false;
      for (const key in patch) {
        if (!Object.is(state[key], patch[key])) {
          changed = true;
          break;
        }
      }
      if (!changed) return;
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const initialState = { layer: "L0", boot: "done", consoleOpen: false, head: 0, scores: null };

export const worldStore = createStore({ ...initialState });

/** Mutable, per-frame. `station` 2.5 means halfway from layer 2 to layer 3; pointer is in NDC (-1…1). */
export const frame = {
  station: 0,
  pointer: { x: 0, y: 0, active: false },
  pulses: [],
};

/** Subscribe a component to one primitive slice of the store. */
export function useWorld(selector) {
  const read = () => selector(worldStore.get());
  return useSyncExternalStore(worldStore.subscribe, read, read);
}

// Handy when checking the world from a browser console or Playwright.
if (import.meta.env?.DEV && typeof window !== "undefined") {
  window.__world = { frame, store: worldStore };
}
```

- [ ] **Step 5: Implement the layer metadata** — in `src/site.config.js`, replace the `sections` export (and its doc comment) with:

```js
/**
 * The page's sections, in scroll order, and the layer of the forward pass each
 * one is. One list feeds the HUD, the scroll director and the boot screen.
 * `nav` marks the handful short enough to fit across the header. Sections that
 * share a layer (Skills and Credentials are both weights) share its kicker.
 */
export const sections = [
  { id: "top", label: "Input", layer: "L0", name: "input" },
  { id: "stats", label: "Numbers", layer: "L1", name: "embedding" },
  { id: "work", label: "Work", nav: true, layer: "L2", name: "attention" },
  { id: "pipeline", label: "Pipeline", nav: true, layer: "L3", name: "inference" },
  { id: "experience", label: "Experience", nav: true, layer: "L4", name: "training log" },
  { id: "skills", label: "Skills", nav: true, layer: "L5", name: "weights" },
  { id: "credentials", label: "Credentials", layer: "L5", name: "weights" },
  { id: "approach", label: "Approach", layer: "SYS", name: "system prompt" },
  { id: "contact", label: "Contact", nav: true, layer: "L6", name: "output" },
];

/** One entry per distinct layer, in order, each starting at its first section. */
export const layers = sections.reduce((list, section) => {
  if (!list.some((l) => l.layer === section.layer)) {
    list.push({ layer: section.layer, name: section.name, id: section.id });
  }
  return list;
}, []);

/** "L2 · attention" — the kicker a section opens with. */
export function kickerFor(id) {
  const section = sections.find((s) => s.id === id);
  return section ? `${section.layer} · ${section.name}` : "";
}

/**
 * The contact section's softmax. Playful, and labelled so on the page: these
 * are guesses about which link a visitor will press, not figures about anyone.
 * The world's last formation draws the same three bars.
 */
export const nextActions = [
  { key: "email", p: 0.62 },
  { key: "linkedin", p: 0.27 },
  { key: "github", p: 0.11 },
];
```

- [ ] **Step 6: Run the tests**

Run: `npm test`
Expected: all PASS (activation 7, store 6, config 8).

- [ ] **Step 7: Lint and build**

Run: `npm run lint && npm run build`
Expected: clean. The header and side rail still work: `Nav` and `SectionIndex` only read `id` / `label` / `nav`, and `SectionIndex` now also lists Input and Numbers until Task 5 removes it.

- [ ] **Step 8: Commit**

```bash
git add src/state src/site.config.js src/site.config.test.js
git commit -m "World store and layer metadata for the forward pass" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Surface primitives — Panel, CSS components, token ids

**Files:**
- Create: `src/fx/Panel.jsx`, `src/fx/tokens.js`, `src/fx/tokens.test.js`
- Modify: `src/index.css` (append a `label-mono` utility and a Phosphor components block)

**Interfaces:**
- Produces:
  - `<Panel as? label? meta? scan? className ...rest>`. It forwards `ref` (React 19 passes `ref` as a prop) and renders crop marks plus an optional mono header strip.
  - CSS: `label-mono`, `.panel`, `.panel-ck`, `.panel-scan`, `.btn-primary`, `.btn-ghost`, `.chip`, `.chip-hot`, `.kicker`, `.live`, `.glow-text`.
  - `tokenId(text: string): number` (0–50256), `tokenizeName(name: string): string[]`.

- [ ] **Step 1: Write the failing test** — create `src/fx/tokens.test.js`:

```js
import { describe, expect, it } from "vitest";
import { tokenId, tokenizeName } from "./tokens";

describe("tokenizeName", () => {
  it("cuts a name into subword-looking pieces", () => {
    expect(tokenizeName("Abhimanyu Dasarwar")).toEqual(["Abh", "iman", "yu", "Das", "arwar"]);
  });
  it("loses no characters", () => {
    expect(tokenizeName("Ada Lovelace King").join("")).toBe("AdaLovelaceKing");
  });
  it("folds a one-letter tail into the piece before it", () => {
    expect(tokenizeName("Dasarwar").at(-1)).toBe("arwar");
  });
});

describe("tokenId", () => {
  it("is deterministic", () => {
    expect(tokenId("LangGraph")).toBe(tokenId("LangGraph"));
  });
  it("stays inside a GPT-2-sized vocabulary", () => {
    for (const word of ["a", "LangGraph", "Qdrant", "", "Abhimanyu Dasarwar"]) {
      const id = tokenId(word);
      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThanOrEqual(0);
      expect(id).toBeLessThan(50257);
    }
  });
  it("tells different words apart", () => {
    expect(tokenId("Abh")).not.toBe(tokenId("iman"));
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/fx/tokens.test.js`
Expected: FAIL — `./tokens` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/fx/tokens.js`:

```js
/** GPT-2's vocabulary size. Token ids on the page fall in the same range so they look the part. */
const VOCAB = 50257;

/**
 * A word's "token id": an FNV-1a hash of the text, folded into the vocabulary
 * range. Deterministic, so a word shows the same id on every visit. It is a
 * decoration, not a real tokenizer's output.
 */
export function tokenId(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % VOCAB;
}

/**
 * Cuts a name into subword-looking pieces: 3 characters, then 4, alternating,
 * with a one-letter tail folded into the piece before it. Decorative.
 */
export function tokenizeName(name) {
  const out = [];
  for (const word of name.split(/\s+/).filter(Boolean)) {
    const pieces = [];
    for (let i = 0, k = 0; i < word.length; k++) {
      const len = k % 2 === 0 ? 3 : 4;
      pieces.push(word.slice(i, i + len));
      i += len;
    }
    if (pieces.length > 1 && pieces[pieces.length - 1].length < 2) {
      const tail = pieces.pop();
      pieces[pieces.length - 1] += tail;
    }
    out.push(...pieces);
  }
  return out;
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/fx/tokens.test.js`
Expected: 6 PASS.

- [ ] **Step 5: Add the CSS primitives** — append to the end of `src/index.css`:

```css
/* Small mono labels: every readout, kicker and panel header. */
@utility label-mono {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@layer components {
  /* ---- Phosphor surfaces --------------------------------------------- */

  /* A hairline box with lime crop marks. Two corners are the panel's own
     pseudo-elements; the other two belong to a `.panel-ck` child, because an
     element only has two. Never give a panel `overflow: hidden` — the marks
     sit on the border and would be clipped. */
  .panel {
    position: relative;
    border: 1px solid var(--color-line);
    background-image: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-panel) 94%, transparent),
      color-mix(in srgb, var(--color-void) 94%, transparent)
    );
  }
  .panel::before,
  .panel::after,
  .panel > .panel-ck::before,
  .panel > .panel-ck::after {
    content: "";
    position: absolute;
    width: 10px;
    height: 10px;
    border: 0 solid var(--color-signal);
    pointer-events: none;
  }
  .panel::before {
    top: -1px;
    left: -1px;
    border-width: 1px 0 0 1px;
  }
  .panel::after {
    top: -1px;
    right: -1px;
    border-width: 1px 1px 0 0;
  }
  .panel > .panel-ck::before {
    bottom: -1px;
    left: -1px;
    border-width: 0 0 1px 1px;
  }
  .panel > .panel-ck::after {
    bottom: -1px;
    right: -1px;
    border-width: 0 1px 1px 0;
  }

  /* A slow scanline, clipped to the panel by its own wrapper. */
  .panel-scan {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .panel-scan::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    height: 40%;
    top: -40%;
    background: linear-gradient(180deg, transparent, rgb(204 255 61 / 0.06), transparent);
    animation: panel-scan 5.5s cubic-bezier(0.7, 0, 0.3, 1) infinite;
  }
  @keyframes panel-scan {
    0% {
      top: -40%;
    }
    60%,
    100% {
      top: 110%;
    }
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-void);
    background-color: var(--color-signal);
    padding: 0.8rem 1.15rem;
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
    transition: background-color 0.2s;
  }
  .btn-primary:hover {
    background-color: color-mix(in srgb, var(--color-signal) 82%, white);
  }

  .btn-ghost {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-fg);
    border: 1px solid var(--color-line-2);
    padding: 0.75rem 1.1rem;
    transition:
      color 0.2s,
      border-color 0.2s;
  }
  .btn-ghost:hover {
    color: var(--color-signal);
    border-color: var(--color-signal);
  }

  .chip {
    display: inline-flex;
    align-items: baseline;
    gap: 0.4rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    line-height: 1.4;
    color: var(--color-mid);
    border: 1px solid var(--color-line-2);
    padding: 0.3rem 0.55rem;
  }
  .chip sub {
    bottom: 0;
    font-size: 0.6rem;
    color: var(--color-dim);
  }
  .chip-hot {
    color: var(--color-signal);
    border-color: var(--color-signal);
    background-color: rgb(204 255 61 / 0.06);
  }

  .kicker {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-dim);
  }
  .kicker::before {
    content: "// ";
    color: var(--color-signal);
  }

  .live {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .live::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background-color: var(--color-signal);
    box-shadow: 0 0 8px var(--color-signal);
    animation: live-pulse 1.6s ease-in-out infinite;
  }
  @keyframes live-pulse {
    50% {
      opacity: 0.35;
    }
  }

  .glow-text {
    text-shadow: 0 0 22px rgb(204 255 61 / 0.45);
  }

  @media (prefers-reduced-motion: reduce) {
    .panel-scan::after,
    .live::before {
      animation: none !important;
    }
  }
}
```

- [ ] **Step 6: Implement Panel** — create `src/fx/Panel.jsx`:

```jsx
/**
 * The page's one surface: a hairline box with lime crop marks, and an optional
 * mono header strip naming what is inside. Replaces GlassCard — nothing here is
 * frosted or blurred. `ref` reaches the element because React 19 passes it as
 * an ordinary prop.
 */
export default function Panel({ as: Tag = "div", label, meta, scan = false, className = "", children, ...rest }) {
  return (
    <Tag className={`panel ${className}`} {...rest}>
      <span aria-hidden="true" className="panel-ck" />
      {scan && <span aria-hidden="true" className="panel-scan" />}
      {(label || meta) && (
        <div className="relative mb-4 flex items-baseline justify-between gap-4 label-mono text-dim">
          <span className="min-w-0 truncate">{label}</span>
          {meta && <span className="shrink-0">{meta}</span>}
        </div>
      )}
      {children}
    </Tag>
  );
}
```

- [ ] **Step 7: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all tests PASS.

- [ ] **Step 8: Commit**

```bash
git add src/index.css src/fx/Panel.jsx src/fx/tokens.js src/fx/tokens.test.js
git commit -m "Phosphor surface primitives: Panel, chips, buttons, token ids" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Text effects — Decode and StreamText

**Files:**
- Create: `src/fx/text.js`, `src/fx/text.test.js`, `src/fx/Decode.jsx`, `src/fx/StreamText.jsx`
- Modify: `src/index.css` (append stream CSS)

**Interfaces:**
- Consumes: `useWorld` from Task 2 (both effects wait for `boot === "done"`).
- Produces:
  - `scrambleFrame(text, k, rand?) → string`, `streamTokens(text) → string[]`, `isMetric(token) → boolean`, `streamDuration(n) → ms`, `GLYPHS`.
  - `<Decode as? text className? hover?>` — the real text sits in an sr-only copy; the visible copy is the one that scrambles.
  - `<StreamText as? text className? meta?>` — reveals token by token on first view; with `meta`, a `generating · N tok/s` readout.

- [ ] **Step 1: Write the failing test** — create `src/fx/text.test.js`:

```js
import { describe, expect, it } from "vitest";
import { GLYPHS, isMetric, scrambleFrame, streamDuration, streamTokens } from "./text";

const zero = () => 0;

describe("scrambleFrame", () => {
  it("is the text itself once finished", () => {
    expect(scrambleFrame("Experience", 1)).toBe("Experience");
  });
  it("keeps spaces so word shapes hold", () => {
    const out = scrambleFrame("How I work", 0, zero);
    expect(out).toHaveLength(10);
    expect(out[3]).toBe(" ");
    expect(out[5]).toBe(" ");
  });
  it("draws noise from the glyph set", () => {
    expect(scrambleFrame("abc", 0, zero)).toBe(GLYPHS[0].repeat(3));
  });
  it("resolves left to right", () => {
    expect(scrambleFrame("abcd", 0.5, zero)).toBe(`ab${GLYPHS[0]}${GLYPHS[0]}`);
  });
});

describe("streamTokens", () => {
  it("keeps each word's trailing whitespace", () => {
    expect(streamTokens("a b  c")).toEqual(["a ", "b  ", "c"]);
  });
  it("reassembles to the original text", () => {
    const text = "Contextual recall went from 70% to 95%.";
    expect(streamTokens(text).join("")).toBe(text);
  });
  it("is empty for empty text", () => {
    expect(streamTokens("")).toEqual([]);
  });
});

describe("isMetric", () => {
  it("spots measured figures", () => {
    for (const t of ["95%", "70%.", "p95 ", "4s", "5 s", "<5", "3x"]) expect(isMetric(t)).toBe(true);
  });
  it("leaves ordinary words and years alone", () => {
    for (const t of ["five", "2024", "systems", "RAG"]) expect(isMetric(t)).toBe(false);
  });
});

describe("streamDuration", () => {
  it("has a floor and a ceiling", () => {
    expect(streamDuration(3)).toBe(240);
    expect(streamDuration(40)).toBe(560);
    expect(streamDuration(500)).toBe(900);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/fx/text.test.js`
Expected: FAIL — `./text` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/fx/text.js`:

```js
export const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFabcdef";

/**
 * One frame of a decode: the first `k` (0–1) of the text is real, the rest is
 * glyph noise. Spaces stay spaces so the word shapes hold while it resolves.
 */
export function scrambleFrame(text, k, rand = Math.random) {
  const solid = Math.floor(Math.min(Math.max(k, 0), 1) * text.length);
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    out += i < solid || c === " " ? c : GLYPHS[Math.floor(rand() * GLYPHS.length)];
  }
  return out;
}

/** Words with their trailing whitespace, so revealing token i never moves token i + 1. */
export function streamTokens(text) {
  return text.match(/\S+\s*/g) ?? [];
}

/** Tokens carrying a measured figure flash as they land: percentages, seconds, p95, multipliers. */
export function isMetric(token) {
  return /\d+(\.\d+)?\s*%|\bp95\b|\d+(\.\d+)?\s?s\b|\d+x\b|<\s?\d/i.test(token);
}

/** About 14 ms a token, never under 240 ms or over 900 ms — fast enough never to slow reading. */
export const streamDuration = (n) => Math.min(900, Math.max(240, n * 14));
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/fx/text.test.js`
Expected: 10 PASS.

- [ ] **Step 5: Add the stream CSS** — append to `src/index.css`:

```css
@layer components {
  /* ---- streamed text --------------------------------------------------- */

  /* Tokens wait hidden until their stream runs; data-streamed (set when the
     stream finishes, or straight away under reduced motion) keeps them shown. */
  .stream:not([data-streamed]) [data-tok] {
    opacity: 0;
  }

  /* The caret rides on the newest token, absolutely, so it never reflows. */
  .tok-caret {
    position: relative;
  }
  .tok-caret::after {
    content: "";
    position: absolute;
    right: -0.15em;
    top: 0.15em;
    width: 0.5em;
    height: 1em;
    background-color: var(--color-signal);
    animation: caret 1.05s steps(1) infinite;
  }

  /* A metric lands lime, then settles. */
  .metric-flash {
    animation: metric-flash 0.9s ease-out both;
  }
  @keyframes metric-flash {
    0% {
      color: var(--color-signal);
      text-shadow: 0 0 18px rgb(204 255 61 / 0.7);
    }
    100% {
      color: inherit;
      text-shadow: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .stream [data-tok] {
      opacity: 1 !important;
    }
    .tok-caret::after {
      display: none;
    }
    .metric-flash {
      animation: none !important;
    }
  }
}
```

- [ ] **Step 6: Implement Decode** — create `src/fx/Decode.jsx`:

```jsx
import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { scrambleFrame } from "./text";
import { useWorld } from "../state/worldStore";

const DURATION = 520;

/**
 * Text that resolves out of glyph noise — once when it first scrolls into
 * view, and again on hover. The real text is always in the DOM as an sr-only
 * copy for screen readers and search engines; only the visible copy is ever
 * scrambled. Waits for the boot to finish, and does nothing under reduced
 * motion.
 */
export default function Decode({ as: Tag = "span", text, className = "", hover = true }) {
  const ref = useRef(null);
  const visual = useRef(null);
  const reduced = useReducedMotion();
  const booted = useWorld((s) => s.boot === "done");

  useEffect(() => {
    const el = ref.current;
    const out = visual.current;
    if (!el || !out || reduced || !booted) return;

    let raf = 0;
    const play = () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = (now) => {
        const k = (now - start) / DURATION;
        out.textContent = k >= 1 ? text : scrambleFrame(text, k);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    out.textContent = scrambleFrame(text, 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    if (hover) el.addEventListener("pointerenter", play);

    return () => {
      io.disconnect();
      el.removeEventListener("pointerenter", play);
      cancelAnimationFrame(raf);
      out.textContent = text;
    };
  }, [text, reduced, booted, hover]);

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {/* Keyed by text: the effect writes textContent directly, so a new text
          gets a fresh node rather than React patching one it no longer owns. */}
      <span key={text} ref={visual} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
```

- [ ] **Step 7: Implement StreamText** — create `src/fx/StreamText.jsx`:

```jsx
import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { isMetric, streamDuration, streamTokens } from "./text";
import { useWorld } from "../state/worldStore";

/**
 * A paragraph that generates itself token by token the first time it scrolls
 * into view, the way a model's output arrives. Every token is rendered from the
 * start and only its opacity changes, so the paragraph's shape never reflows
 * while it streams. The real text sits in an sr-only copy throughout.
 *
 * With `meta`, a mono readout above reports the rate the stream actually ran
 * at, then the token count and time once it is done.
 */
export default function StreamText({ as: Tag = "p", text, className = "", meta = false }) {
  const ref = useRef(null);
  const tagRef = useRef(null);
  const played = useRef(false);
  const reduced = useReducedMotion();
  const booted = useWorld((s) => s.boot === "done");
  const tokens = useMemo(() => streamTokens(text.trim()), [text]);
  const duration = streamDuration(tokens.length);
  const rate = Math.round(tokens.length / (duration / 1000));

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (reduced || played.current) {
      root.dataset.streamed = "";
      return;
    }
    if (!booted) return;

    const spans = [...root.querySelectorAll("[data-tok]")];
    const tag = tagRef.current;
    let raf = 0;
    let settle = 0;

    const play = () => {
      const start = performance.now();
      let shown = 0;
      if (tag) tag.textContent = `generating · ${rate} tok/s`;
      const tick = (now) => {
        const target = Math.min(spans.length, Math.ceil(((now - start) / duration) * spans.length));
        for (; shown < target; shown++) {
          const span = spans[shown];
          span.style.opacity = "1";
          if (span.dataset.metric != null) span.classList.add("metric-flash");
          spans[shown - 1]?.classList.remove("tok-caret");
          span.classList.add("tok-caret");
        }
        if (shown < spans.length) {
          raf = requestAnimationFrame(tick);
          return;
        }
        played.current = true;
        root.dataset.streamed = "";
        if (tag) tag.textContent = `${spans.length} tokens · ${duration} ms`;
        settle = setTimeout(() => spans.at(-1)?.classList.remove("tok-caret"), 700);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.35 },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      if (!played.current) {
        spans.forEach((span) => {
          span.style.opacity = "";
          span.classList.remove("tok-caret", "metric-flash");
        });
      }
    };
  }, [tokens, reduced, booted, duration, rate]);

  return (
    <Tag ref={ref} className={`stream ${className}`}>
      {meta && (
        <span ref={tagRef} aria-hidden="true" className="mb-2 block label-mono text-dim">
          {`${tokens.length} tokens`}
        </span>
      )}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, i) => (
          <span key={i} data-tok="" data-metric={isMetric(token) ? "" : undefined}>
            {token}
          </span>
        ))}
      </span>
    </Tag>
  );
}
```

- [ ] **Step 8: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all tests PASS. Neither component is mounted yet; Task 10 wires them in through `SectionHeading`.

- [ ] **Step 9: Commit**

```bash
git add src/index.css src/fx/text.js src/fx/text.test.js src/fx/Decode.jsx src/fx/StreamText.jsx
git commit -m "Decode and StreamText: text that resolves and streams like model output" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 5: The HUD (replaces Nav and SectionIndex)

**Files:**
- Create: `src/hud/hudModel.js`, `src/hud/hudModel.test.js`, `src/hud/Hud.jsx`
- Modify: `src/App.jsx`
- Delete: `src/components/Nav.jsx`, `src/components/SectionIndex.jsx`, `src/fx/useActiveSection.js`

**Interfaces:**
- Consumes: `layers`, `sections`, `site` (Task 2); `useWorld` (Task 2).
- Produces:
  - `numbered` — the L0–L6 layer entries.
  - `readout(code) → "L2 · ATTENTION · 3/7" | "SYS · SYSTEM PROMPT"`.
  - `segments(code) → Array<"done" | "current" | "idle">` (length 7).
  - `activeNav(code) → sectionId | null`.
  - `<Hud />`.

- [ ] **Step 1: Write the failing test** — create `src/hud/hudModel.test.js`:

```js
import { describe, expect, it } from "vitest";
import { activeNav, numbered, readout, segments } from "./hudModel";

describe("readout", () => {
  it("names the layer and how far through the pass it is", () => {
    expect(readout("L2")).toBe("L2 · ATTENTION · 3/7");
    expect(readout("L4")).toBe("L4 · TRAINING LOG · 5/7");
    expect(readout("L6")).toBe("L6 · OUTPUT · 7/7");
  });
  it("gives the system prompt no step number", () => {
    expect(readout("SYS")).toBe("SYS · SYSTEM PROMPT");
  });
  it("falls back to the input layer", () => {
    expect(readout("nope")).toBe("L0 · INPUT · 1/7");
  });
});

describe("segments", () => {
  it("has one segment per numbered layer", () => {
    expect(numbered).toHaveLength(7);
  });
  it("marks the current layer and everything before it", () => {
    expect(segments("L0")).toEqual(["current", "idle", "idle", "idle", "idle", "idle", "idle"]);
    expect(segments("L3")).toEqual(["done", "done", "done", "current", "idle", "idle", "idle"]);
  });
  it("shows the system prompt as between L5 and L6", () => {
    expect(segments("SYS")).toEqual(["done", "done", "done", "done", "done", "done", "idle"]);
  });
});

describe("activeNav", () => {
  it("is the first header link in the current layer", () => {
    expect(activeNav("L5")).toBe("skills");
    expect(activeNav("L6")).toBe("contact");
  });
  it("is nothing where no header link lives", () => {
    expect(activeNav("L0")).toBeNull();
    expect(activeNav("SYS")).toBeNull();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/hud/hudModel.test.js`
Expected: FAIL — `./hudModel` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/hud/hudModel.js`:

```js
import { layers, sections } from "../site.config";

/** The numbered layers, L0–L6: the HUD's progress segments. SYS sits between L5 and L6 but is not a step of the pass. */
export const numbered = layers.filter((l) => /^L\d+$/.test(l.layer));

/** "L2 · ATTENTION · 3/7", or "SYS · SYSTEM PROMPT". */
export function readout(code) {
  const layer = layers.find((l) => l.layer === code) ?? layers[0];
  const head = `${layer.layer} · ${layer.name.toUpperCase()}`;
  const step = numbered.indexOf(layer);
  return step < 0 ? head : `${head} · ${step + 1}/${numbered.length}`;
}

/** Each segment's state for the current layer. */
export function segments(code) {
  const at = Math.max(0, layers.findIndex((l) => l.layer === code));
  return numbered.map((l) => {
    const i = layers.indexOf(l);
    if (i === at) return "current";
    return i < at ? "done" : "idle";
  });
}

/** The header link to mark as active: the first nav section in the current layer. */
export function activeNav(code) {
  return sections.find((s) => s.nav && s.layer === code)?.id ?? null;
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/hud/hudModel.test.js`
Expected: 8 PASS.

- [ ] **Step 5: Implement the HUD** — create `src/hud/Hud.jsx`:

```jsx
import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { sections, site } from "../site.config";
import { useWorld } from "../state/worldStore";
import { activeNav, readout, segments } from "./hudModel";

const links = sections.filter((s) => s.nav);
const SEGMENT = {
  current: "bg-signal shadow-[0_0_8px_var(--color-signal)]",
  done: "bg-[var(--act-2)]",
  idle: "bg-line-2",
};

/**
 * The fixed instrument bar: which layer of the forward pass you are in, how far
 * through it you are, and the way to every section. It re-renders only when
 * the layer changes — the scroll position itself never reaches React.
 */
export default function Hud() {
  const layer = useWorld((s) => s.layer);
  const [open, setOpen] = useState(false);
  const active = activeNav(layer);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-line ${
        open ? "bg-void" : "bg-void/80 backdrop-blur-md"
      }`}
    >
      <nav className="flex h-14 items-center gap-4 px-4 sm:px-6 lg:px-10">
        <a href="#top" className="shrink-0 label-mono text-dim transition-colors hover:text-fg">
          {site.name.split(" ")[0].toUpperCase()}
          <span className="text-signal">.MODEL</span>
          <span className="hidden xl:inline"> / {site.role.toUpperCase()}</span>
        </a>

        <div className="hidden flex-1 items-center justify-center gap-4 lg:flex">
          <span aria-hidden="true" className="flex gap-1">
            {segments(layer).map((state, i) => (
              <i key={i} className={`block h-1 w-4 transition-colors duration-300 ${SEGMENT[state]}`} />
            ))}
          </span>
          <span className="label-mono text-dim">{readout(layer)}</span>
        </div>
        <span className="flex-1 text-center label-mono text-dim lg:hidden">{layer}</span>

        <ul className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                className={`inline-flex items-center gap-1.5 label-mono transition-colors ${
                  active === link.id ? "text-fg" : "text-dim hover:text-fg"
                }`}
              >
                <span aria-hidden="true" className={`size-1 ${active === link.id ? "bg-signal" : "bg-transparent"}`} />
                {link.label}
              </a>
            </li>
          ))}
          {site.resumeUrl && (
            <li>
              <a href={site.resumeUrl} download className="inline-flex items-center gap-1.5 label-mono text-signal">
                <Download size={12} />
                Résumé
              </a>
            </li>
          )}
        </ul>

        <span className="live hidden label-mono text-dim sm:inline-flex">Live</span>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="hud-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="text-fg md:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <ul id="hud-menu" className="border-t border-line px-4 pb-5 sm:px-6 md:hidden">
          {sections
            .filter((s) => s.id !== "top")
            .map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-3 text-fg"
                >
                  {s.label}
                  <span className="label-mono text-dim">{s.layer}</span>
                </a>
              </li>
            ))}
          {site.resumeUrl && (
            <li>
              <a href={site.resumeUrl} download className="block py-3 text-signal">
                Download résumé
              </a>
            </li>
          )}
          <li className="flex gap-5 pt-4 label-mono text-dim">
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-fg">
              LinkedIn
            </a>
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-fg">
              GitHub
            </a>
            <a href={`mailto:${site.email}`} className="hover:text-fg">
              Email
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
```

- [ ] **Step 6: Swap it into the app** — in `src/App.jsx`:
  - Replace `import Nav from "./components/Nav";` with `import Hud from "./hud/Hud";`.
  - Delete `import SectionIndex from "./components/SectionIndex";`.
  - Replace `<Nav />` with `<Hud />`.
  - Delete `<SectionIndex />`.

  Then delete the retired files:

```bash
git rm src/components/Nav.jsx src/components/SectionIndex.jsx src/fx/useActiveSection.js
```

- [ ] **Step 7: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all tests PASS. `grep -rn "useActiveSection\|SectionIndex\|components/Nav" src` prints nothing.

- [ ] **Step 8: Look at it** — take a 1440×900 Playwright screenshot of http://localhost:5199. Expected: a 56px bar with `ABHIMANYU.MODEL`, seven segments (the first lime), `L0 · INPUT · 1/7`, five mono links and a `LIVE` beacon. At 390×844: the brand, `L0`, and a menu button that opens a list of sections with their layer codes.

- [ ] **Step 9: Commit**

```bash
git add -A src/hud src/App.jsx src/components src/fx
git commit -m "HUD: layer readout and progress segments replace the nav and index rail" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Camera path and device tier

**Files:**
- Create: `src/world/cameraPath.js`, `src/world/cameraPath.test.js`, `src/world/tier.js`, `src/world/tier.test.js`

**Interfaces:**
- Produces:
  - `SPACING = 7`
  - `layerIndexAt(s, count) → int`
  - `easeStation(s, count) → number`
  - `stationY(e) → number`
  - `cameraAt(s, { count, low? }) → { position: [x,y,z], lookAt: [x,y,z] }`
  - `isLowTier(win?) → boolean`
  - `neuronCount(low) → 3000 | 12000`
  - `hasWebGL() → boolean`

- [ ] **Step 1: Write the failing tests** — create `src/world/cameraPath.test.js`:

```js
import { describe, expect, it } from "vitest";
import { SPACING, cameraAt, easeStation, layerIndexAt, stationY } from "./cameraPath";

const count = 8;

describe("layerIndexAt", () => {
  it("is the layer the station is in", () => {
    expect(layerIndexAt(2.999, count)).toBe(2);
    expect(layerIndexAt(3, count)).toBe(3);
  });
  it("clamps to the pass", () => {
    expect(layerIndexAt(-0.5, count)).toBe(0);
    expect(layerIndexAt(42, count)).toBe(7);
  });
});

describe("easeStation", () => {
  it("is exact at every layer", () => {
    for (let i = 0; i < count; i++) expect(easeStation(i, count)).toBeCloseTo(i);
  });
  it("lingers near a layer", () => {
    expect(easeStation(2.1, count) - 2).toBeLessThan(0.1);
  });
  it("crosses the midpoint at the midpoint", () => {
    expect(easeStation(2.5, count)).toBeCloseTo(2.5);
  });
  it("clamps past either end", () => {
    expect(easeStation(-3, count)).toBe(0);
    expect(easeStation(99, count)).toBe(7);
  });
});

describe("cameraAt", () => {
  it("only ever descends as the station advances", () => {
    let previous = Infinity;
    for (let s = 0; s <= count - 1; s += 0.05) {
      const y = cameraAt(s, { count }).position[1];
      expect(y).toBeLessThanOrEqual(previous + 1e-9);
      previous = y;
    }
  });
  it("sits just above each station", () => {
    expect(stationY(3)).toBe(-3 * SPACING);
    expect(cameraAt(3, { count }).position[1]).toBeCloseTo(stationY(3) + 0.6);
  });
  it("keeps the low tier on the axis", () => {
    for (let s = 0; s < count; s += 0.25) expect(cameraAt(s, { count, low: true }).position[0]).toBe(0);
  });
});
```

Create `src/world/tier.test.js`:

```js
import { describe, expect, it } from "vitest";
import { isLowTier, neuronCount } from "./tier";

const fakeWindow = ({ coarse = false, narrow = false, cores = 8 } = {}) => ({
  matchMedia: (query) => ({
    matches: query.includes("coarse") ? coarse : query.includes("max-width") ? narrow : false,
  }),
  navigator: { hardwareConcurrency: cores },
});

describe("isLowTier", () => {
  it("is false for a desktop", () => expect(isLowTier(fakeWindow())).toBe(false));
  it("is true for touch", () => expect(isLowTier(fakeWindow({ coarse: true }))).toBe(true));
  it("is true for a narrow screen", () => expect(isLowTier(fakeWindow({ narrow: true }))).toBe(true));
  it("is true for four cores or fewer", () => expect(isLowTier(fakeWindow({ cores: 4 }))).toBe(true));
  it("assumes a capable machine when the core count is unknown", () => {
    expect(isLowTier({ ...fakeWindow(), navigator: {} })).toBe(false);
  });
  it("takes the cheap path when it cannot tell", () => {
    expect(isLowTier({})).toBe(true);
  });
});

describe("neuronCount", () => {
  it("gives the low tier a quarter of the neurons", () => {
    expect(neuronCount(false)).toBe(12000);
    expect(neuronCount(true)).toBe(3000);
  });
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm test -- src/world`
Expected: FAIL — `./cameraPath` and `./tier` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/world/cameraPath.js`:

```js
/** World units between consecutive layers on the descent. */
export const SPACING = 7;

const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/** Which layer a continuous station is in: 2.99 is still layer 2. */
export function layerIndexAt(s, count) {
  return clamp(Math.floor(s + 1e-6), 0, count - 1);
}

/**
 * The station, eased: it lingers at each whole layer and crosses the gap
 * between two quickly, so the camera settles while a section is being read.
 */
export function easeStation(s, count) {
  const c = clamp(s, 0, count - 1);
  const i = layerIndexAt(c, count);
  return i + smooth(c - i);
}

/** Height of a station on the descent. Layers stack downward. */
export const stationY = (e) => -e * SPACING;

/**
 * Where the camera sits and looks for station `s`. Desktop sways sideways and
 * dollies a little, so each layer is seen from its own angle; the low tier
 * descends straight down.
 */
export function cameraAt(s, { count, low = false }) {
  const e = easeStation(s, count);
  const y = stationY(e);
  if (low) return { position: [0, y + 0.6, 10], lookAt: [0, y, 0] };
  const x = Math.sin(e * 1.3) * 1.6;
  const z = 9 - Math.cos(e * 0.9) * 1.2;
  return { position: [x, y + 0.6, z], lookAt: [x * 0.25, y - 0.4, 0] };
}
```

Create `src/world/tier.js`:

```js
/**
 * The low tier: phones, narrow screens and machines with few cores. It gets a
 * quarter of the neurons and a straight-down camera. When the environment
 * cannot be read at all, assume the cheap path.
 */
export function isLowTier(win = globalThis.window) {
  try {
    const coarse = win.matchMedia("(pointer: coarse)").matches;
    const narrow = win.matchMedia("(max-width: 768px)").matches;
    const cores = win.navigator?.hardwareConcurrency ?? 8;
    return coarse || narrow || cores <= 4;
  } catch {
    return true;
  }
}

export const neuronCount = (low) => (low ? 3000 : 12000);

export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}
```

- [ ] **Step 4: Run them to verify they pass**

Run: `npm test -- src/world`
Expected: 16 PASS.

- [ ] **Step 5: Commit**

```bash
git add src/world/cameraPath.js src/world/cameraPath.test.js src/world/tier.js src/world/tier.test.js
git commit -m "Camera path down the forward pass, and low-tier detection" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Formations and the pulse ring

**Files:**
- Create: `src/world/formations.js`, `src/world/formations.test.js`, `src/world/probe.js`, `src/world/probe.test.js`

**Interfaces:**
- Consumes: `mulberry32` from `src/retrieval/layout.js`; `layers` (Task 2) in tests; `index` from `src/retrieval/search.js` in tests.
- Produces:
  - Constants: `OWNER_SLOTS = 64`, `DUST = 63`, `FORMATIONS` (7 keys), `FORMATION_FOR_LAYER`.
  - `buildFormations(count, { layout: { n, positions }, softmax?, seed? })` returns:
    `{ positions: { tokens, embedding, attention, inference, loss, weights, softmax }` (each a `Float32Array(count*3)`),
    `owner, seeds, head, wave, bar` (each a `Float32Array(count)`),
    `nodes: Array<[x, y, z, wave, layer]> }`.
  - `buildEdges(nodes, { seed?, density? }) → { positions: Float32Array, wave: Float32Array }`.
  - `MAX_PULSES = 8`, `PULSE_LIFE = 1.6`, `createPulseRing(size?) → { data: Float32Array(size*4), push(x, y, z, t), expire(t, life) }`.

- [ ] **Step 1: Write the failing tests** — create `src/world/formations.test.js`:

```js
import { describe, expect, it } from "vitest";
import { DUST, FORMATIONS, FORMATION_FOR_LAYER, buildEdges, buildFormations } from "./formations";
import { layers } from "../site.config";
import { index } from "../retrieval/search";

const layout = { n: 2, positions: new Float32Array([0, 0, 0, 3, 0, 0]) };
const count = 1200;
const f = buildFormations(count, { layout });

describe("buildFormations", () => {
  it("places every point in every formation", () => {
    for (const key of FORMATIONS) {
      expect(f.positions[key]).toHaveLength(count * 3);
      expect(f.positions[key].every(Number.isFinite)).toBe(true);
    }
  });

  it("is identical on every build", () => {
    const again = buildFormations(count, { layout });
    for (const key of FORMATIONS) expect(again.positions[key]).toEqual(f.positions[key]);
  });

  it("clusters token points on their passage", () => {
    for (const p of [0, 1]) {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < count; i++) {
        if (f.owner[i] !== p) continue;
        sum += f.positions.tokens[i * 3];
        n++;
      }
      expect(n).toBeGreaterThan(0);
      expect(sum / n).toBeCloseTo(layout.positions[p * 3] * 1.1 + 2.4, 0);
    }
  });

  it("marks every other point as dust", () => {
    for (let i = 0; i < count; i++) expect([0, 1, DUST]).toContain(f.owner[i]);
  });

  it("splits attention into one head per quadrant", () => {
    for (let i = 0; i < count; i++) {
      const x = f.positions.attention[i * 3];
      const y = f.positions.attention[i * 3 + 1];
      expect(f.head[i]).toBe((x >= 0 ? 1 : 0) + (y < 0 ? 2 : 0));
    }
  });

  it("fills the softmax bars in order of probability", () => {
    const n = [0, 0, 0];
    f.bar.forEach((b) => b >= 0 && n[b]++);
    expect(n[0]).toBeGreaterThan(n[1]);
    expect(n[1]).toBeGreaterThan(n[2]);
  });

  it("keeps the sweep phase in 0–1", () => {
    expect(f.wave.every((w) => w >= 0 && w <= 1)).toBe(true);
  });

  it("draws a falling loss curve", () => {
    const early = [];
    const late = [];
    for (let i = 0; i < count; i++) {
      const x = f.positions.loss[i * 3];
      const y = f.positions.loss[i * 3 + 1];
      if (x < -2.2) early.push(y);
      if (x > 2.2) late.push(y);
    }
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    expect(mean(early)).toBeGreaterThan(mean(late));
  });

  it("has a formation for every layer", () => {
    for (const l of layers) expect(FORMATIONS).toContain(FORMATION_FOR_LAYER[l.layer]);
  });

  it("leaves room for every passage in the relevance uniform", () => {
    expect(index.N).toBeLessThan(DUST);
  });
});

describe("buildEdges", () => {
  it("connects only consecutive inference layers", () => {
    const edges = buildEdges(f.nodes);
    expect(edges.positions.length).toBe(edges.wave.length * 3);
    expect(edges.wave.length).toBeGreaterThan(0);
    for (let v = 0; v < edges.wave.length; v += 2) {
      expect(edges.wave[v + 1] - edges.wave[v]).toBeCloseTo(1 / 6);
    }
  });
});
```

Create `src/world/probe.test.js`:

```js
import { describe, expect, it } from "vitest";
import { PULSE_LIFE, createPulseRing } from "./probe";

describe("createPulseRing", () => {
  it("starts with every slot empty", () => {
    const ring = createPulseRing(3);
    expect([...ring.data]).toEqual([0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, -1]);
  });
  it("records a pulse as x, y, z, start", () => {
    const ring = createPulseRing(3);
    ring.push(1, 2, 3, 10);
    expect([...ring.data.slice(0, 4)]).toEqual([1, 2, 3, 10]);
  });
  it("overwrites the oldest pulse when full", () => {
    const ring = createPulseRing(2);
    ring.push(1, 0, 0, 1);
    ring.push(2, 0, 0, 2);
    ring.push(3, 0, 0, 3);
    expect(ring.data[0]).toBe(3);
    expect(ring.data[4]).toBe(2);
  });
  it("expires pulses older than their life", () => {
    const ring = createPulseRing(2);
    ring.push(0, 0, 0, 1);
    ring.push(0, 0, 0, 5);
    ring.expire(5.5, PULSE_LIFE);
    expect(ring.data[3]).toBe(-1);
    expect(ring.data[7]).toBe(5);
  });
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm test -- src/world/formations.test.js src/world/probe.test.js`
Expected: FAIL — modules cannot be resolved.

- [ ] **Step 3: Implement** — create `src/world/probe.js`:

```js
export const MAX_PULSES = 8;

/** Seconds a pulse ring stays alive in the shader. */
export const PULSE_LIFE = 1.6;

/**
 * A fixed-size ring of pulses, packed as vec4s (x, y, z, start time) so it can
 * be handed to a uniform array as is. An empty slot has a start time of -1.
 */
export function createPulseRing(size = MAX_PULSES) {
  const data = new Float32Array(size * 4);
  for (let i = 0; i < size; i++) data[i * 4 + 3] = -1;
  let next = 0;
  return {
    data,
    push(x, y, z, t) {
      const o = next * 4;
      data[o] = x;
      data[o + 1] = y;
      data[o + 2] = z;
      data[o + 3] = t;
      next = (next + 1) % size;
    },
    expire(t, life) {
      for (let i = 0; i < size; i++) {
        const o = i * 4 + 3;
        if (data[o] >= 0 && t - data[o] > life) data[o] = -1;
      }
    },
  };
}
```

Create `src/world/formations.js`:

```js
import { mulberry32 } from "../retrieval/layout";

/** Uniform slots for search relevance; the last is reserved for dust, which never lights. */
export const OWNER_SLOTS = 64;
export const DUST = OWNER_SLOTS - 1;

export const FORMATIONS = ["tokens", "embedding", "attention", "inference", "loss", "weights", "softmax"];

/** Which formation each layer takes. SYS keeps the weight matrix — the world dims there rather than reshaping. */
export const FORMATION_FOR_LAYER = {
  L0: "tokens",
  L1: "embedding",
  L2: "attention",
  L3: "inference",
  L4: "loss",
  L5: "weights",
  SYS: "weights",
  L6: "softmax",
};

/** Box–Muller: a standard normal sample from two uniform ones. */
function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/**
 * Every shape the network can take, for `count` points. Point i keeps its
 * identity across formations — a morph is a per-point blend between two of
 * these arrays — so every formation places every point. Seeded, so the world
 * is identical on every load.
 *
 * `layout` is the passage layout from retrieval/layout.js: the token formation
 * clusters points around each passage, so a search lights real places.
 * `softmax` is the contact section's distribution, drawn as bars.
 */
export function buildFormations(count, { layout, softmax = [0.62, 0.27, 0.11], seed = 7 }) {
  const rand = mulberry32(seed);
  const positions = Object.fromEntries(FORMATIONS.map((key) => [key, new Float32Array(count * 3)]));
  const owner = new Float32Array(count).fill(DUST);
  const seeds = new Float32Array(count);
  const head = new Float32Array(count).fill(-1);
  const wave = new Float32Array(count);
  const bar = new Float32Array(count).fill(-1);
  const set = (array, i, x, y, z) => {
    array[i * 3] = x;
    array[i * 3 + 1] = y;
    array[i * 3 + 2] = z;
  };
  for (let i = 0; i < count; i++) seeds[i] = rand();

  // tokens — clusters on the passage layout, snapped to a fine grid so they
  // read as quantised rather than organic. Shifted right: the hero's copy is
  // on the left. Whatever is left over drifts as faint dust.
  {
    const passages = Math.min(layout.n, DUST);
    const per = Math.floor((count * 0.85) / Math.max(passages, 1));
    const snap = (v) => Math.round(v / 0.08) * 0.08;
    let i = 0;
    for (let p = 0; p < passages; p++) {
      for (let k = 0; k < per; k++, i++) {
        set(
          positions.tokens,
          i,
          snap(layout.positions[p * 3] * 1.1 + 2.4 + gauss(rand) * 0.22),
          snap(layout.positions[p * 3 + 1] * 1.1 + gauss(rand) * 0.22),
          snap(layout.positions[p * 3 + 2] * 1.1 + gauss(rand) * 0.22),
        );
        owner[i] = p;
      }
    }
    for (; i < count; i++) {
      set(positions.tokens, i, (rand() - 0.5) * 16 + 1.5, (rand() - 0.5) * 9, (rand() - 0.5) * 7 - 1);
    }
  }

  // embedding — vertical vectors, one per column, on a gentle arc.
  {
    const columns = 56;
    const perColumn = Math.ceil(count / columns);
    for (let i = 0; i < count; i++) {
      const c = i % columns;
      const j = Math.floor(i / columns);
      const x = -7 + (14 * c) / (columns - 1);
      set(
        positions.embedding,
        i,
        x,
        -2.6 + (5.2 * j) / perColumn + (rand() - 0.5) * 0.02,
        -1.2 + (c % 3) * 0.6 + Math.sin(x * 0.4) * 0.8,
      );
    }
  }

  // attention — a tilted square lattice in four heads, one per project:
  // 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right.
  {
    const side = Math.ceil(Math.sqrt(count));
    for (let i = 0; i < count; i++) {
      const x = -4.5 + (9 * (i % side)) / (side - 1);
      const y = 4.5 - (9 * Math.floor(i / side)) / (side - 1);
      set(positions.attention, i, x, y, y * 0.35);
      head[i] = (x >= 0 ? 1 : 0) + (y < 0 ? 2 : 0);
    }
  }

  // inference — seven layers of neurons; points crowd tightly round each
  // neuron so the nodes read as bright cells. `wave` is the layer's depth,
  // 0–1, which the forward-pass sweep travels along.
  const nodes = [];
  {
    const depth = 7;
    const perLayer = 18;
    for (let l = 0; l < depth; l++) {
      const r = 2.6 * (0.6 + 0.4 * Math.sin((Math.PI * l) / (depth - 1)));
      for (let k = 0; k < perLayer; k++) {
        const a = (2 * Math.PI * k) / perLayer + l * 0.3;
        nodes.push([-6 + (12 * l) / (depth - 1), Math.cos(a) * r, Math.sin(a) * r * 0.6, l / (depth - 1), l]);
      }
    }
    for (let i = 0; i < count; i++) {
      const n = nodes[i % nodes.length];
      set(positions.inference, i, n[0] + gauss(rand) * 0.06, n[1] + gauss(rand) * 0.06, n[2] + gauss(rand) * 0.06);
      wave[i] = n[3];
    }
  }

  // loss — a training curve: a steep fall that settles, noisy early, calm late.
  for (let i = 0; i < count; i++) {
    const t = rand();
    const amp = 0.55 * Math.exp(-2.5 * t);
    const x = -6.5 + 13 * t;
    const y = 2.6 * Math.exp(-3.2 * t) - 1.3 + gauss(rand) * amp * 0.5 + Math.sin(x * 7) * amp * 0.3;
    set(positions.loss, i, x, y, gauss(rand) * 0.35);
  }

  // weights — a matrix with one row per skill cluster.
  {
    const rows = 6;
    const columns = 40;
    for (let i = 0; i < count; i++) {
      const cell = i % (rows * columns);
      const r = Math.floor(cell / columns);
      const c = cell % columns;
      const y = 1.55 - r * 0.62;
      set(positions.weights, i, -5.85 + c * 0.3 + (rand() - 0.5) * 0.08, y + (rand() - 0.5) * 0.08, -y * 0.25);
    }
  }

  // softmax — a bar per next action, filled in proportion to its probability,
  // standing on a floor of the remaining points.
  {
    const total = softmax.reduce((a, b) => a + b, 0);
    const tallest = Math.max(...softmax);
    const inBars = Math.floor(count * 0.7);
    let i = 0;
    softmax.forEach((p, b) => {
      const n = b === softmax.length - 1 ? inBars - i : Math.round((inBars * p) / total);
      const height = (p / tallest) * 5.5;
      const cx = (b - (softmax.length - 1) / 2) * 2.4;
      for (let k = 0; k < n && i < count; k++, i++) {
        set(positions.softmax, i, cx + (rand() - 0.5) * 1.2, -3 + rand() * height, (rand() - 0.5) * 0.6);
        bar[i] = b;
      }
    });
    for (; i < count; i++) set(positions.softmax, i, (rand() - 0.5) * 10, -3.05, (rand() - 0.5) * 6);
  }

  return { positions, owner, seeds, head, wave, bar, nodes };
}

/**
 * Connections between consecutive inference layers — about a third of all the
 * possible ones — as line-segment vertices, with each vertex's sweep phase.
 */
export function buildEdges(nodes, { seed = 9, density = 0.3 } = {}) {
  const rand = mulberry32(seed);
  const positions = [];
  const wave = [];
  for (const a of nodes) {
    for (const b of nodes) {
      if (b[4] !== a[4] + 1 || rand() > density) continue;
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      wave.push(a[3], b[3]);
    }
  }
  return { positions: new Float32Array(positions), wave: new Float32Array(wave) };
}
```

- [ ] **Step 4: Run them to verify they pass**

Run: `npm test -- src/world`
Expected: all PASS (camera 9, tier 7, formations 11, probe 4).

- [ ] **Step 5: Commit**

```bash
git add src/world/formations.js src/world/formations.test.js src/world/probe.js src/world/probe.test.js
git commit -m "Network formations for every layer, inference edges, pulse ring" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: The world — one fixed canvas behind the page

**Files:**
- Create: `src/world/shaders.js`, `src/world/Network.jsx`, `src/world/Gates.jsx`, `src/world/World.jsx`, `src/world/LazyWorld.jsx`
- Modify: `src/App.jsx`, `src/components/Hero.jsx`, `eslint.config.js`, `src/index.css`
- Delete: `src/components/hero/LatentSpace.jsx`, `src/fx/Ambient.jsx`

**Interfaces:**
- Consumes:
  - Task 6: `cameraAt`, `easeStation`, `layerIndexAt`, `stationY`, `isLowTier`, `neuronCount`, `hasWebGL`.
  - Task 7: `buildFormations`, `buildEdges`, `FORMATION_FOR_LAYER`, `OWNER_SLOTS`, `createPulseRing`, `MAX_PULSES`, `PULSE_LIFE`.
  - Task 2: `frame`, `worldStore`, `layers`, `nextActions`.
  - Task 1: `ACT_STOPS`.
  - Existing: `layoutPassages(index)` → `{ positions, edges }`, `index.N`.
- Produces: `<LazyWorld />`, which mounts `<World />` in a separate chunk after first paint. The world reads:
  - `frame.station`, `frame.pointer`, and `frame.pulses` (it drains the queue);
  - `worldStore.get().scores` and `.head`.

- [ ] **Step 1: Shaders** — create `src/world/shaders.js`:

```js
import { MAX_PULSES, PULSE_LIFE } from "./probe";
import { OWNER_SLOTS } from "./formations";

/** The activation ramp, sampled from six uniform colours (ACT_STOPS) — never hard-coded here. */
const RAMP = /* glsl */ `
  uniform vec3 uStops[6];
  vec3 ramp(float t) {
    float x = clamp(t, 0.0, 1.0) * 5.0;
    int i = int(min(floor(x), 4.0));
    return mix(uStops[i], uStops[i + 1], x - float(i));
  }
`;

/**
 * Neurons. Each point blends between two formations (aPosA → aPosB by uMix)
 * and takes its activation from whichever layer is near: search relevance at
 * L0, the project head at L2, the forward-pass sweep at L3, the winning bar at
 * L6 — plus the probe and its pulses everywhere. Activation picks both the
 * colour on the ramp and the point size.
 */
export const NEURON_VERT = /* glsl */ `
  ${RAMP}
  uniform float uTime;
  uniform float uMix;
  uniform float uSize;
  uniform float uScale;
  uniform float uFade;
  uniform float uDim;
  uniform float uTokens;
  uniform float uAttn;
  uniform float uInfer;
  uniform float uOut;
  uniform float uHead;
  uniform float uRel[${OWNER_SLOTS}];
  uniform vec3 uProbe;
  uniform float uProbeOn;
  uniform vec4 uPulses[${MAX_PULSES}];
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute float aOwner;
  attribute float aSeed;
  attribute float aHead;
  attribute float aWave;
  attribute float aBar;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = mix(aPosA, aPosB, uMix);
    p += 0.025 * vec3(
      sin(uTime * 0.4 + aSeed * 40.0),
      cos(uTime * 0.33 + aSeed * 31.0),
      sin(uTime * 0.27 + aSeed * 17.0)
    );

    float act = uRel[int(aOwner + 0.5)] * uTokens;
    act = max(act, step(abs(aHead - uHead), 0.5) * 0.6 * uAttn);
    float sweep = fract(uTime * 0.18);
    act = max(act, exp(-pow((aWave - sweep) * 9.0, 2.0)) * 0.85 * uInfer);
    act = max(act, step(abs(aBar), 0.5) * 0.75 * uOut);
    act = max(act, uProbeOn * (1.0 - smoothstep(0.0, 1.6, distance(p.xy, uProbe.xy))));
    for (int k = 0; k < ${MAX_PULSES}; k++) {
      vec4 pulse = uPulses[k];
      if (pulse.w >= 0.0) {
        float age = uTime - pulse.w;
        float ring = 1.0 - smoothstep(0.0, 0.35, abs(distance(p.xy, pulse.xy) - age * 3.2));
        act = max(act, ring * max(0.0, 1.0 - age / ${PULSE_LIFE.toFixed(1)}) * 0.8);
      }
    }
    act = clamp(act, 0.0, 1.0);

    vColor = ramp(0.12 + act * 0.88);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uScale * (1.0 + act * 1.6) / -mv.z;
    float depth = 1.0 - smoothstep(6.0, 24.0, -mv.z);
    vAlpha = (0.2 + act * 0.8) * depth * uFade * uDim;
  }
`;

/** Square points with a soft edge: instrument pixels, not glowing orbs. */
export const NEURON_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = abs(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.7, 1.0, max(c.x, c.y));
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`;

/** Inference edges: faint until the forward-pass sweep runs along them. */
export const EDGE_VERT = /* glsl */ `
  ${RAMP}
  uniform float uTime;
  uniform float uAlpha;
  attribute float aWave;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float hot = exp(-pow((aWave - fract(uTime * 0.18)) * 9.0, 2.0));
    vColor = ramp(0.15 + hot * 0.75);
    vAlpha = (0.06 + hot * 0.45) * uAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const EDGE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
    #include <colorspace_fragment>
  }
`;
```

- [ ] **Step 2: The network** — create `src/world/Network.jsx`:

```jsx
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { index } from "../retrieval/search";
import { layoutPassages } from "../retrieval/layout";
import { layers, nextActions } from "../site.config";
import { frame, worldStore } from "../state/worldStore";
import { ACT_STOPS } from "../fx/activation";
import { FORMATION_FOR_LAYER, OWNER_SLOTS, buildEdges, buildFormations } from "./formations";
import { easeStation, layerIndexAt, stationY } from "./cameraPath";
import { MAX_PULSES, PULSE_LIFE, createPulseRing } from "./probe";
import { EDGE_FRAG, EDGE_VERT, NEURON_FRAG, NEURON_VERT } from "./shaders";

/**
 * Additive light that leaves the canvas's alpha alone. The canvas is
 * transparent so the page's grid shows through, and plain additive blending
 * also accumulates alpha — which would turn a dim stroke into a dark mark.
 */
const LIGHT = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

const COUNT = layers.length;
const at = (code) => layers.findIndex((l) => l.layer === code);
const SPECIAL = { tokens: at("L0"), attn: at("L2"), infer: at("L3"), sys: at("SYS"), out: at("L6") };
/** How close the eased station is to layer i: 1 on it, 0 a whole layer away. */
const near = (e, i) => Math.max(0, 1 - Math.abs(e - i));

/**
 * The network: one point cloud that morphs between formations as the station
 * moves, and the inference edges. Everything per frame is a uniform write or
 * an attribute swap — the seven formations are uploaded once, and moving from
 * one layer to the next only re-points `aPosA`/`aPosB` at different buffers.
 */
export default function Network({ count, reduced }) {
  const group = useRef(null);
  const camera = useThree((s) => s.camera);

  const scene = useMemo(() => {
    const layout = layoutPassages(index);
    const f = buildFormations(count, {
      layout: { n: index.N, positions: layout.positions },
      softmax: nextActions.map((a) => a.p),
    });
    const edges = buildEdges(f.nodes);
    const pulses = createPulseRing(MAX_PULSES);
    const stops = ACT_STOPS.map((hex) => new THREE.Color(hex));

    const attrs = Object.fromEntries(
      Object.entries(f.positions).map(([key, array]) => [key, new THREE.BufferAttribute(array, 3)]),
    );
    const geometry = new THREE.BufferGeometry();
    // three wants a `position` for bounds; the shader reads aPosA/aPosB.
    geometry.setAttribute("position", attrs.tokens);
    geometry.setAttribute("aPosA", attrs.tokens);
    geometry.setAttribute("aPosB", attrs.embedding);
    geometry.setAttribute("aOwner", new THREE.BufferAttribute(f.owner, 1));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(f.seeds, 1));
    geometry.setAttribute("aHead", new THREE.BufferAttribute(f.head, 1));
    geometry.setAttribute("aWave", new THREE.BufferAttribute(f.wave, 1));
    geometry.setAttribute("aBar", new THREE.BufferAttribute(f.bar, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: NEURON_VERT,
      fragmentShader: NEURON_FRAG,
      transparent: true,
      depthWrite: false,
      ...LIGHT,
      uniforms: {
        uTime: { value: 0 },
        uMix: { value: 0 },
        uSize: { value: 0.035 },
        uScale: { value: 1 },
        uFade: { value: 1 },
        uDim: { value: 1 },
        uTokens: { value: 1 },
        uAttn: { value: 0 },
        uInfer: { value: 0 },
        uOut: { value: 0 },
        uHead: { value: 0 },
        uRel: { value: new Float32Array(OWNER_SLOTS) },
        uProbe: { value: new THREE.Vector3(99, 99, 0) },
        uProbeOn: { value: 0 },
        uPulses: { value: pulses.data },
        uStops: { value: stops },
      },
    });
    const points = new THREE.Points(geometry, material);
    // Morphing points can be anywhere; never let three cull the cloud.
    points.frustumCulled = false;

    const edgeGeometry = new THREE.BufferGeometry();
    edgeGeometry.setAttribute("position", new THREE.BufferAttribute(edges.positions, 3));
    edgeGeometry.setAttribute("aWave", new THREE.BufferAttribute(edges.wave, 1));
    const edgeMaterial = new THREE.ShaderMaterial({
      vertexShader: EDGE_VERT,
      fragmentShader: EDGE_FRAG,
      transparent: true,
      depthWrite: false,
      ...LIGHT,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uStops: { value: stops } },
    });
    const lines = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    lines.frustumCulled = false;

    return { points, lines, attrs, pulses, target: new Float32Array(OWNER_SLOTS) };
  }, [count]);

  useEffect(
    () => () => {
      scene.points.geometry.dispose();
      scene.points.material.dispose();
      scene.lines.geometry.dispose();
      scene.lines.material.dispose();
    },
    [scene],
  );

  const state = useRef({ pair: [-1, -1], fadeFrom: 0, clock: 0, scores: undefined });
  const tools = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      ndc: new THREE.Vector2(),
      hit: new THREE.Vector3(),
    }),
    [],
  );

  /** Where an NDC pointer meets the plane z = 0, in the network's local space. */
  const project = (x, y) => {
    tools.ndc.set(x, y);
    tools.raycaster.setFromCamera(tools.ndc, camera);
    if (!tools.raycaster.ray.intersectPlane(tools.plane, tools.hit)) return null;
    return group.current.worldToLocal(tools.hit);
  };

  useFrame((three, dt) => {
    const { points, lines, attrs, pulses, target } = scene;
    const u = points.material.uniforms;
    const s = state.current;

    if (!reduced) s.clock += dt;
    u.uTime.value = s.clock;
    lines.material.uniforms.uTime.value = s.clock;

    // Where on the descent we are. Under reduced motion the world jumps to the
    // nearest whole layer and fades in there instead of flying.
    const station = reduced ? Math.round(frame.station) : easeStation(frame.station, COUNT);
    group.current.position.y = stationY(station);

    const i = layerIndexAt(station, COUNT);
    const j = Math.min(i + 1, COUNT - 1);
    if (s.pair[0] !== i || s.pair[1] !== j) {
      s.pair = [i, j];
      points.geometry.setAttribute("aPosA", attrs[FORMATION_FOR_LAYER[layers[i].layer]]);
      points.geometry.setAttribute("aPosB", attrs[FORMATION_FOR_LAYER[layers[j].layer]]);
      s.fadeFrom = three.clock.elapsedTime;
    }
    u.uMix.value = reduced ? 0 : station - i;
    u.uFade.value = reduced ? Math.min(1, (three.clock.elapsedTime - s.fadeFrom) / 0.5) : 1;

    u.uTokens.value = near(station, SPECIAL.tokens);
    u.uAttn.value = near(station, SPECIAL.attn);
    u.uInfer.value = near(station, SPECIAL.infer);
    u.uOut.value = near(station, SPECIAL.out);
    u.uDim.value = 1 - 0.6 * near(station, SPECIAL.sys);
    lines.material.uniforms.uAlpha.value = u.uInfer.value * u.uFade.value;

    // Search relevance eases in rather than snapping.
    const { scores, head } = worldStore.get();
    if (scores !== s.scores) {
      s.scores = scores;
      target.fill(0);
      if (scores) target.set(scores.subarray(0, OWNER_SLOTS - 1));
    }
    const rel = u.uRel.value;
    const k = reduced ? 1 : Math.min(1, dt * 6);
    for (let n = 0; n < OWNER_SLOTS; n++) rel[n] += (target[n] - rel[n]) * k;
    u.uHead.value = head;

    // The probe: a soft light under the pointer, and pulses where it moved or tapped.
    const pointer = frame.pointer;
    const want = pointer.active && !reduced ? 1 : 0;
    u.uProbeOn.value += (want - u.uProbeOn.value) * Math.min(1, dt * 5);
    if (want) {
      const p = project(pointer.x, pointer.y);
      if (p) u.uProbe.value.copy(p);
    }
    while (frame.pulses.length) {
      const q = frame.pulses.shift();
      if (reduced) continue;
      const p = project(q.x, q.y);
      if (p) pulses.push(p.x, p.y, p.z, s.clock);
    }
    pulses.expire(s.clock, PULSE_LIFE);

    u.uScale.value =
      (three.size.height * three.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  });

  return (
    <group ref={group}>
      <primitive object={scene.points} />
      <primitive object={scene.lines} />
    </group>
  );
}
```

- [ ] **Step 3: The gates** — create `src/world/Gates.jsx`:

```jsx
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { layers } from "../site.config";
import { stationY } from "./cameraPath";

/**
 * The floors between layers: a hairline grid halfway between each pair of
 * stations. They never move — the camera descends through them, and that is
 * what makes the scroll read as a descent.
 */
export default function Gates() {
  const lines = useMemo(() => {
    const points = [];
    for (let b = 0; b < layers.length - 1; b++) {
      const y = stationY(b + 0.5);
      for (let x = -12; x <= 12; x += 1.5) points.push(x, y, -10, x, y, 6);
      for (let z = -10; z <= 6; z += 1.5) points.push(-12, y, z, 12, y, z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    const material = new THREE.LineBasicMaterial({
      color: "#263024",
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    return new THREE.LineSegments(geometry, material);
  }, []);

  useEffect(
    () => () => {
      lines.geometry.dispose();
      lines.material.dispose();
    },
    [lines],
  );

  return <primitive object={lines} />;
}
```

- [ ] **Step 4: The canvas** — create `src/world/World.jsx`:

```jsx
import { useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { layers } from "../site.config";
import { frame } from "../state/worldStore";
import { cameraAt } from "./cameraPath";
import { isLowTier, neuronCount } from "./tier";
import Network from "./Network";
import Gates from "./Gates";

/** Eases the camera toward its place on the path. Under reduced motion it cuts instead of flying. */
function Rig({ low, reduced }) {
  const camera = useThree((s) => s.camera);
  const [look] = useState(() => new THREE.Vector3(0, -0.4, 0));

  useFrame((_, dt) => {
    const s = reduced ? Math.round(frame.station) : frame.station;
    const { position, lookAt } = cameraAt(s, { count: layers.length, low });
    const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
    camera.position.x += (position[0] - camera.position.x) * k;
    camera.position.y += (position[1] - camera.position.y) * k;
    camera.position.z += (position[2] - camera.position.z) * k;
    look.x += (lookAt[0] - look.x) * k;
    look.y += (lookAt[1] - look.y) * k;
    look.z += (lookAt[2] - look.z) * k;
    camera.lookAt(look);
  });

  return null;
}

/**
 * The one 3D world: a fixed, transparent canvas behind the whole page. The
 * fog takes far lines back to the page's own black. The render loop stops
 * while the tab is hidden.
 */
export default function World() {
  const reduced = Boolean(useReducedMotion());
  const [low] = useState(() => isLowTier());
  const [hidden, setHidden] = useState(() => document.hidden);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  return (
    <div aria-hidden="true" className="world-in pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={hidden ? "never" : "always"}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 45, near: 0.1, far: 80, position: [0, 0.6, 9] }}
      >
        <fog attach="fog" args={["#050705", 6, 24]} />
        <Rig low={low} reduced={reduced} />
        <Gates />
        <Network count={neuronCount(low)} reduced={reduced} />
      </Canvas>
    </div>
  );
}
```

- [ ] **Step 5: Load it after first paint** — create `src/world/LazyWorld.jsx`:

```jsx
import { lazy, Suspense, useEffect, useState } from "react";
import { hasWebGL } from "./tier";

const World = lazy(() => import("./World"));

/**
 * Mounts the world once the browser is idle after first paint, so the page's
 * text is readable before three.js is even downloaded. Without WebGL it never
 * mounts and the page's hairline grid is the whole background.
 */
export default function LazyWorld() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) return;
    const go = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(go, 200);
    return () => clearTimeout(timer);
  }, []);

  return ready ? (
    <Suspense fallback={null}>
      <World />
    </Suspense>
  ) : null;
}
```

- [ ] **Step 6: Fade it in** — append to `src/index.css`:

```css
@layer components {
  .world-in {
    animation: world-in 1.2s ease-out both;
  }
  @keyframes world-in {
    from {
      opacity: 0;
    }
  }
}
```

- [ ] **Step 7: Let the world's render loop mutate** — in `eslint.config.js`, change the override's `files` from `['src/components/hero/**/*.jsx']` to `['src/world/**/*.jsx']` (same rule, `'react-hooks/immutability': 'off'`). The comment above it still applies word for word.

- [ ] **Step 8: Wire it in** — in `src/App.jsx`:
  - Replace `import Ambient from "./fx/Ambient";` with `import LazyWorld from "./world/LazyWorld";`.
  - Replace `<Ambient />` with `<LazyWorld />`.
  - Change `<main>` to `<main className="relative z-10">`.

- [ ] **Step 9: Take the old scene out of the hero** — in `src/components/Hero.jsx`:
  - Change the first import to `import { useCallback, useEffect, useMemo, useRef, useState } from "react";`.
  - Change the motion import to `import { AnimatePresence, motion, useReducedMotion } from "motion/react";`.
  - Delete the `const LatentSpace = lazy(...)` line, the `hasWebGL` function and the `SceneFallback` component.
  - In `Hero()`, delete these four lines:
    - `const sectionRef = useRef(null);`
    - `const labelRefs = useRef([]);`
    - `const inView = useInView(sectionRef, { amount: 0.1 });`
    - `const [webgl] = useState(hasWebGL);`
  - Remove `ref={sectionRef}` from the `<section>`.
  - Delete the JSX block that starts with the comment `{/* The scene is pinned to one screen's height` and ends with the closing `</div>` of `<div className="absolute inset-x-0 top-0 h-[100svh]">`. That block contains the `<Suspense>`, `<LatentSpace>` and the label slots. Keep both scrim `<div>`s that follow it.
  - Hand the search scores to the world in place of the old scene. Add `import { worldStore } from "../state/worldStore";`, and directly after the `const typed = useMemo(...)` line add:

```jsx
  // The world lights the passages that scored.
  useEffect(() => {
    worldStore.set({ scores: result ? result.relevance : null });
  }, [result]);
```

  Then delete the retired files:

```bash
git rm src/components/hero/LatentSpace.jsx src/fx/Ambient.jsx
grep -n "LatentSpace\|labelRefs\|webgl\|SceneFallback\|sectionRef" src/components/Hero.jsx
```

Expected: the grep prints nothing.

- [ ] **Step 10: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all tests PASS. The build lists a separate `World-*.js` chunk, and the main `index-*.js` chunk no longer contains three.js (check that its gzip size has dropped from 135 kB or stayed close).

- [ ] **Step 11: Look at it** — reload http://localhost:5199 at 1440×900 and wait 3 s. Take a screenshot, then read the console messages. Expected:
  - Lime square points cluster on the right half behind the hero copy, over the faint grid.
  - Typing `on-prem` into the hero search brightens several clusters.
  - No console errors (a WebGL "GPU stall" performance warning is acceptable).
  - Scrolling does nothing to the world yet. That's expected: `frame.station` stays 0 until Task 9.

- [ ] **Step 12: Commit**

```bash
git add -A src/world src/App.jsx src/components/Hero.jsx eslint.config.js src/index.css src/components/hero src/fx
git commit -m "One fixed 3D world: morphing network, inference edges, layer gates" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Scroll director — Lenis, GSAP ScrollTrigger, layer tracking

**Files:**
- Create: `src/fx/scroll.js`, `src/fx/ScrollDirector.jsx`
- Modify: `src/App.jsx`
- Delete: `src/fx/SmoothScroll.jsx`

**Interfaces:**
- Consumes: `layers` (Task 2); `frame`, `worldStore` (Task 2).
- Produces:
  - `HUD_OFFSET = 72`; `setLenis(instance | null)`; `scrollToHash(hash) → boolean`.
  - `<ScrollDirector>{children}</ScrollDirector>`, which writes:
    - `frame.station`: continuous, 0 at the top and 7 at the contact section;
    - `worldStore.layer`.
  - Scroll is locked while `boot === "running"` or `consoleOpen`.

- [ ] **Step 1: The scroll helper** — create `src/fx/scroll.js`:

```js
/** Clearance for the fixed HUD when an anchor lands. */
export const HUD_OFFSET = 72;

let lenis = null;

/** ScrollDirector registers its Lenis here (or null), so anything can scroll the page the same way. */
export function setLenis(instance) {
  lenis = instance;
}

/**
 * Scrolls to an in-page anchor the way clicking it would: through Lenis when it
 * is running, clear of the HUD. Returns false for anything that is not a plain
 * `#id` on this page.
 */
export function scrollToHash(hash) {
  if (!/^#[\w-]+$/.test(hash ?? "")) return false;
  const target = hash === "#top" ? 0 : document.querySelector(hash);
  if (target == null) return false;
  if (lenis) {
    lenis.scrollTo(target, { offset: hash === "#top" ? 0 : -HUD_OFFSET });
  } else {
    const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY - HUD_OFFSET;
    window.scrollTo({ top });
  }
  return true;
}
```

- [ ] **Step 2: The director** — create `src/fx/ScrollDirector.jsx`:

```jsx
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { layers } from "../site.config";
import { frame, worldStore } from "../state/worldStore";
import { scrollToHash, setLenis } from "./scroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Owns scrolling.
 *
 * Lenis smooths it (never under reduced motion) and runs on GSAP's ticker, so
 * ScrollTrigger and Lenis agree on every frame. One ScrollTrigger per layer —
 * from its first section reaching the middle of the screen to the next
 * layer's doing the same — turns the scroll position into the world's
 * continuous `station` (written to `frame`, never React) and the current
 * `layer` (written to the store, which the HUD renders). Scrolling locks while
 * the boot runs or the console is open. In-page links route through here.
 */
export default function ScrollDirector({ children }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const lenis = reduced ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.6 });
    setLenis(lenis);
    lenis?.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const triggers = layers.map((layer, i) => {
      const start = document.getElementById(layer.id);
      const next = layers[i + 1] ? document.getElementById(layers[i + 1].id) : null;
      if (!start) return null;
      return ScrollTrigger.create({
        trigger: start,
        start: i === 0 ? "top top" : "top center",
        ...(next ? { endTrigger: next, end: "top center" } : { end: "max" }),
        onUpdate: (self) => {
          frame.station = i + self.progress;
        },
        onToggle: (self) => {
          if (self.isActive) worldStore.set({ layer: layer.layer });
        },
      });
    });

    // A reload can restore any scroll position: read it once directly.
    const sync = () => {
      ScrollTrigger.refresh();
      triggers.forEach((trigger, i) => {
        if (!trigger?.isActive) return;
        frame.station = i + trigger.progress;
        worldStore.set({ layer: layers[i].layer });
      });
    };
    sync();
    document.fonts?.ready.then(sync);

    const lock = () => {
      const { boot, consoleOpen } = worldStore.get();
      const locked = boot === "running" || consoleOpen;
      document.documentElement.style.overflow = locked ? "hidden" : "";
      if (!lenis) return;
      if (locked) lenis.stop();
      else lenis.start();
    };
    lock();
    const unsubscribe = worldStore.subscribe(lock);

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const anchor = event.target.closest?.('a[href^="#"]');
      if (anchor && scrollToHash(anchor.getAttribute("href"))) event.preventDefault();
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      unsubscribe();
      triggers.forEach((trigger) => trigger?.kill());
      gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
      document.documentElement.style.overflow = "";
    };
  }, [reduced]);

  return children;
}
```

- [ ] **Step 3: Swap it in** — in `src/App.jsx`:
  - Replace `import SmoothScroll from "./fx/SmoothScroll";` with `import ScrollDirector from "./fx/ScrollDirector";`.
  - Replace the `<SmoothScroll>` / `</SmoothScroll>` tags with `<ScrollDirector>` / `</ScrollDirector>`.

  Then delete the retired file:

```bash
git rm src/fx/SmoothScroll.jsx
```

- [ ] **Step 4: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS; main chunk gzip ≤ 165 kB (GSAP + ScrollTrigger add about 45 kB raw).

- [ ] **Step 5: Verify the layer map in the browser** — reload http://localhost:5199 at 1440×900. For each id in `top stats work pipeline experience skills credentials approach contact`:
  1. Run `document.getElementById(id).scrollIntoView({ block: "center" })` through `browser_evaluate`, then wait 1.5 s.
  2. Evaluate `[window.__world.store.get().layer, window.__world.frame.station.toFixed(2)]`.

  Expected layers, in order: `L0 L1 L2 L3 L4 L5 L5 SYS L6`. Stations should rise through roughly 0 → 7, and the HUD readout should match each layer.

  Then screenshot at `pipeline` and at `contact`. Expected:
  - The camera has descended: gate grids are visible above and below.
  - The network is in the dense layered formation at Pipeline, with edges lit by a sweep.
  - At Contact it shows three bars.

  Finally, click a HUD link (`Experience`). Expected: smooth scroll that lands with the heading clear of the HUD.

- [ ] **Step 6: Commit**

```bash
git add -A src/fx src/App.jsx
git commit -m "Scroll director: Lenis on GSAP's ticker, one ScrollTrigger per layer" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 10: L0 — section heading and hero

**Files:**
- Modify (full rewrite): `src/components/SectionHeading.jsx`, `src/components/Hero.jsx`, `src/components/hero/AskConsole.jsx`, `src/components/hero/Results.jsx`
- Modify: `src/index.css` (pause hero entrance while booting)

**Interfaces:**
- Consumes:
  - From earlier tasks: `Decode`, `StreamText` (Task 4); `Panel` (Task 3); `actCss`, `actBar` (Task 1); `kickerFor` (Task 2); `useWorld`, `worldStore` (Task 2).
  - Existing: `search(query) → { relevance: Float32Array, hits, matches, total, ms, query, expanded }`, `tokenize`, `markTerms`, `excerpt`, `readQuery`, `index`.
- Produces: `<SectionHeading id title summary? />` — the kicker comes from `kickerFor(id)`. Every later section task passes `id`.

- [ ] **Step 1: SectionHeading** — replace `src/components/SectionHeading.jsx`:

```jsx
import Decode from "../fx/Decode";
import StreamText from "../fx/StreamText";
import { kickerFor } from "../site.config";

/**
 * Every section opens the same way: the layer it belongs to as a mono kicker,
 * the title decoding into place, and one line of framing that streams in like
 * model output. The kicker comes from the same list as the HUD, so the two
 * cannot disagree.
 */
export default function SectionHeading({ id, title, summary }) {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <p className="kicker mb-5">{kickerFor(id)}</p>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
        <Decode as="h2" text={title} className="max-w-[16ch] text-section font-semibold text-fg" />
        {summary && <StreamText text={summary} meta className="max-w-[40ch] text-mid md:pb-2" />}
      </div>
      <div aria-hidden="true" className="mt-10 h-px bg-gradient-to-r from-line-2 via-line to-transparent" />
    </div>
  );
}
```

- [ ] **Step 2: AskConsole** — replace `src/components/hero/AskConsole.jsx`:

```jsx
import { X } from "lucide-react";
import { index } from "../../retrieval/search";

function formatMs(ms) {
  // Browsers coarsen the clock to 0.1 ms, which this search is usually under.
  return ms < 0.1 ? "<0.1 ms" : `${ms.toFixed(1)} ms`;
}

/** The input layer's prompt, and the questions it suggests when it is empty. */
export default function AskConsole({ value, result, suggestions, inputRef, onChange, onPick, onClear }) {
  const status = !result
    ? `${index.N} passages`
    : result.matches
      ? `${result.matches} matched · ${formatMs(result.ms)}`
      : "no match";

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="ask" className="mb-2.5 block text-sm text-dim">
          Ask about my work. Search runs on this page, in your browser.
        </label>
        <div className="panel flex items-center gap-3 bg-panel/85 px-4 py-3.5 transition-colors focus-within:border-signal/70">
          <span aria-hidden="true" className="panel-ck" />
          <span aria-hidden="true" className="shrink-0 font-mono text-sm text-signal">
            &gt;
          </span>
          <input
            ref={inputRef}
            id="ask"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onClear()}
            placeholder="What runs on-prem?"
            className="min-w-0 flex-1 bg-transparent font-mono text-[0.95rem] text-fg outline-none placeholder:text-dim focus-visible:outline-none"
          />
          <span className="hidden shrink-0 label-mono text-dim tabular-nums sm:inline">{status}</span>
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear the search"
              className="-mr-1 shrink-0 p-1 text-dim transition-colors hover:text-fg"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 label-mono text-dim">Try</span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onPick(suggestion)}
            className={`chip transition-colors ${value === suggestion ? "chip-hot" : "hover:border-rule hover:text-fg"}`}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Results** — replace `src/components/hero/Results.jsx`:

```jsx
import { motion, useReducedMotion } from "motion/react";
import Panel from "../../fx/Panel";
import { excerpt, markTerms, readQuery } from "../../retrieval/search";
import { actBar, actCss } from "../../fx/activation";

const EASE = [0.16, 1, 0.3, 1];
const SHOWN_EXPANSIONS = 6;

/**
 * How the query was read. Each word is set at a weight proportional to its IDF
 * — the rarer, and so the more telling, a term is in this corpus, the heavier
 * and hotter it reads. Stopwords stay light; a word the index has never seen
 * is struck through.
 */
function QueryReadout({ query }) {
  return (
    <p className="text-[1.05rem] leading-snug text-fg" aria-label={`Query: ${query}`}>
      {readQuery(query).map((part, i) => {
        if (part.space) return <span key={i}>{part.text}</span>;
        if (part.kind === "term") {
          return (
            <span
              key={i}
              style={{ fontWeight: Math.round(380 + part.weight * 420), color: actCss(0.35 + part.weight * 0.65) }}
            >
              {part.text}
            </span>
          );
        }
        return (
          <span
            key={i}
            className={`font-light text-dim ${part.kind === "unknown" ? "line-through decoration-rule" : ""}`}
          >
            {part.text}
          </span>
        );
      })}
    </p>
  );
}

function Hit({ hit, rank, delay }) {
  const reduced = useReducedMotion();
  const { passage, relevance, matched } = hit;
  const runs = markTerms(excerpt(passage.text, matched), matched);

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
      className="grid grid-cols-[1.75rem_1fr] gap-x-3 border-t border-line py-4 first:border-t-0 first:pt-1"
    >
      <span className="pt-px font-mono text-lg leading-none font-semibold tabular-nums" style={{ color: actCss(relevance) }}>
        {String(rank).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <p className="truncate text-[0.95rem] font-semibold text-fg">{passage.source}</p>
          <span className="shrink-0 font-mono text-xs text-dim tabular-nums">{relevance.toFixed(2)}</span>
        </div>
        <p className="mt-0.5 truncate label-mono text-dim">{passage.facet}</p>
        <span className="mt-2.5 block h-[3px] w-full overflow-hidden bg-line">
          <motion.span
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: delay + 0.1, ease: EASE }}
            className="block h-full origin-left"
            style={{ width: `${relevance * 100}%`, ...actBar(relevance) }}
          />
        </span>
        <p className="mt-3 text-sm leading-relaxed text-mid">
          {runs.map((run, i) =>
            run.hit ? (
              <mark key={i} className="hit bg-transparent">
                {run.text}
              </mark>
            ) : (
              <span key={i}>{run.text}</span>
            ),
          )}
        </p>
        <a href={passage.href} className="mt-2 inline-block label-mono text-signal hover:underline">
          Go to source →
        </a>
      </div>
    </motion.li>
  );
}

/**
 * The answer to whatever is in the search box: what the query was read as,
 * what it was expanded to, and the passages that came back, best first.
 * Retrieved, never generated — the footnote says so in as many words.
 */
export default function Results({ result, suggestions, onPick }) {
  if (!result) return null;

  if (!result.matches) {
    return (
      <Panel label="retrieved · bm25" meta="no match" className="bg-panel/90 p-5">
        <QueryReadout query={result.query} />
        <p className="mt-3 text-sm leading-relaxed text-mid">
          Nothing on this page matches that. Struck-through words are not in the index. Try a tool name, or
          one of these:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => onPick(s)} className="chip hover:border-rule hover:text-fg">
              {s}
            </button>
          ))}
        </div>
      </Panel>
    );
  }

  const expansions = result.expanded.slice(0, SHOWN_EXPANSIONS);

  return (
    <Panel
      as="section"
      aria-label="Search results"
      label="retrieved · bm25"
      meta={`${result.matches}/${result.total} passages`}
      className="bg-panel/90 p-5 md:p-6"
    >
      <QueryReadout query={result.query} />
      {expansions.length > 0 && (
        <p className="mt-2 text-xs leading-relaxed text-dim">
          Also searched for {expansions.join(", ")}
          {result.expanded.length > SHOWN_EXPANSIONS ? ", and more" : ""}
        </p>
      )}

      <ol className="mt-4">
        {result.hits.map((hit, i) => (
          <Hit key={hit.passage.id} hit={hit} rank={i + 1} delay={i * 0.07} />
        ))}
      </ol>

      <p className="mt-1 border-t border-line pt-3 text-xs leading-relaxed text-dim">
        Retrieved, not generated: BM25 over {result.total} passages from this page, ranked in your browser.
        The brighter a cluster in the network behind, the higher it scored.
      </p>
    </Panel>
  );
}
```

- [ ] **Step 4: Hero** — replace `src/components/Hero.jsx`:

```jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Magnetic from "../fx/Magnetic";
import AskConsole from "./hero/AskConsole";
import Results from "./hero/Results";
import { search, tokenize } from "../retrieval/search";
import { kickerFor, site } from "../site.config";
import { useWorld, worldStore } from "../state/worldStore";

/** Questions a hiring manager would actually ask. The first one plays itself. */
const SUGGESTIONS = ["What runs on-prem?", "How is RAG evaluated?", "LangGraph agents", "Measured results"];

const TYPE_MS = 38;
const DEMO_AFTER_MS = 2600;
const EASE = [0.16, 1, 0.3, 1];
/** The headline's closing words carry the signal: the claim the rest of the page has to back up. */
const ACCENT_WORDS = 3;

/**
 * L0, the input layer. The search box runs BM25 over every passage on the
 * page, and the network behind lights the passages that scored. On a wide
 * screen, if nobody has touched the box a few seconds after the boot, it types
 * the first suggestion itself — once per visit — so the idea explains itself.
 */
export default function Hero() {
  const inputRef = useRef(null);
  const typer = useRef(null);
  const touched = useRef(false);
  const reduced = Boolean(useReducedMotion());
  const booted = useWorld((s) => s.boot === "done");
  const [query, setQuery] = useState("");

  const result = useMemo(() => (query.trim().length >= 2 ? search(query) : null), [query]);
  const typed = useMemo(() => new Set(tokenize(query)), [query]);

  // The world lights the passages that scored.
  useEffect(() => {
    worldStore.set({ scores: result ? result.relevance : null });
  }, [result]);

  const stopTyping = () => clearInterval(typer.current);

  const typeOut = useCallback(
    (text) => {
      clearInterval(typer.current);
      if (reduced) {
        setQuery(text);
        return;
      }
      let i = 0;
      setQuery("");
      typer.current = setInterval(() => {
        i += 1;
        setQuery(text.slice(0, i));
        if (i >= text.length) clearInterval(typer.current);
      }, TYPE_MS);
    },
    [reduced],
  );

  const pick = (text) => {
    touched.current = true;
    typeOut(text);
  };

  const change = (text) => {
    touched.current = true;
    stopTyping();
    setQuery(text);
  };

  const clear = () => {
    stopTyping();
    setQuery("");
    inputRef.current?.focus();
  };

  // The self-typing demo: wide screens with a mouse only, after the boot, and
  // never under reduced motion.
  useEffect(() => {
    if (reduced || !booted) return;
    if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return;
    try {
      if (sessionStorage.getItem("hero-demo")) return;
    } catch {
      // Storage blocked — play it; worst case it plays once per page load.
    }
    const timer = setTimeout(() => {
      if (touched.current || window.scrollY > 120) return;
      try {
        sessionStorage.setItem("hero-demo", "1");
      } catch {
        // As above.
      }
      typeOut(SUGGESTIONS[0]);
    }, DEMO_AFTER_MS);
    return () => clearTimeout(timer);
  }, [reduced, booted, typeOut]);

  useEffect(() => () => clearInterval(typer.current), []);

  // One polite announcement per settled query, not one per keystroke.
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!result) return setAnnouncement("");
      setAnnouncement(
        result.matches
          ? `${result.matches} passages matched. Best match: ${result.hits[0].passage.source}, ${result.hits[0].passage.facet}.`
          : "No passages matched.",
      );
    }, 700);
    return () => clearTimeout(timer);
  }, [result]);

  const words = site.headline.split(" ");

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-20 md:pt-28">
      {/* Keeps the copy readable over the network; the world shows through on the right. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/70 via-void/50 to-void/90 md:bg-gradient-to-r md:from-void md:from-20% md:via-void/65 md:via-50% md:to-transparent md:to-75%"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void"
      />

      <div className="relative mx-auto w-full max-w-[1200px] px-6">
        <div className="max-w-[44rem]">
          <p className="hero-rise mb-6 flex flex-wrap items-center gap-x-4 gap-y-2" style={{ animationDelay: "0.05s" }}>
            <span className="live label-mono text-signal">Live</span>
            <span className="label-mono text-dim">{site.availability}</span>
          </p>
          <p className="hero-rise kicker mb-4" style={{ animationDelay: "0.1s" }}>
            {kickerFor("top")}
          </p>

          <h1 className="text-display font-semibold text-balance text-fg">
            {words.map((word, i) => {
              const hit = tokenize(word).some((t) => typed.has(t));
              const accent = i >= words.length - ACCENT_WORDS;
              return (
                <span key={`${word}-${i}`}>
                  <span
                    className={`denoise inline-block transition-[color,text-shadow] duration-500 ${
                      hit ? "word-hit" : accent ? "text-signal" : ""
                    }`}
                    style={{ animationDelay: `${0.15 + i * 0.06}s` }}
                  >
                    {word}
                  </span>
                  {i < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </h1>

          <div className="hero-rise mt-9" style={{ animationDelay: "0.8s" }}>
            <AskConsole
              value={query}
              result={result}
              suggestions={SUGGESTIONS}
              inputRef={inputRef}
              onChange={change}
              onPick={pick}
              onClear={clear}
            />
          </div>

          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          {/* The lede and the buttons give way to the answer, then come back
              when the box is cleared. */}
          <div className="hero-rise mt-7" style={{ animationDelay: "0.95s" }}>
            <AnimatePresence mode="wait" initial={false}>
              {result ? (
                <motion.div
                  key="results"
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <Results result={result} suggestions={SUGGESTIONS.slice(1)} onPick={pick} />
                </motion.div>
              ) : (
                <motion.div
                  key="intro"
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <p className="max-w-[36rem] text-lede text-mid">{site.lede}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Magnetic>
                      <a href="#work" className="btn-primary">
                        See the work →
                      </a>
                    </Magnetic>
                    <Magnetic>
                      <a href="#contact" className="btn-ghost">
                        Get in touch
                      </a>
                    </Magnetic>
                    {site.resumeUrl && (
                      <a
                        href={site.resumeUrl}
                        className="px-3 py-3 label-mono text-fg underline decoration-line-2 underline-offset-4 hover:decoration-signal"
                      >
                        Download résumé
                      </a>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Hold the entrance for the boot** — append to `src/index.css` (it has no effect until Task 18 sets `data-booting`):

```css
@layer components {
  /* Nothing in the hero animates underneath the boot and is already finished
     when it lifts: entrance animations wait while <html data-booting>. */
  [data-booting] .hero-rise,
  [data-booting] .denoise {
    animation-play-state: paused;
  }
}
```

- [ ] **Step 6: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 7: Look at it** — screenshot http://localhost:5199 at 1440×900 after 4 s. Expected:
  - The live line and the `// L0 · INPUT` kicker.
  - The headline in Geist 600, with "run in production." in lime.
  - A `>` prompt box with crop marks, and suggestion chips.
  - Lime "SEE THE WORK →" and ghost "GET IN TOUCH" buttons.
  - After about 3 s the demo types "What runs on-prem?". The results panel shows `RETRIEVED · BM25`, hits with lime ramp bars, and the matching clusters in the world brighten.
  - At 390×844 the copy stays readable over the network.
  - Scroll to Work: its heading shows `// L2 · ATTENTION`, the title decodes, and the summary streams in with a `GENERATING · N TOK/S` tag.

- [ ] **Step 8: Commit**

```bash
git add src/components/SectionHeading.jsx src/components/Hero.jsx src/components/hero src/index.css
git commit -m "L0: hero as the input layer; headings decode, summaries stream" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: L1 — stats as a tensor readout, tools as a token stream

**Files:**
- Modify (full rewrite): `src/components/Stats.jsx`, `src/components/Marquee.jsx`

**Interfaces:**
- Consumes: `Panel` (Task 3), `actBar` (Task 1), `tokenId` (Task 3), `kickerFor` (Task 2), existing `CountUp`, `Reveal`, `headlineStat`, `stats`, `tools`.

- [ ] **Step 1: Stats** — replace `src/components/Stats.jsx`:

```jsx
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Panel from "../fx/Panel";
import CountUp from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { headlineStat, stats } from "../content";
import { actBar } from "../fx/activation";
import { kickerFor } from "../site.config";

const EASE = [0.16, 1, 0.3, 1];

/**
 * The 0–100 track under the headline figure: where the number started, and
 * how much of the scale the improvement took back. Drawn on the absolute scale
 * rather than normalised, so the remaining five points read as the small gap
 * they are.
 */
function DeltaTrack({ from, to }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="mt-7">
      <div className="relative h-1.5 w-full overflow-hidden bg-line">
        <span className="absolute inset-y-0 left-0 bg-line-2" style={{ width: `${from}%` }} />
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="absolute inset-y-0 origin-left"
          style={{ left: `${from}%`, width: `${to - from}%`, ...actBar((to - from) / to), backgroundPosition: "right" }}
        />
      </div>
      <div className="mt-2.5 flex justify-between label-mono tabular-nums">
        <span className="text-dim">was {from}%</span>
        <span className="text-signal">now {to}%</span>
      </div>
    </div>
  );
}

/** L1: the page's figures as a tensor readout. The one with a harness behind it takes the big cell. */
export default function Stats() {
  return (
    <section id="stats" className="relative py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <p className="kicker mb-6">{kickerFor("stats")}</p>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
          <Reveal className="col-span-2 row-span-2 h-full">
            <Panel
              scan
              label="tensor · contextual_recall"
              meta="measured, not estimated"
              className="flex h-full flex-col justify-between bg-panel/85 p-6 md:p-9"
            >
              <div className="mt-6 md:mt-0">
                <p className="text-figure font-semibold text-signal glow-text tabular-nums">
                  <CountUp value={headlineStat.value} suffix={headlineStat.suffix ?? ""} />
                </p>
                <p className="mt-3 text-lede leading-snug text-fg">{headlineStat.label}</p>
                <DeltaTrack from={headlineStat.from} to={headlineStat.value} />
                <p className="mt-5 text-sm leading-relaxed text-mid">{headlineStat.note}</p>
              </div>
            </Panel>
          </Reveal>

          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={0.08 + i * 0.07} className="h-full">
              <Panel label={`dim[${i}]`} className="h-full bg-panel/85 p-5 md:p-6">
                <p className="text-[clamp(1.8rem,2.6vw,2.5rem)] leading-none font-semibold tracking-tight text-fg tabular-nums">
                  <CountUp
                    value={stat.value}
                    prefix={stat.prefix ?? ""}
                    suffix={stat.suffix ?? ""}
                    comma={Boolean(stat.comma)}
                  />
                </p>
                <p className="mt-3 text-sm leading-snug text-mid">{stat.label}</p>
              </Panel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Marquee** — replace `src/components/Marquee.jsx`:

```jsx
import { tools } from "../content";
import { tokenId } from "../fx/tokens";

/**
 * The toolchain as a token stream. The track holds two copies of the list, so
 * translating it by exactly half its width loops seamlessly — which is why the
 * spacing is a margin on every chip rather than a gap between them. Assistive
 * tech gets the list once, as text.
 */
export default function Marquee() {
  return (
    <div className="marquee relative border-y border-line bg-void/60 py-3">
      <p className="sr-only">Tools: {tools.join(", ")}.</p>
      <div aria-hidden="true" className="mask-x overflow-hidden">
        <div className="marquee-track flex w-max items-center">
          {[...tools, ...tools].map((tool, i) => (
            <span key={`${tool}-${i}`} className="chip mr-2 whitespace-nowrap">
              {tool}
              <sub>{tokenId(tool)}</sub>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 4: Look at it** — screenshot the stats band at 1440×900 and 390×844. Expected:
  - `// L1 · EMBEDDING`.
  - The big panel with crop marks and a scanline, `TENSOR · CONTEXTUAL_RECALL`, 95% in lime with glow, and a was/now track on the lime ramp.
  - Four `DIM[i]` panels.
  - The tool chips scroll with token ids.

- [ ] **Step 5: Commit**

```bash
git add src/components/Stats.jsx src/components/Marquee.jsx
git commit -m "L1: stats as a tensor readout, tools as a token stream" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: L2 — projects as attention heads

**Files:**
- Modify (full rewrite): `src/components/Work.jsx`, `src/components/ProjectCard.jsx`, `src/components/EvalPanel.jsx`, `src/components/FlowGlyph.jsx`, `src/components/Lightbox.jsx`
- Delete: `src/fx/Tilt.jsx`

**Interfaces:**
- Consumes:
  - From earlier tasks: `Panel`, `Decode`, `StreamText`, `actBar`, `worldStore` (sets `head`).
  - Existing: `CountUp`, `projects`, `projectAnchor`.
- Produces: `worldStore.head` — the index of the project card being read — which lights that quadrant of the attention lattice.

- [ ] **Step 1: Work** — replace `src/components/Work.jsx`:

```jsx
import { Fragment, useRef, useState } from "react";
import { useScroll } from "motion/react";
import SectionHeading from "./SectionHeading";
import ProjectCard from "./ProjectCard";
import Lightbox from "./Lightbox";
import { projects } from "../content";
import { projectAnchor } from "../retrieval/corpus";

/** L2: four projects, four attention heads. Cards deal over each other as you scroll. */
export default function Work() {
  const [zoomed, setZoomed] = useState(null);
  const deckRef = useRef(null);

  // One scroll subscription for the whole deck; each card reads its own slice.
  const { scrollYProgress } = useScroll({ target: deckRef, offset: ["start start", "end end"] });

  return (
    <section id="work" className="relative py-28 md:py-40">
      <SectionHeading
        id="work"
        title="Four systems, shipped"
        summary="Each one starts with the problem it solved and ends with what actually changed. Keep scrolling to deal through them."
      />

      <div ref={deckRef} className="mx-auto mt-14 max-w-[1200px] px-6">
        {projects.map((project, i) => (
          <Fragment key={project.id}>
            {/* The search links here. A marker in normal flow, because a sticky
                card's own position stops moving once it is pinned. */}
            <div id={projectAnchor(project)} aria-hidden="true" className="scroll-mt-24" />
            <ProjectCard
              project={project}
              index={i}
              total={projects.length}
              progress={scrollYProgress}
              onZoom={setZoomed}
            />
          </Fragment>
        ))}
      </div>

      <Lightbox
        image={zoomed?.diagram}
        alt={zoomed ? `${zoomed.title} architecture diagram` : ""}
        onClose={() => setZoomed(null)}
      />
    </section>
  );
}
```

- [ ] **Step 2: ProjectCard** — replace `src/components/ProjectCard.jsx`:

```jsx
import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion, useTransform } from "motion/react";
import { ExternalLink, Github } from "lucide-react";
import Panel from "../fx/Panel";
import CountUp from "../fx/CountUp";
import Decode from "../fx/Decode";
import StreamText from "../fx/StreamText";
import FlowGlyph from "./FlowGlyph";
import EvalPanel from "./EvalPanel";
import { worldStore } from "../state/worldStore";

const pad = (n) => String(n).padStart(2, "0");

function Paragraph({ label, text }) {
  return (
    <div>
      <p className="mb-1 label-mono text-dim">{`// ${label}`}</p>
      <StreamText text={text} className="text-sm leading-relaxed text-mid" />
    </div>
  );
}

/**
 * One card in the deck — one attention head.
 *
 * The cards are sticky siblings inside a single container, each pinned a few
 * pixels lower than the one before, so a card stays put while the next scrolls
 * up and covers it. Progress comes from the deck container, because a sticky
 * element's own rect stops moving. While a card is the one being read, its
 * head lights in the world's attention lattice.
 */
export default function ProjectCard({ project, index, total, progress, onZoom }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.3 });
  const last = index === total - 1;

  const from = index / total;
  const to = (index + 1) / total;
  const scale = useTransform(progress, [from, to], [1, 0.93]);
  const dim = useTransform(progress, [from, to], [0, 0.5]);
  const stacked = !reduced && !last;

  useEffect(() => {
    if (inView) worldStore.set({ head: index });
  }, [inView, index]);

  return (
    <motion.div
      ref={ref}
      style={{ top: reduced ? undefined : `calc(5.5rem + ${index * 12}px)`, scale: stacked ? scale : 1 }}
      className="mb-6 md:sticky"
    >
      <Panel
        label={
          <>
            head {pad(index + 1)} · <span className="text-signal">{project.id}</span>
          </>
        }
        meta={project.context}
        className="bg-panel p-6 md:p-10"
      >
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7 lg:col-span-6">
            {project.outcome.value != null ? (
              <p className="flex flex-wrap items-baseline gap-x-3">
                <CountUp
                  value={project.outcome.value}
                  suffix={project.outcome.unit ?? ""}
                  className="text-figure font-semibold text-signal glow-text tabular-nums"
                />
                <span className="text-lede text-fg">{project.outcome.label}</span>
              </p>
            ) : (
              <p className="text-title font-semibold text-balance text-fg">{project.outcome.label}</p>
            )}

            <Decode as="h3" text={project.title} className="mt-5 block text-xl font-semibold text-fg" />

            <div className="mt-5 space-y-4">
              <Paragraph label="the problem" text={project.problem} />
              <Paragraph label="what I built" text={project.built} />
              <Paragraph label="what changed" text={project.result} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-1.5">
              {project.tech.map((tech) => (
                <span key={tech} className="chip">
                  {tech}
                </span>
              ))}
            </div>

            {(project.demo || project.github) && (
              <div className="mt-5 flex flex-wrap gap-5">
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 label-mono text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
                  >
                    <ExternalLink size={13} />
                    Watch the demo
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 label-mono text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
                  >
                    <Github size={13} />
                    Read the code
                  </a>
                )}
              </div>
            )}
          </div>

          {/* The next card slides over the foot of this one, so anything that
              has to be seen belongs in this column — measured results first. */}
          <div className="flex flex-col gap-5 md:col-span-5 lg:col-span-6">
            {project.evals && <EvalPanel evals={project.evals} />}

            {project.diagram ? (
              <button
                type="button"
                onClick={() => onZoom(project)}
                data-cursor="Open"
                aria-label={`Open the ${project.title} architecture diagram`}
                className="block w-full overflow-hidden border border-line-2 bg-fg"
              >
                <img
                  src={project.diagram}
                  alt={`${project.title} architecture diagram`}
                  loading="lazy"
                  className="block w-full object-cover object-top md:max-h-[19rem]"
                />
              </button>
            ) : (
              <div className="flex flex-1 items-center justify-center border border-line bg-void/50 px-6 py-8">
                <FlowGlyph steps={project.flow ?? []} />
              </div>
            )}
          </div>
        </div>

        {stacked && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 bg-void"
          />
        )}
      </Panel>
    </motion.div>
  );
}
```

- [ ] **Step 3: EvalPanel** — replace `src/components/EvalPanel.jsx`:

```jsx
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Panel from "../fx/Panel";
import { actBar } from "../fx/activation";

const EASE = [0.16, 1, 0.3, 1];

/**
 * Bars on a fixed 0–100 scale rather than normalised to the larger value: the
 * gap between them is the point, and normalising would flatter it.
 */
function Bar({ label, value, unit, after, delay, lit }) {
  const reduced = useReducedMotion();
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 label-mono text-dim">{label}</span>
      <span className="relative h-1.5 flex-1 overflow-hidden bg-line">
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.1, delay, ease: EASE }}
          className={`absolute inset-y-0 left-0 origin-left ${after ? "shadow-[0_0_12px_rgb(204_255_61/0.45)]" : ""}`}
          style={{ width: `${value}%`, ...actBar(value / 100) }}
        />
      </span>
      <span className={`w-12 shrink-0 text-right font-mono text-sm tabular-nums ${after ? "font-semibold text-signal" : "text-mid"}`}>
        {value}
        {unit}
      </span>
    </div>
  );
}

/**
 * The measured-results readout. Only one project carries `evals`, and that is
 * deliberate: it is the single claim on the page with a harness behind it.
 */
export default function EvalPanel({ evals }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const lit = inView || reduced;

  return (
    <Panel
      ref={ref}
      label={<span className="text-signal">measured, not estimated</span>}
      meta={evals.harness}
      className="bg-void/60 p-5 md:p-6"
    >
      <div className="space-y-5">
        {evals.metrics.map((metric, i) => (
          <div key={metric.name}>
            <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm font-medium text-fg">{metric.name}</span>
              <span className="chip chip-hot px-1.5 py-0.5 tabular-nums">
                +{metric.after - metric.before}
                {metric.unit}
              </span>
            </div>
            <div className="space-y-2">
              <Bar label="Before" value={metric.before} unit={metric.unit} delay={0.1 + i * 0.12} lit={lit} />
              <Bar label="After" value={metric.after} unit={metric.unit} after delay={0.25 + i * 0.12} lit={lit} />
            </div>
          </div>
        ))}
      </div>

      {evals.also?.length > 0 && (
        <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-dim">
          Also scored on every golden: <span className="text-mid">{evals.also.join(" · ")}</span>
        </p>
      )}
    </Panel>
  );
}
```

- [ ] **Step 4: FlowGlyph** — replace `src/components/FlowGlyph.jsx`:

```jsx
/**
 * Stands in for an architecture diagram on the projects without one.
 *
 * Each connector is drawn by its own step, from that step's node to the next,
 * so the line can never drift out of alignment with the nodes. The travelling
 * pulse hangs off the first step and is given the full rail: with uniform
 * rows, one row plus one gap is the distance between two node centres.
 */
export default function FlowGlyph({ steps }) {
  const segments = Math.max(steps.length - 1, 0);

  return (
    <ol className="relative space-y-7">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step} className="relative flex items-center gap-4">
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-[5px] h-[calc(100%+1.75rem)] w-px bg-gradient-to-b from-signal/45 to-line-2"
              />
            )}

            {i === 0 && segments > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-[5px] z-10 w-px"
                style={{ height: `calc((100% + 1.75rem) * ${segments})` }}
              >
                <span className="flow-pulse absolute -left-[3px] size-[7px] -translate-y-1/2 bg-signal shadow-[0_0_10px_var(--color-signal)]" />
              </span>
            )}

            <span
              className={`relative size-[11px] shrink-0 border ${
                last ? "border-signal bg-signal/25" : "border-line-2 bg-panel"
              }`}
            />
            <span className="font-mono text-sm text-fg">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
```

- [ ] **Step 5: Lightbox** — in `src/components/Lightbox.jsx`, make these three replacements and leave everything else alone:
  - On the backdrop, replace `bg-ink/95` with `bg-void/95`.
  - On the close button, replace the class string `"absolute top-4 right-4 rounded-sm border border-slate bg-deep p-2 text-mist transition-colors hover:border-haze md:top-6 md:right-6"` with `"absolute top-4 right-4 border border-line-2 bg-panel p-2 text-fg transition-colors hover:border-signal hover:text-signal md:top-6 md:right-6"`.
  - On the image, replace `rounded-panel bg-mist` with `bg-fg`.

- [ ] **Step 6: Remove Tilt**

```bash
git rm src/fx/Tilt.jsx
grep -rn "Tilt" src
```

Expected: the grep prints nothing.

- [ ] **Step 7: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 8: Look at it** — scroll to `#work` at 1440×900 and screenshot each card. Expected:
  - The panel header reads `HEAD 01 · COMPLAINT-AGENT … AM/NS INDIA, ON-PREM`.
  - The title decodes, and the three paragraphs stream with `// THE PROBLEM` labels.
  - The eval panel shows lime bars.
  - Cards still stack.
  - In the world behind, the lattice quadrant for the visible card brightens; evaluate `window.__world.store.get().head` while each card is centred and expect 0, 1, 2, 3 in turn.

- [ ] **Step 9: Commit**

```bash
git add -A src/components/Work.jsx src/components/ProjectCard.jsx src/components/EvalPanel.jsx src/components/FlowGlyph.jsx src/components/Lightbox.jsx src/fx
git commit -m "L2: projects as attention heads, lit in the world as they are read" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: L3 — the pipeline as a live inference trace

**Files:**
- Modify (full rewrite): `src/components/Pipeline.jsx`

**Interfaces:**
- Consumes: `Panel`, `StreamText`, `actBar`, `actCss`, `SectionHeading` (with `id`), existing `pipeline` data.

- [ ] **Step 1: Pipeline** — replace `src/components/Pipeline.jsx`:

```jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Panel from "../fx/Panel";
import StreamText from "../fx/StreamText";
import { pipeline } from "../content";
import { actBar, actCss } from "../fx/activation";

const STEP_MS = 4200;
const EASE = [0.16, 1, 0.3, 1];
const pad = (n) => String(n).padStart(2, "0");

/** Policy and case records are two different corpora; the badge says which. */
function Kind({ kind }) {
  const policy = kind === "policy";
  return (
    <span className={`chip shrink-0 px-1.5 py-0.5 text-[0.65rem] ${policy ? "" : "chip-hot"}`}>
      {policy ? "Policy" : "Case"}
    </span>
  );
}

/**
 * One retrieved passage. A lane hit has a score, a fused hit has provenance, a
 * reranked hit has a movement — one row serves all three stages.
 */
function Passage({ doc, rank, score, from, move, dropped, delay }) {
  const reduced = useReducedMotion();

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: dropped ? 0.35 : 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
      className={`flex items-center gap-3 border px-3 py-2.5 ${
        dropped ? "border-line bg-transparent" : "border-line-2 bg-void/50"
      }`}
    >
      {(rank != null || dropped) && (
        <span className="w-5 shrink-0 font-mono text-xs text-dim tabular-nums">{dropped ? "—" : pad(rank)}</span>
      )}

      <Kind kind={doc.kind} />

      <span className="min-w-0 flex-1">
        <span className={`block truncate text-sm ${dropped ? "text-dim line-through decoration-rule" : "text-fg"}`}>
          {doc.title}
        </span>
        <span className="block truncate text-xs text-dim">{doc.ref}</span>
      </span>

      {score != null && (
        <span className="flex shrink-0 items-center gap-2">
          <span className="hidden h-1 w-20 overflow-hidden bg-line sm:block">
            <motion.span
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: delay + 0.15, ease: EASE }}
              className="block h-full origin-left"
              style={{ width: `${score * 100}%`, ...actBar(score) }}
            />
          </span>
          <span className="w-8 text-right font-mono text-xs tabular-nums" style={{ color: actCss(score) }}>
            {score.toFixed(2)}
          </span>
        </span>
      )}

      {from && <span className="hidden shrink-0 font-mono text-xs text-dim sm:block">{from}</span>}

      {move != null && move !== 0 && (
        <span
          className={`flex shrink-0 items-center gap-0.5 font-mono text-xs tabular-nums ${
            move > 0 ? "text-signal" : "text-dim"
          }`}
        >
          {move > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
          {Math.abs(move)}
        </span>
      )}
    </motion.li>
  );
}

/** Each stage declares its `kind`; this picks the body that kind needs. */
function StageBody({ stage, docs }) {
  if (stage.kind === "query") {
    return (
      <p className="text-lede leading-snug text-balance text-fg md:text-title md:font-semibold">
        &ldquo;{pipeline.question}&rdquo;
      </p>
    );
  }

  if (stage.kind === "queries") {
    return (
      <ul className="space-y-2.5">
        {stage.queries.map((query, i) => (
          <motion.li
            key={query}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: i * 0.12, ease: EASE }}
            className="flex items-start gap-3 font-mono text-sm leading-relaxed text-mid"
          >
            <span className="shrink-0 text-signal">q{i + 1}&gt;</span>
            {query}
          </motion.li>
        ))}
      </ul>
    );
  }

  if (stage.kind === "lanes") {
    return (
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {stage.lanes.map((lane, li) => (
          <div key={lane.name}>
            <p className="mb-3 flex items-baseline gap-2.5">
              <span className={`font-mono text-sm ${lane.tone === "signal" ? "text-signal" : "text-fg"}`}>{lane.name}</span>
              <span className="text-xs text-dim">{lane.hint}</span>
            </p>
            <ul className="space-y-2">
              {lane.hits.map((hit, i) => (
                <Passage key={hit.doc} doc={docs[hit.doc]} rank={i + 1} score={hit.score} delay={li * 0.08 + i * 0.07} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  if (stage.kind === "ranked") {
    return (
      <ul className="space-y-2">
        {stage.hits.map((hit, i) => (
          <Passage key={hit.doc} doc={docs[hit.doc]} rank={i + 1} from={hit.from} move={hit.move} delay={i * 0.08} />
        ))}
        {stage.dropped?.map((id, i) => (
          <Passage key={id} doc={docs[id]} rank={null} dropped delay={(stage.hits.length + i) * 0.08} />
        ))}
      </ul>
    );
  }

  return (
    <div>
      <StreamText text={stage.text} className="text-[0.98rem] leading-relaxed text-fg" />
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="label-mono text-dim">Grounded in</span>
        {stage.cites.map((id) => (
          <span key={id} className="chip items-center">
            <Kind kind={docs[id].kind} />
            {docs[id].title}
          </span>
        ))}
      </div>
    </div>
  );
}

/** L3: the retrieval path behind the complaint agent, as an inference trace you can step through. */
export default function Pipeline() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.3 });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const total = pipeline.stages.length;
  const stage = pipeline.stages[index];
  const done = index === total - 1;

  // Autoplay only while the section is on screen, so the walkthrough has not
  // already run itself out by the time anyone scrolls down to it.
  useEffect(() => {
    if (reduced || !playing || !inView || done) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [index, playing, inView, done, reduced]);

  const jump = useCallback((i) => {
    setPlaying(false);
    setIndex(i);
  }, []);

  const replay = useCallback(() => {
    setIndex(0);
    setPlaying(true);
  }, []);

  return (
    <section id="pipeline" ref={ref} className="relative border-y border-line bg-void/40 py-24 md:py-32">
      <SectionHeading
        id="pipeline"
        title="What happens to a question"
        summary="The retrieval path behind the complaint agent, one stage at a time. Click any stage to stop and look at it."
      />

      <div className="mx-auto mt-12 max-w-[1100px] px-6">
        <div className="panel flex flex-wrap items-center justify-between gap-4 bg-panel/85 px-5 py-4">
          <span aria-hidden="true" className="panel-ck" />
          <p className="min-w-0 flex-1 text-sm">
            <span className="mr-2 label-mono text-dim">Query</span>
            <span className="text-fg">{pipeline.question}</span>
          </p>
          <button
            type="button"
            onClick={() => (done ? replay() : setPlaying((p) => !p))}
            aria-label={done ? "Replay the walkthrough" : playing ? "Pause" : "Play"}
            className="btn-ghost shrink-0 px-3 py-2"
          >
            {done ? (
              <>
                <RotateCcw size={13} /> Replay
              </>
            ) : playing ? (
              <>
                <Pause size={13} /> Pause
              </>
            ) : (
              <>
                <Play size={13} /> Play
              </>
            )}
          </button>
        </div>

        <ol className="mt-6 flex flex-wrap items-center gap-y-2">
          {pipeline.stages.map((s, i) => {
            const active = i === index;
            const past = i < index;
            return (
              <li key={s.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={active ? "step" : undefined}
                  className={`px-3 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? "bg-signal font-semibold text-void"
                      : past
                        ? "text-fg hover:bg-panel"
                        : "text-dim hover:bg-panel hover:text-fg"
                  }`}
                >
                  <span className="tabular-nums">{pad(i + 1)}</span>
                  <span className="ml-1.5 hidden sm:inline">{s.name}</span>
                </button>
                {i < total - 1 && (
                  <span aria-hidden="true" className={`h-px w-2 sm:w-3 ${past ? "bg-signal/60" : "bg-line-2"}`} />
                )}
              </li>
            );
          })}
        </ol>

        <Panel
          label={`stage ${pad(index + 1)}/${pad(total)} · ${stage.name}`}
          meta={done ? "complete" : playing ? "running" : "paused"}
          className="mt-6 bg-panel/85 p-6 md:p-8"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="text-base font-semibold text-fg">{stage.name}</h3>
                <p className="max-w-[62ch] text-sm leading-relaxed text-mid">{stage.caption}</p>
              </div>
              <div className="min-h-[15rem] md:min-h-[16rem]">
                <StageBody stage={stage} docs={pipeline.docs} />
              </div>
            </motion.div>
          </AnimatePresence>
        </Panel>

        <p className="mt-4 text-xs leading-relaxed text-dim">{pipeline.disclaimer}</p>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 3: Look at it** — scroll to `#pipeline` and screenshot at 1440×900, then again after 9 s. Expected:
  - `// L3 · INFERENCE` and a `QUERY` bar.
  - A mono stage rail with the active stage filled lime.
  - The stage panel reads `STAGE 03/06 · HYBRID RETRIEVAL · RUNNING`, with lime-ramp score bars.
  - Behind it, the world shows the layered network with a sweep along the edges.
  - Click stage 6: the answer streams in token by token.

- [ ] **Step 4: Commit**

```bash
git add src/components/Pipeline.jsx
git commit -m "L3: the retrieval walkthrough as a live inference trace" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: L4 — experience as a training log

**Files:**
- Create: `src/components/training.js`, `src/components/training.test.js`, `src/components/TrainingLog.jsx`
- Modify: `src/App.jsx`
- Delete: `src/components/Experience.jsx`

**Interfaces:**
- Consumes: `roleMonths`, `experience` and friends from `content.js`; `mulberry32`; `Panel`; `SectionHeading`; `roleAnchor`.
- Produces:
  - `epochs(experience) → Array<{ job, epoch, of, phase, from, to }>`, oldest first; `from`/`to` are 0–1 fractions of the months worked.
  - `lossPath({ width?, height?, seed? }) → string` (an SVG path).

- [ ] **Step 1: Write the failing test** — create `src/components/training.test.js`:

```js
import { describe, expect, it } from "vitest";
import { epochs, lossPath } from "./training";
import { experience } from "../content";

const role = (company, start, end) => ({ company, start, end, role: "Engineer" });

describe("epochs", () => {
  const runs = epochs(experience);

  it("runs oldest first", () => {
    expect(runs.map((r) => r.job.company)).toEqual(["Accenture", "Primal Infosys", "AM/NS India"]);
  });
  it("tiles the whole run with no gaps", () => {
    expect(runs[0].from).toBe(0);
    expect(runs.at(-1).to).toBeCloseTo(1);
    for (let i = 1; i < runs.length; i++) expect(runs[i].from).toBeCloseTo(runs[i - 1].to);
  });
  it("names the three phases", () => {
    expect(runs.map((r) => r.phase)).toEqual(["pre-training", "fine-tuning", "deployment"]);
    expect(runs.map((r) => [r.epoch, r.of])).toEqual([[1, 3], [2, 3], [3, 3]]);
  });
  it("falls back to plain epochs for any other number of roles", () => {
    const two = epochs([role("A", "2020-01", "2021-01"), role("B", "2021-02", "2022-01")]);
    expect(two.map((r) => r.phase)).toEqual(["epoch 1", "epoch 2"]);
  });
  it("gives a zero-length role a sliver rather than nothing", () => {
    expect(epochs([role("A", "2020-01", "2020-01")])[0].to).toBe(1);
  });
});

describe("lossPath", () => {
  const d = lossPath();
  const points = [...d.matchAll(/[ML](\d+),([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const mean = (list) => list.reduce((sum, [, y]) => sum + y, 0) / list.length;

  it("starts at the left edge", () => expect(d.startsWith("M0,")).toBe(true));
  it("is identical every time", () => expect(lossPath()).toBe(d));
  it("stays inside its box", () => {
    for (const [, y] of points) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(180);
    }
  });
  it("falls — high on the left, low on the right (SVG y grows downward)", () => {
    expect(mean(points.filter(([x]) => x < 200))).toBeLessThan(mean(points.filter(([x]) => x > 800)));
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/components/training.test.js`
Expected: FAIL — `./training` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/components/training.js`:

```js
import { roleMonths } from "../content";
import { mulberry32 } from "../retrieval/layout";

const PHASES = ["pre-training", "fine-tuning", "deployment"];

/**
 * A career as a training run: roles oldest first, each an epoch as wide as the
 * months actually worked in it. The phase names are the metaphor, not a claim;
 * with anything other than three roles they fall back to plain epoch numbers.
 */
export function epochs(experience) {
  const chrono = [...experience].sort((a, b) => a.start.localeCompare(b.start));
  const months = chrono.map((job) => Math.max(roleMonths(job), 1));
  const total = months.reduce((a, b) => a + b, 0);
  let at = 0;
  return chrono.map((job, i) => {
    const from = at / total;
    at += months[i];
    return {
      job,
      epoch: i + 1,
      of: chrono.length,
      phase: chrono.length === PHASES.length ? PHASES[i] : `epoch ${i + 1}`,
      from,
      to: at / total,
    };
  });
}

/**
 * A training-loss curve as an SVG path: a steep, noisy fall that settles.
 * Seeded, and drawn with no axis values anywhere — it is a shape, not a
 * measurement.
 */
export function lossPath({ width = 1000, height = 180, seed = 5 } = {}) {
  const rand = mulberry32(seed);
  const parts = [];
  for (let x = 0; x <= width; x += 5) {
    const t = x / width;
    const loss = Math.exp(-3.4 * t) + (rand() - 0.5) * 0.3 * Math.exp(-3 * t);
    const y = Math.min(height - 4, Math.max(4, 12 + (1 - loss) * (height - 24)));
    parts.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
  }
  return parts.join(" ");
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/components/training.test.js`
Expected: 9 PASS.

- [ ] **Step 5: TrainingLog** — create `src/components/TrainingLog.jsx`:

```jsx
import { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import Panel from "../fx/Panel";
import SectionHeading from "./SectionHeading";
import { experience, formatMonths, inWords, projects, roleMonths, yearsInAI, yearsOfExperience } from "../content";
import { roleAnchor } from "../retrieval/corpus";
import { epochs, lossPath } from "./training";

const EASE = [0.16, 1, 0.3, 1];
const byId = new Map(projects.map((project) => [project.id, project]));
const runs = epochs(experience);
const runOf = new Map(runs.map((run) => [run.job, run]));
const pad = (n) => String(n).padStart(2, "0");

/** The run as a whole: a stylised loss curve, epochs marked, no values on any axis. */
function LossCurve() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const d = useMemo(() => lossPath(), []);

  return (
    <figure ref={ref} className="panel bg-panel/80 p-5 md:p-6">
      <span aria-hidden="true" className="panel-ck" />
      <figcaption className="mb-4 flex justify-between gap-4 label-mono text-dim">
        <span>Training loss · stylised, no values</span>
        <span>Time in role →</span>
      </figcaption>
      <svg
        viewBox="0 0 1000 180"
        className="block h-auto w-full"
        role="img"
        aria-label={`A stylised training-loss curve falling across ${runs.length} epochs: ${runs
          .map((r) => r.job.company)
          .join(", then ")}.`}
      >
        {runs.slice(1).map((run) => (
          <line
            key={run.job.company}
            x1={run.from * 1000}
            x2={run.from * 1000}
            y1="0"
            y2="180"
            stroke="var(--color-line-2)"
            strokeDasharray="3 5"
          />
        ))}
        <motion.path
          d={d}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="1.5"
          initial={reduced ? false : { pathLength: 0 }}
          animate={inView || reduced ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>
      <div
        className="mt-3 grid label-mono text-dim"
        style={{ gridTemplateColumns: runs.map((r) => `${(r.to - r.from).toFixed(4)}fr`).join(" ") }}
      >
        {runs.map((run) => (
          <span key={run.job.company} className="truncate pr-2">
            E{run.epoch} · {run.job.company}
          </span>
        ))}
      </div>
    </figure>
  );
}

function Role({ job, index }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const lit = inView || reduced;
  const current = !job.end;
  const run = runOf.get(job);
  const shipped = (job.shipped ?? []).map((id) => byId.get(id)).filter(Boolean);

  return (
    <li ref={ref} id={roleAnchor(job)} className="relative scroll-mt-24 pl-8 md:pl-14">
      <span
        aria-hidden="true"
        className={`absolute top-7 left-[-4px] size-[9px] border transition-all duration-500 ${
          lit ? "border-signal bg-signal shadow-[0_0_12px_var(--color-signal)]" : "border-line-2 bg-void"
        }`}
      />
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 28 }}
        animate={lit ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.7, delay: index * 0.06, ease: EASE }}
      >
        <Panel
          label={
            <>
              epoch {pad(run.epoch)}/{pad(run.of)} · <span className="text-signal">{run.phase}</span>
            </>
          }
          meta={current ? <span className="live text-signal">current run</span> : "complete"}
          className="bg-panel/85 p-6 md:p-8"
        >
          <div className="grid gap-5 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4 lg:col-span-3">
              <p className="font-mono text-sm text-fg tabular-nums">{job.period}</p>
              <p className="mt-1 text-sm text-mid">
                {formatMonths(roleMonths(job))} · {job.location}
              </p>
            </div>

            <div className="md:col-span-8 lg:col-span-9">
              <h3 className="text-xl font-semibold text-fg">{job.role}</h3>
              <p className="mt-1 text-[0.95rem] text-signal">{job.company}</p>
              {job.focus && <p className="mt-3 text-[0.95rem] leading-relaxed text-fg/80">{job.focus}</p>}

              <ul className="mt-5 space-y-2.5">
                {job.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="relative pl-5 text-[0.95rem] leading-relaxed text-mid before:absolute before:left-0 before:font-mono before:text-signal before:content-['›']"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>

              {(job.stack?.length > 0 || shipped.length > 0) && (
                <div className="mt-6 space-y-4 border-t border-line pt-5">
                  {job.stack?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {job.stack.map((tool) => (
                        <span key={tool} className="chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                  {shipped.length > 0 && (
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-mid">
                      <span className="label-mono text-dim">Shipped here</span>
                      {shipped.map((project, i) => (
                        <span key={project.id}>
                          <a
                            href="#work"
                            data-cursor="See the work"
                            className="text-fg underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-signal"
                          >
                            {project.title}
                          </a>
                          {i < shipped.length - 1 ? "," : ""}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </motion.div>
    </li>
  );
}

/** L4: the roles as epochs of one training run, newest first, with the run's curve above them. */
export default function TrainingLog() {
  const railRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 75%", "end 65%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // Counted from the dates in content.js, so the sentence cannot go stale.
  const total = inWords(yearsOfExperience);

  return (
    <section id="experience" className="relative overflow-x-clip py-24 md:py-32">
      <SectionHeading
        id="experience"
        title="Where I have built it"
        summary={`${total[0].toUpperCase()}${total.slice(1)} years of software, the last ${inWords(
          yearsInAI,
        )} of them spent putting language models into production.`}
      />

      <div className="mx-auto mt-14 max-w-[1200px] px-6">
        <LossCurve />
        <div ref={railRef} className="relative mt-14">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-line-2" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute inset-y-0 left-0 w-px origin-top bg-signal"
          />
          <ol className="space-y-8">
            {experience.map((job, i) => (
              <Role key={job.company} job={job} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Swap it in** — in `src/App.jsx`:
  - Replace `import Experience from "./components/Experience";` with `import TrainingLog from "./components/TrainingLog";`.
  - Replace `<Experience />` with `<TrainingLog />`.

  Then delete the retired file:

```bash
git rm src/components/Experience.jsx
```

- [ ] **Step 7: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS (the section-id test still finds `id="experience"`).

- [ ] **Step 8: Look at it** — scroll to `#experience` and screenshot. Expected:
  - `// L4 · TRAINING LOG`.
  - A loss curve that draws in, falls left to right, has dashed epoch boundaries and labels `E1 · ACCENTURE`, `E2 · PRIMAL INFOSYS`, `E3 · AM/NS INDIA`, and no numbers on it.
  - Role panels headed `EPOCH 03/03 · DEPLOYMENT` (with a live "current run"), `EPOCH 02/03 · FINE-TUNING` and `EPOCH 01/03 · PRE-TRAINING`.
  - The world behind shows the loss ribbon.

- [ ] **Step 9: Commit**

```bash
git add -A src/components src/App.jsx
git commit -m "L4: experience as a training log with a stylised loss curve" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: L5 — skills as a weight matrix, credentials as checkpoints

**Files:**
- Create: `src/components/WeightMatrix.jsx`, `src/components/Checkpoints.jsx`
- Modify: `src/App.jsx`, `src/index.css`
- Delete: `src/components/Skills.jsx`, `src/components/Constellation.jsx`, `src/components/Credentials.jsx`

**Interfaces:**
- Consumes: `Panel`, `SectionHeading`, `Reveal`, `skills`, `education`, `certificates`.

- [ ] **Step 1: Matrix CSS** — append to `src/index.css`:

```css
@layer components {
  /* ---- the weight matrix ------------------------------------------------ */

  /* Every cell in a hovered row lights the same: the colour means "this row
     is being read", never a rating. --i staggers the cells left to right. */
  .wcell {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    line-height: 1.4;
    color: var(--color-mid);
    background-color: var(--act-0);
    border: 1px solid var(--color-line-2);
    padding: 0.3rem 0.55rem;
    transition:
      background-color 0.35s,
      color 0.35s,
      border-color 0.35s;
    transition-delay: calc(var(--i, 0) * 22ms);
  }
  .wrow:hover .wcell {
    color: var(--color-fg);
    background-color: color-mix(in srgb, var(--color-signal) 14%, var(--color-panel));
    border-color: color-mix(in srgb, var(--color-signal) 55%, transparent);
  }
  .wrow:hover h3 {
    color: var(--color-signal);
  }
}
```

- [ ] **Step 2: WeightMatrix** — create `src/components/WeightMatrix.jsx`:

```jsx
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { skills } from "../content";

/**
 * L5: the toolkit as a weight matrix — a row per cluster, a cell per skill.
 * Hovering a row lights it. The same layout works at every width, so phones
 * no longer need a separate fallback.
 */
export default function WeightMatrix() {
  return (
    <section id="skills" className="relative py-24 md:py-32">
      <SectionHeading
        id="skills"
        title="The toolkit, mapped"
        summary="Six clusters of things I have shipped with, rather than read about."
      />

      <div className="mx-auto mt-12 max-w-[1200px] px-6">
        <Reveal>
          <div className="panel bg-panel/85 p-2 md:p-4">
            <span aria-hidden="true" className="panel-ck" />
            <ul>
              {skills.map((group, r) => (
                <li
                  key={group.name}
                  className="wrow grid gap-3 border-t border-line px-3 py-4 first:border-t-0 md:grid-cols-[15rem_1fr] md:gap-6"
                >
                  <div>
                    <p className="label-mono text-dim">
                      W[{r}] · {group.items.length} weights
                    </p>
                    <h3 className="mt-1 text-[0.95rem] font-medium text-fg transition-colors">{group.name}</h3>
                  </div>
                  <ul className="flex flex-wrap content-start gap-1.5">
                    {group.items.map((item, c) => (
                      <li key={item} className="wcell" style={{ "--i": c }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Checkpoints** — create `src/components/Checkpoints.jsx`:

```jsx
import Panel from "../fx/Panel";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { certificates, education } from "../content";

const pad = (n) => String(n).padStart(2, "0");

/** Still L5: the formal half, as the checkpoints the weights were trained from. */
export default function Checkpoints() {
  return (
    <section id="credentials" className="relative py-20 md:py-24">
      <SectionHeading
        id="credentials"
        title="Where it came from"
        summary="The formal half — a data science diploma, an engineering degree, and the certifications I have kept current since."
      />

      <div className="mx-auto mt-12 grid max-w-[1200px] gap-6 px-6 md:grid-cols-2">
        <Reveal className="h-full">
          <Panel label="checkpoints / education" className="h-full bg-panel/85 p-6">
            <ul className="space-y-6">
              {education.map((entry, i) => (
                <li key={entry.school}>
                  <p className="label-mono text-signal">ckpt-{pad(i + 1)}.pt</p>
                  <p className="mt-1.5 text-lg leading-snug font-semibold text-fg">{entry.award}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-mid">{entry.school}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <Panel label="checkpoints / certifications" className="h-full bg-panel/85 p-6">
            <ul className="divide-y divide-line">
              {certificates.map((cert) => (
                <li
                  key={cert.name}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 first:pt-0"
                >
                  <span>
                    <span className="text-[0.95rem] font-medium text-fg">{cert.name}</span>
                    <span className="block text-sm text-mid">{cert.issuer}</span>
                  </span>
                  <span className="label-mono whitespace-nowrap text-dim tabular-nums">{cert.when}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Swap them in** — in `src/App.jsx`:
  - Replace `import Skills from "./components/Skills";` with `import WeightMatrix from "./components/WeightMatrix";`.
  - Replace `import Credentials from "./components/Credentials";` with `import Checkpoints from "./components/Checkpoints";`.
  - Replace `<Skills />` with `<WeightMatrix />` and `<Credentials />` with `<Checkpoints />`.

  Then delete the retired files:

```bash
git rm src/components/Skills.jsx src/components/Constellation.jsx src/components/Credentials.jsx
```

- [ ] **Step 5: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 6: Look at it** — screenshot `#skills` at 1440×900 and 390×844, hovering the second row on desktop. Expected:
  - `// L5 · WEIGHTS`.
  - Six rows (`W[0] · 7 WEIGHTS` …).
  - The hovered row's cells light left to right.
  - `#credentials` shows two checkpoint panels.
  - The world behind shows the matrix plane.

- [ ] **Step 7: Commit**

```bash
git add -A src/components src/App.jsx src/index.css
git commit -m "L5: skills as a weight matrix, credentials as checkpoints" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 16: SYS and L6 — principles as the system prompt, contact as the output

**Files:**
- Create: `src/components/SystemPrompt.jsx`, `src/components/Output.jsx`
- Modify (full rewrite): `src/components/Footer.jsx`; modify `src/App.jsx`
- Delete: `src/components/Principles.jsx`, `src/components/Contact.jsx`

**Interfaces:**
- Consumes: `Panel`, `Decode`, `SectionHeading`, `Reveal`, `Magnetic`, `kickerFor`, `nextActions`, `site`, `principles`.

- [ ] **Step 1: SystemPrompt** — create `src/components/SystemPrompt.jsx`:

```jsx
import Panel from "../fx/Panel";
import Decode from "../fx/Decode";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { principles } from "../content";

const pad = (n) => String(n).padStart(2, "0");

/** SYS: the three habits, set literally as the system prompt everything above was run under. */
export default function SystemPrompt() {
  return (
    <section id="approach" className="relative py-20 md:py-24">
      <SectionHeading
        id="approach"
        title="How I work"
        summary="Three habits that decide whether a retrieval system survives contact with real users."
      />

      <div className="mx-auto mt-12 max-w-[1200px] px-6">
        <Reveal>
          <Panel label="system prompt" meta={`${principles.length} rules`} className="bg-panel/85 p-6 md:p-10">
            <p className="font-mono text-sm text-signal">&lt;system&gt;</p>
            <ol className="mt-6 grid gap-x-12 gap-y-10 border-l border-line-2 pl-5 md:grid-cols-3 md:pl-8">
              {principles.map((principle, i) => (
                <li key={principle.id}>
                  <p className="label-mono text-dim">## rule {pad(i + 1)}</p>
                  <Decode as="h3" text={principle.title} className="mt-2 block text-xl font-semibold text-fg" />
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-mid">{principle.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 font-mono text-sm text-signal">&lt;/system&gt;</p>
          </Panel>
        </Reveal>

        <p className="mt-10 text-lede text-fg">
          Based in Surat, India. Open to AI engineer and founding engineer roles.
        </p>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Output** — create `src/components/Output.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Check, Copy, Linkedin } from "lucide-react";
import Panel from "../fx/Panel";
import Decode from "../fx/Decode";
import Magnetic from "../fx/Magnetic";
import { Reveal } from "../fx/Reveal";
import { kickerFor, nextActions, site } from "../site.config";

const EASE = [0.16, 1, 0.3, 1];
const HREF = { email: `mailto:${site.email}`, linkedin: site.linkedin, github: site.github };

/** The next-token distribution over the three ways to reach me. Each bar is the link it names. */
function Softmax() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="mx-auto mt-10 max-w-[30rem] text-left">
      <p className="flex justify-between label-mono text-dim">
        <span>
          Next token → <span className="text-signal">hire</span>
        </span>
        <span>t = 0.7</span>
      </p>
      <ol className="mt-4 space-y-2.5">
        {nextActions.map((action, i) => {
          const top = i === 0;
          const external = action.key !== "email";
          return (
            <li key={action.key}>
              <a
                href={HREF[action.key]}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                className="group grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 font-mono text-sm"
              >
                <span className={top ? "text-fg" : "text-mid group-hover:text-fg"}>{action.key}</span>
                <span className="relative h-4 bg-line">
                  <motion.span
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={lit ? { scaleX: 1 } : undefined}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: EASE }}
                    className={`absolute inset-y-0 left-0 origin-left ${
                      top
                        ? "bg-signal shadow-[0_0_14px_rgb(204_255_61/0.45)]"
                        : "bg-[var(--act-2)] group-hover:bg-[var(--act-3)]"
                    }`}
                    style={{ width: `${action.p * 100}%` }}
                  />
                </span>
                <span className={`text-right tabular-nums ${top ? "text-signal" : "text-dim"}`}>
                  {action.p.toFixed(2)}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-dim">
        Playful: these are guesses about which link you&rsquo;ll press, not figures about me.
      </p>
    </div>
  );
}

/** L6, the output layer: where the forward pass ends. */
export default function Output() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      // Clipboard blocked (insecure context or denied permission). The address
      // is a mailto link right above this button, so there is nothing to fix.
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="relative py-28 md:py-40">
      <div className="relative mx-auto max-w-[1200px] px-6">
        <Panel scan className="mx-auto max-w-[56rem] bg-panel/85 p-8 text-center md:p-14">
          <p className="kicker">{kickerFor("contact")}</p>

          <Reveal as="p" className="mt-5 inline-flex items-center gap-2.5 label-mono text-mid">
            <span aria-hidden="true" className="live" />
            {site.availability}
          </Reveal>

          <Decode as="h2" text={site.contactHeadline} className="mt-6 block text-section font-semibold text-balance text-fg" />

          <Reveal delay={0.2} className="mt-8">
            <a
              href={`mailto:${site.email}`}
              className="inline-block text-title font-semibold break-words text-fg underline decoration-line-2 underline-offset-[6px] transition-colors hover:decoration-signal"
            >
              {site.email}
            </a>
          </Reveal>

          <Softmax />

          <Reveal delay={0.28} className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <button type="button" onClick={copyEmail} data-cursor="Copy email" className="btn-primary">
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </Magnetic>
            <Magnetic>
              <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn-ghost">
                <Linkedin size={15} />
                LinkedIn
              </a>
            </Magnetic>
          </Reveal>

          <Reveal
            delay={0.34}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-line pt-8 label-mono text-dim"
          >
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-fg">
              {site.phone}
            </a>
            <a href={site.github} target="_blank" rel="noreferrer" className="transition-colors hover:text-fg">
              github.com/Abhimanyu9539
            </a>
            <span>{site.location}</span>
          </Reveal>
        </Panel>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Footer** — replace `src/components/Footer.jsx`:

```jsx
import { ArrowUp } from "lucide-react";
import { site } from "../site.config";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line bg-void/80 py-8">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 label-mono text-dim">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p>React · three.js · GSAP — the search is BM25, in your browser</p>
        <a href="#top" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
          <ArrowUp size={13} />
          Back to input
        </a>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Swap them in** — in `src/App.jsx`:
  - Replace `import Principles from "./components/Principles";` with `import SystemPrompt from "./components/SystemPrompt";`.
  - Replace `import Contact from "./components/Contact";` with `import Output from "./components/Output";`.
  - Replace `<Principles />` with `<SystemPrompt />` and `<Contact />` with `<Output />`.

  Then delete the retired files:

```bash
git rm src/components/Principles.jsx src/components/Contact.jsx
```

- [ ] **Step 5: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS (the section-id test finds `id="approach"` and `id="contact"`).

- [ ] **Step 6: Look at it** — screenshot `#approach` and `#contact`. Expected:
  - `#approach` shows `<system>` … `</system>` with three `## RULE 0n` entries, and the world dims behind it.
  - `#contact` shows `// L6 · OUTPUT`, the decoding headline, a softmax whose lime top bar is email (0.62), and the playful footnote.
  - The world shows three point bars, the email bar lit.
  - The mono footer.

- [ ] **Step 7: Commit**

```bash
git add -A src/components src/App.jsx
git commit -m "SYS and L6: principles as the system prompt, contact as the output softmax" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 17: The cursor is a probe

**Files:**
- Create: `src/fx/Probe.jsx`
- Modify: `src/App.jsx`, `src/index.css`
- Delete: `src/fx/Cursor.jsx`

**Interfaces:**
- Consumes: `frame` (Task 2).
- Produces: `<Probe />`, which writes:
  - `frame.pointer` as `{ x, y }` in NDC plus `active`;
  - `{ x, y }` NDC entries pushed onto `frame.pulses`, which the world (Task 8) drains.

- [ ] **Step 1: Probe CSS** — append to `src/index.css`:

```css
@layer components {
  /* ---- the probe cursor ------------------------------------------------- */

  .probe-on,
  .probe-on * {
    cursor: none !important;
  }
  .probe-on input,
  .probe-on textarea {
    cursor: text !important;
  }

  .probe-reticle {
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .probe-reticle[data-on] {
    opacity: 1;
  }
  .probe-reticle::before,
  .probe-reticle::after {
    content: "";
    position: absolute;
    background-color: var(--color-signal);
  }
  .probe-reticle::before {
    left: -9px;
    top: -0.5px;
    width: 18px;
    height: 1px;
  }
  .probe-reticle::after {
    top: -9px;
    left: -0.5px;
    width: 1px;
    height: 18px;
  }
  .probe-ring {
    position: absolute;
    left: -11px;
    top: -11px;
    width: 22px;
    height: 22px;
    border: 1px solid rgb(204 255 61 / 0.55);
    border-radius: 999px;
    transition:
      transform 0.2s,
      opacity 0.2s;
  }
  .probe-locked .probe-ring {
    transform: scale(0.4);
    opacity: 0;
  }
  .probe-readout {
    position: absolute;
    left: 16px;
    top: -22px;
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.06em;
    color: var(--color-signal);
    white-space: nowrap;
  }

  .probe-brackets {
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
    transition:
      opacity 0.15s,
      transform 0.18s cubic-bezier(0.16, 1, 0.3, 1),
      width 0.18s cubic-bezier(0.16, 1, 0.3, 1),
      height 0.18s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .probe-brackets[data-on] {
    opacity: 1;
  }
  .probe-brackets > i {
    position: absolute;
    width: 8px;
    height: 8px;
    border: 0 solid var(--color-signal);
  }
  .probe-brackets > i:nth-child(1) {
    top: 0;
    left: 0;
    border-width: 1px 0 0 1px;
  }
  .probe-brackets > i:nth-child(2) {
    top: 0;
    right: 0;
    border-width: 1px 1px 0 0;
  }
  .probe-brackets > i:nth-child(3) {
    bottom: 0;
    left: 0;
    border-width: 0 0 1px 1px;
  }
  .probe-brackets > i:nth-child(4) {
    bottom: 0;
    right: 0;
    border-width: 0 1px 1px 0;
  }
  .probe-label {
    position: absolute;
    left: 0;
    top: calc(100% + 6px);
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-void);
    background-color: var(--color-signal);
    padding: 1px 5px;
    white-space: nowrap;
  }
  .probe-label:empty {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .probe-brackets {
      transition: opacity 0.15s;
    }
  }
}
```

- [ ] **Step 2: Probe** — create `src/fx/Probe.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { frame } from "../state/worldStore";

const INTERACTIVE = "a[href], button, input, textarea, select, label, [role='button'], [data-cursor]";
const PAD = 6;
const PULSE_EVERY_MS = 260;

/**
 * The cursor is a probe. On a fine pointer, the system cursor gives way to a
 * crosshair with its coordinates, and the pointer is handed to the world,
 * where neurons near it fire and pulses ripple out from where it has been.
 * Over anything interactive, brackets snap to the target's bounds;
 * `data-cursor="…"` adds a label. On touch the native cursor stays and a tap
 * sends a pulse. Every update is a direct write — nothing here is React state.
 */
export default function Probe() {
  const [fine] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const reticle = useRef(null);
  const readout = useRef(null);
  const brackets = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const toNdc = (e) => ({ x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 });
    const onDown = (e) => frame.pulses.push(toNdc(e));

    if (!fine) {
      window.addEventListener("pointerdown", onDown, { passive: true });
      return () => window.removeEventListener("pointerdown", onDown);
    }

    const root = document.documentElement;
    root.classList.add("probe-on");
    let target = null;
    let lastPulse = -Infinity;

    const place = () => {
      const box = brackets.current;
      if (!target || !target.isConnected) {
        target = null;
        box.removeAttribute("data-on");
        reticle.current.classList.remove("probe-locked");
        return;
      }
      const r = target.getBoundingClientRect();
      box.style.transform = `translate3d(${r.left - PAD}px, ${r.top - PAD}px, 0)`;
      box.style.width = `${r.width + PAD * 2}px`;
      box.style.height = `${r.height + PAD * 2}px`;
      box.setAttribute("data-on", "");
      reticle.current.classList.add("probe-locked");
    };

    const onMove = (e) => {
      reticle.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      reticle.current.setAttribute("data-on", "");
      readout.current.textContent = `x=${(e.clientX / window.innerWidth).toFixed(2)} y=${(e.clientY / window.innerHeight).toFixed(2)}`;

      const p = toNdc(e);
      frame.pointer.x = p.x;
      frame.pointer.y = p.y;
      frame.pointer.active = true;
      if (e.timeStamp - lastPulse > PULSE_EVERY_MS) {
        frame.pulses.push(p);
        lastPulse = e.timeStamp;
      }

      const next = e.target.closest?.(INTERACTIVE) ?? null;
      if (next !== target) {
        target = next;
        label.current.textContent = target?.getAttribute("data-cursor") ?? "";
        place();
      }
    };

    const onLeave = () => {
      frame.pointer.active = false;
      reticle.current.removeAttribute("data-on");
      target = null;
      place();
    };

    const onScroll = () => {
      if (target) place();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("probe-on");
      frame.pointer.active = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [fine]);

  if (!fine) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      <div ref={brackets} className="probe-brackets">
        <i />
        <i />
        <i />
        <i />
        <span ref={label} className="probe-label" />
      </div>
      <div ref={reticle} className="probe-reticle">
        <span className="probe-ring" />
        <span ref={readout} className="probe-readout" />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Swap it in** — in `src/App.jsx`:
  - Replace `import Cursor from "./fx/Cursor";` with `import Probe from "./fx/Probe";`.
  - Replace `<Cursor />` with `<Probe />`.

  Then delete the retired file:

```bash
git rm src/fx/Cursor.jsx
```

- [ ] **Step 4: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 5: Try it** — at 1440×900:
  1. Move the mouse across the hero using `browser_hover` on a few elements, then screenshot. Expected: a lime crosshair with an `x=… y=…` readout, and brackets snapped around a hovered button.
  2. Hover the Document Portal diagram. Expected: an `OPEN` label.
  3. Evaluate `window.__world.frame.pointer.active` after a hover. Expected: `true`.
  4. Behind the cursor, neurons brighten and ripples spread.
  5. Tab through the HUD links. Expected: lime focus outlines are still visible and the probe never covers them.

- [ ] **Step 6: Commit**

```bash
git add -A src/fx src/App.jsx src/index.css
git commit -m "The cursor is a probe: crosshair, snapping brackets, pulses into the world" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 18: Boot sequence

**Files:**
- Create: `src/hud/boot.js`, `src/hud/boot.test.js`, `src/hud/Boot.jsx`
- Modify: `src/main.jsx`, `src/App.jsx`

**Interfaces:**
- Consumes: `tokenId`, `tokenizeName` (Task 3); `worldStore`, `useWorld` (Task 2); `passages` from `src/retrieval/corpus.js`; the content.
- Produces:
  - `BOOT_KEY`, `bootScript(content) → { init, load, tokens: [{ text, id }], ready }`, `script`, `shouldBoot(win?) → boolean`, `markBooted(win?)`.
  - `<Boot />`.
  - `worldStore.boot` goes `"running"` → `"done"`. Decode, StreamText, the hero demo and the scroll lock (Task 9) all key off it.

- [ ] **Step 1: Write the failing test** — create `src/hud/boot.test.js`:

```js
import { describe, expect, it } from "vitest";
import { BOOT_KEY, bootScript, script, shouldBoot } from "./boot";
import { experience, projects, skills } from "../content";
import { passages } from "../retrieval/corpus";

const fakeWindow = ({ reduced = false, seen = false, throws = false } = {}) => ({
  matchMedia: () => ({ matches: reduced }),
  sessionStorage: {
    getItem: (key) => {
      if (throws) throw new Error("SecurityError");
      return seen && key === BOOT_KEY ? "1" : null;
    },
  },
});

describe("script", () => {
  it("loads counts taken from the content, not written by hand", () => {
    expect(script.load).toBe(
      `loading ${projects.length} systems · ${experience.length} roles · ${skills.length} skill clusters · ${passages.length} passages indexed`,
    );
  });
  it("initialises the model by first name", () => {
    expect(script.init).toBe("init abhimanyu.model");
  });
  it("tokenizes the name without losing a character", () => {
    expect(script.tokens.map((t) => t.text).join("")).toBe("AbhimanyuDasarwar");
    for (const t of script.tokens) expect(Number.isInteger(t.id)).toBe(true);
  });
  it("works for any content", () => {
    const s = bootScript({ projects: [], experience: [], skills: [], passages: [], name: "Ada Lovelace" });
    expect(s.init).toBe("init ada.model");
    expect(s.load).toBe("loading 0 systems · 0 roles · 0 skill clusters · 0 passages indexed");
  });
});

describe("shouldBoot", () => {
  it("boots a fresh visit", () => expect(shouldBoot(fakeWindow())).toBe(true));
  it("boots once per session", () => expect(shouldBoot(fakeWindow({ seen: true }))).toBe(false));
  it("never boots under reduced motion", () => expect(shouldBoot(fakeWindow({ reduced: true }))).toBe(false));
  it("does not boot when storage throws", () => expect(shouldBoot(fakeWindow({ throws: true }))).toBe(false));
  it("does not boot without a window", () => expect(shouldBoot(undefined)).toBe(false));
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/hud/boot.test.js`
Expected: FAIL — `./boot` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/hud/boot.js`:

```js
import { experience, projects, skills } from "../content";
import { passages } from "../retrieval/corpus";
import { site } from "../site.config";
import { tokenId, tokenizeName } from "../fx/tokens";

export const BOOT_KEY = "boot-seen";

/**
 * What the boot types. Every count is read from the content, so the boot can
 * never claim more than the page holds; the token ids are decorative hashes.
 */
export function bootScript(content) {
  return {
    init: `init ${content.name.split(" ")[0].toLowerCase()}.model`,
    load: `loading ${content.projects.length} systems · ${content.experience.length} roles · ${content.skills.length} skill clusters · ${content.passages.length} passages indexed`,
    tokens: tokenizeName(content.name).map((text) => ({ text, id: tokenId(text) })),
    ready: "forward pass ready",
  };
}

export const script = bootScript({ projects, experience, skills, passages, name: site.name });

/**
 * Whether this visit gets the boot: never under reduced motion, once per
 * session, and not at all if storage cannot be read (private modes) — a
 * boot that replayed on every page load would be worse than none.
 */
export function shouldBoot(win = globalThis.window) {
  try {
    if (win.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !win.sessionStorage.getItem(BOOT_KEY);
  } catch {
    return false;
  }
}

export function markBooted(win = globalThis.window) {
  try {
    win.sessionStorage.setItem(BOOT_KEY, "1");
  } catch {
    // Storage blocked: shouldBoot already returns false there.
  }
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/hud/boot.test.js`
Expected: 9 PASS.

- [ ] **Step 5: The overlay** — create `src/hud/Boot.jsx`:

```jsx
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useWorld, worldStore } from "../state/worldStore";
import { markBooted, script } from "./boot";

const STEP_MS = [260, 1000, 1500]; // load, tokenize, ready
const DONE_MS = 2100;
const WIPE = { duration: 0.5, ease: [0.7, 0, 0.3, 1] };

/**
 * The model powering on, once per session: it loads what the page really
 * holds, tokenizes the name, and reports ready — then a lime line wipes down
 * the screen and reveals the network. Any key, any click or "skip" ends it at
 * once. The page has rendered underneath the whole time.
 */
export default function Boot() {
  const running = useWorld((s) => s.boot === "running");
  const [step, setStep] = useState(0);

  const finish = useCallback(() => {
    markBooted();
    delete document.documentElement.dataset.booting;
    worldStore.set({ boot: "done" });
  }, []);

  useEffect(() => {
    if (!running) return;
    const timers = STEP_MS.map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    timers.push(setTimeout(finish, DONE_MS));
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, [running, finish]);

  return (
    <AnimatePresence>
      {running && (
        <motion.div
          key="boot"
          role="status"
          aria-label="Loading"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
          transition={WIPE}
          className="fixed inset-0 z-[100] flex items-center bg-void px-6"
        >
          <div className="mx-auto w-full max-w-[40rem] font-mono text-sm leading-7 text-mid">
            <p>
              <span className="text-signal">&gt;</span> {script.init}
            </p>
            {step >= 1 && (
              <div>
                <p>
                  <span className="text-signal">&gt;</span> {script.load}
                </p>
                <span className="mt-1 block h-1 w-full bg-line">
                  <motion.span
                    className="block h-full origin-left bg-signal"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: "linear" }}
                  />
                </span>
              </div>
            )}
            {step >= 2 && (
              <div className="mt-2">
                <p>
                  <span className="text-signal">&gt;</span> tokenizing name…
                </p>
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {script.tokens.map((token, i) => (
                    <motion.span
                      key={`${token.text}-${i}`}
                      className="chip"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      {token.text}
                      <sub>{token.id}</sub>
                    </motion.span>
                  ))}
                </p>
              </div>
            )}
            {step >= 3 && (
              <p className="mt-2">
                <span className="text-signal">&gt;</span> {script.ready}{" "}
                <span className="live ml-2 text-signal">live</span>
              </p>
            )}
            <button type="button" onClick={finish} className="mt-8 label-mono text-dim hover:text-fg">
              Skip →
            </button>
          </div>
        </motion.div>
      )}
      {running && (
        <motion.span
          key="boot-wipe"
          aria-hidden="true"
          initial={{ top: "0%", opacity: 0 }}
          animate={{ top: "0%", opacity: 0 }}
          exit={{ top: "100%", opacity: 1 }}
          transition={{ ...WIPE, opacity: { duration: 0.05 } }}
          className="pointer-events-none fixed inset-x-0 z-[101] h-px bg-signal shadow-[0_0_24px_var(--color-signal)]"
        />
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 6: Decide before the first render** — in `src/main.jsx`, add after the CSS import:

```js
import { shouldBoot } from "./hud/boot";
import { worldStore } from "./state/worldStore";

// Decided before the first render, so nothing animates underneath the boot and
// is already finished when it lifts.
if (shouldBoot()) {
  document.documentElement.dataset.booting = "";
  worldStore.set({ boot: "running" });
}
```

- [ ] **Step 7: Mount it** — in `src/App.jsx`:
  - Add `import Boot from "./hud/Boot";`.
  - Render `<Boot />` directly after `<Probe />`.

- [ ] **Step 8: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 9: Watch it** — open a fresh Playwright tab on http://localhost:5199 at 1440×900. Screenshot at 0.3 s, 1.2 s and 1.7 s, then again at 3 s. Expected:
  - The boot lines: `init abhimanyu.model`, the load line with real counts, name chips with ids, and `forward pass ready ● LIVE`.
  - Then the wipe. At 3 s the hero has its entrance playing or just finished, and the self-typing demo starts a couple of seconds later.
  - Reload: no boot (same session).
  - Run `browser_emulate_media` with `reducedMotion: "reduce"`, then `sessionStorage.clear()` and reload: no boot, headings and paragraphs fully visible at once, no decode.
  - In a fresh tab, press a key during the boot: it ends at once.

- [ ] **Step 10: Commit**

```bash
git add src/hud/boot.js src/hud/boot.test.js src/hud/Boot.jsx src/main.jsx src/App.jsx
git commit -m "Boot sequence: real counts, tokenized name, lime wipe; once per session" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 19: The ⌘K console

**Files:**
- Create: `src/hud/commands.js`, `src/hud/commands.test.js`, `src/hud/Console.jsx`
- Modify: `src/hud/Hud.jsx`, `src/App.jsx`

**Interfaces:**
- Consumes: `search`, `excerpt` (retrieval); `projectAnchor`; `content`; `site`; `worldStore`, `useWorld`; `scrollToHash` (Task 9).
- Produces:
  - `commandList(ctx?) → Array<{ name, usage, about, args?: () => string[] }>`.
  - `run(input, ctx?) → { lines: Line[], action: Action | null, scores?: Float32Array | null }`, where:
    - `Line = { text, tone: "out" | "ok" | "err" | "dim" | "hit", href?, sub?, score? }`;
    - `Action = { type: "scroll", href } | { type: "copy", text } | { type: "open", url } | { type: "clear" }`.
  - `complete(input, ctx?) → { value, options }`.
  - `createHistory(limit?) → { push, prev, next }`.
  - `<Console />` — opens on `worldStore.consoleOpen`.

- [ ] **Step 1: Write the failing test** — create `src/hud/commands.test.js`:

```js
import { describe, expect, it } from "vitest";
import { commandList, complete, createHistory, run } from "./commands";
import { experience, projects, skills } from "../content";
import { site } from "../site.config";
import { search } from "../retrieval/search";

describe("run", () => {
  it("ignores empty input", () => {
    expect(run("   ")).toEqual({ lines: [], action: null });
  });
  it("lists the commands", () => {
    const out = run("help");
    expect(out.lines.some((l) => l.text.startsWith("ls projects"))).toBe(true);
    expect(out.action).toBeNull();
  });
  it("lists projects, with or without the argument", () => {
    expect(run("ls projects").lines.map((l) => l.text.split(/\s+/)[0])).toEqual(projects.map((p) => p.id));
    expect(run("ls").lines).toHaveLength(projects.length);
  });
  it("refuses other directories", () => {
    expect(run("ls secrets").lines[0].tone).toBe("err");
  });
  it("opens a project by id or unique prefix", () => {
    expect(run("open complaint-agent").action).toEqual({ type: "scroll", href: "#project-complaint-agent" });
    expect(run("open hr").action).toEqual({ type: "scroll", href: "#project-hr-assistant" });
  });
  it("explains a missing argument", () => {
    const out = run("open");
    expect(out.lines[0].tone).toBe("err");
    expect(out.lines[0].text).toMatch(/^usage: open/);
  });
  it("refuses an unknown project", () => {
    expect(run("open nonsense").lines[0].text).toMatch(/no such project/);
  });
  it("prints the training log and goes there", () => {
    const out = run("cat experience");
    expect(out.lines).toHaveLength(experience.length);
    expect(out.action).toEqual({ type: "scroll", href: "#experience" });
  });
  it("prints the weight matrix", () => {
    expect(run("skills").lines).toHaveLength(skills.length);
  });
  it("copies the email", () => {
    expect(run("email").action).toEqual({ type: "copy", text: site.email });
  });
  it("opens the profiles", () => {
    expect(run("github").action).toEqual({ type: "open", url: site.github });
    expect(run("linkedin").action).toEqual({ type: "open", url: site.linkedin });
  });
  it("clears", () => {
    expect(run("clear").action).toEqual({ type: "clear" });
  });
  it("lets you hire, and only hire", () => {
    const out = run("sudo hire abhimanyu");
    expect(out.lines.at(-2).text).toBe("access granted ✓");
    expect(out.action).toEqual({ type: "scroll", href: "#contact" });
    expect(run("sudo rm -rf /").lines[0].tone).toBe("err");
  });
  it("tolerates case and spacing", () => {
    expect(run("  OPEN   Complaint-Agent ").action).toEqual({ type: "scroll", href: "#project-complaint-agent" });
    expect(run("ls   Projects").lines).toHaveLength(projects.length);
    expect(run("Sudo Hire ABHIMANYU").action).toEqual({ type: "scroll", href: "#contact" });
  });
  it("offers the résumé only when there is one", () => {
    const withResume = { projects, experience, skills, search, site: { ...site, resumeUrl: "/resume.pdf" } };
    expect(run("resume", withResume).action).toEqual({ type: "open", url: "/resume.pdf" });
    const without = { ...withResume, site: { ...site, resumeUrl: null } };
    expect(commandList(without).map((c) => c.name)).not.toContain("resume");
    expect(run("resume", without).action).toBeNull();
  });
  it("searches the page for anything that is not a command", () => {
    const out = run("what runs on-prem?");
    expect(out.lines[0].text).toMatch(/passages retrieved · bm25/);
    const hits = out.lines.filter((l) => l.tone === "hit");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(3);
    for (const hit of hits) {
      expect(hit.href).toMatch(/^#/);
      expect(hit.score).toBeGreaterThan(0);
    }
    expect(out.scores).toBeInstanceOf(Float32Array);
  });
  it("says so when nothing matches, and clears the world's scores", () => {
    const out = run("zzzqqq");
    expect(out.lines[0].tone).toBe("err");
    expect(out.scores).toBeNull();
  });
});

describe("complete", () => {
  it("completes a unique command, adding a space when it takes an argument", () => {
    expect(complete("op").value).toBe("open ");
    expect(complete("he").value).toBe("help");
  });
  it("lists the options when the prefix is ambiguous", () => {
    expect(complete("c")).toEqual({ value: "c", options: ["cat", "contact", "clear"] });
  });
  it("completes arguments", () => {
    expect(complete("open comp").value).toBe("open complaint-agent");
    expect(complete("sudo h").value).toBe("sudo hire abhimanyu");
  });
  it("shows every command at an empty prompt", () => {
    expect(complete("").options).toEqual(commandList().map((c) => c.name));
  });
  it("leaves an argument-less command alone", () => {
    expect(complete("email x")).toEqual({ value: "email x", options: [] });
  });
});

describe("createHistory", () => {
  it("is empty to start", () => {
    const h = createHistory();
    expect(h.prev()).toBe("");
    expect(h.next()).toBe("");
  });
  it("walks back and forward", () => {
    const h = createHistory();
    h.push("a");
    h.push("b");
    expect(h.prev()).toBe("b");
    expect(h.prev()).toBe("a");
    expect(h.prev()).toBe("a");
    expect(h.next()).toBe("b");
    expect(h.next()).toBe("");
  });
  it("skips blanks and repeats", () => {
    const h = createHistory();
    h.push("a");
    h.push("a");
    h.push("  ");
    expect(h.prev()).toBe("a");
    expect(h.prev()).toBe("a");
    expect(h.next()).toBe("");
  });
  it("forgets the oldest past its limit", () => {
    const h = createHistory(2);
    h.push("a");
    h.push("b");
    h.push("c");
    expect(h.prev()).toBe("c");
    expect(h.prev()).toBe("b");
    expect(h.prev()).toBe("b");
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/hud/commands.test.js`
Expected: FAIL — `./commands` cannot be resolved.

- [ ] **Step 3: Implement** — create `src/hud/commands.js`:

```js
import { experience, projects, skills } from "../content";
import { site } from "../site.config";
import { excerpt, search } from "../retrieval/search";
import { projectAnchor } from "../retrieval/corpus";

const defaults = { projects, experience, skills, site, search };

const err = (text) => ({ lines: [{ text, tone: "err" }], action: null });
const firstName = (ctx) => ctx.site.name.split(" ")[0].toLowerCase();

/** The commands, in the order `help` lists them. `args` drives Tab completion. */
export function commandList(ctx = defaults) {
  const list = [
    { name: "help", usage: "help", about: "list commands" },
    { name: "ls", usage: "ls projects", about: "the systems I have shipped", args: () => ["projects"] },
    { name: "open", usage: "open <project>", about: "jump to a project", args: () => ctx.projects.map((p) => p.id) },
    { name: "cat", usage: "cat experience", about: "print the training log", args: () => ["experience"] },
    { name: "skills", usage: "skills", about: "print the weight matrix" },
    { name: "contact", usage: "contact", about: "how to reach me" },
    { name: "email", usage: "email", about: "copy my email address" },
    { name: "github", usage: "github", about: "open GitHub" },
    { name: "linkedin", usage: "linkedin", about: "open LinkedIn" },
  ];
  if (ctx.site.resumeUrl) list.push({ name: "resume", usage: "resume", about: "download my résumé" });
  list.push({ name: "clear", usage: "clear", about: "clear the screen" });
  list.push({
    name: "sudo",
    usage: `sudo hire ${firstName(ctx)}`,
    about: "you know you want to",
    args: () => [`hire ${firstName(ctx)}`],
  });
  return list;
}

/** Anything that is not a command is a question: BM25 over the page, top three, one per source. */
function ask(raw, ctx) {
  const result = ctx.search(raw, { k: 3 });
  if (!result.matches) {
    return { lines: [{ text: `no command or passage matched '${raw}' — type 'help'`, tone: "err" }], action: null, scores: null };
  }
  const ms = result.ms < 0.1 ? "<0.1" : result.ms.toFixed(1);
  return {
    lines: [
      { text: `${result.matches} passages retrieved · bm25 · ${ms} ms`, tone: "dim" },
      ...result.hits.map((hit) => ({
        text: `${hit.passage.source} — ${hit.passage.facet}`,
        sub: excerpt(hit.passage.text, hit.matched, 140),
        href: hit.passage.href,
        score: hit.relevance,
        tone: "hit",
      })),
    ],
    action: null,
    scores: result.relevance,
  };
}

/**
 * Runs one line of console input. Commands are case-insensitive and forgiving
 * about spacing; anything that is not a command falls through to the search.
 * Returns what to print and, at most, one thing for the UI to do.
 */
export function run(input, ctx = defaults) {
  const raw = input.trim();
  if (!raw) return { lines: [], action: null };
  const [head, ...rest] = raw.split(/\s+/);
  const name = head.toLowerCase();
  const arg = rest.join(" ").toLowerCase();
  if (!commandList(ctx).some((c) => c.name === name)) return ask(raw, ctx);

  switch (name) {
    case "help":
      return {
        lines: [
          ...commandList(ctx).map((c) => ({ text: `${c.usage.padEnd(22)}${c.about}`, tone: "out" })),
          { text: "anything else is a question — BM25 over this page", tone: "dim" },
        ],
        action: null,
      };
    case "ls":
      if (arg && arg !== "projects") return err(`ls: cannot access '${rest.join(" ")}': try 'ls projects'`);
      return {
        lines: ctx.projects.map((p) => ({ text: `${p.id.padEnd(19)} ${p.title}`, tone: "out" })),
        action: null,
      };
    case "open": {
      if (!arg) return err("usage: open <project> — try 'ls projects'");
      const prefixed = ctx.projects.filter((p) => p.id.startsWith(arg));
      const project = ctx.projects.find((p) => p.id === arg) ?? (prefixed.length === 1 ? prefixed[0] : null);
      if (!project) return err(`open: no such project '${rest.join(" ")}'`);
      return {
        lines: [{ text: `opening ${project.title}…`, tone: "ok" }],
        action: { type: "scroll", href: `#${projectAnchor(project)}` },
      };
    }
    case "cat":
      if (arg !== "experience") return err("cat: try 'cat experience'");
      return {
        lines: ctx.experience.map((job) => ({ text: `${job.period.padEnd(22)}${job.role}, ${job.company}`, tone: "out" })),
        action: { type: "scroll", href: "#experience" },
      };
    case "skills":
      return {
        lines: ctx.skills.map((group) => ({
          text: `${group.short.padEnd(12)}${group.items.slice(0, 4).join(", ")}${group.items.length > 4 ? ", …" : ""}`,
          tone: "out",
        })),
        action: { type: "scroll", href: "#skills" },
      };
    case "contact":
      return {
        lines: [
          { text: `email     ${ctx.site.email}`, tone: "out" },
          { text: `linkedin  ${ctx.site.linkedin}`, tone: "out" },
          { text: `github    ${ctx.site.github}`, tone: "out" },
        ],
        action: { type: "scroll", href: "#contact" },
      };
    case "email":
      return { lines: [{ text: ctx.site.email, tone: "out" }], action: { type: "copy", text: ctx.site.email } };
    case "github":
      return { lines: [{ text: `opening ${ctx.site.github}`, tone: "ok" }], action: { type: "open", url: ctx.site.github } };
    case "linkedin":
      return { lines: [{ text: `opening ${ctx.site.linkedin}`, tone: "ok" }], action: { type: "open", url: ctx.site.linkedin } };
    case "resume":
      return { lines: [{ text: "downloading résumé…", tone: "ok" }], action: { type: "open", url: ctx.site.resumeUrl } };
    case "clear":
      return { lines: [], action: { type: "clear" } };
    case "sudo": {
      const who = firstName(ctx);
      if (arg !== `hire ${who}`) return err(`sudo: only 'sudo hire ${who}' is permitted here`);
      return {
        lines: [
          { text: "[sudo] password for recruiter: ********", tone: "dim" },
          { text: "verifying credentials… ok", tone: "dim" },
          { text: "access granted ✓", tone: "ok" },
          { text: "opening contact channel…", tone: "out" },
        ],
        action: { type: "scroll", href: "#contact" },
      };
    }
    default:
      return ask(raw, ctx);
  }
}

/** Tab completion: a unique match completes; several are returned as options. */
export function complete(input, ctx = defaults) {
  const list = commandList(ctx);
  const [, head, space, tail] = input.match(/^\s*(\S*)(\s+)?(.*)$/);
  if (!space) {
    const options = list.map((c) => c.name).filter((name) => name.startsWith(head.toLowerCase()));
    if (options.length === 1) {
      const command = list.find((c) => c.name === options[0]);
      return { value: command.args ? `${command.name} ` : command.name, options: [] };
    }
    return { value: input, options };
  }
  const command = list.find((c) => c.name === head.toLowerCase());
  if (!command?.args) return { value: input, options: [] };
  const options = command.args().filter((a) => a.startsWith(tail.toLowerCase()));
  if (options.length === 1) return { value: `${command.name} ${options[0]}`, options: [] };
  return { value: input, options };
}

/** ↑/↓ history. Blank lines and immediate repeats are not stored. */
export function createHistory(limit = 50) {
  const items = [];
  let cursor = 0;
  return {
    push(entry) {
      if (entry.trim() && items[items.length - 1] !== entry) items.push(entry);
      if (items.length > limit) items.shift();
      cursor = items.length;
    },
    prev() {
      if (!items.length) return "";
      cursor = Math.max(0, cursor - 1);
      return items[cursor];
    },
    next() {
      cursor = Math.min(items.length, cursor + 1);
      return items[cursor] ?? "";
    },
  };
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/hud/commands.test.js`
Expected: 26 PASS.

- [ ] **Step 5: The dialog** — create `src/hud/Console.jsx`:

```jsx
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useWorld, worldStore } from "../state/worldStore";
import { scrollToHash } from "../fx/scroll";
import { complete, createHistory, run } from "./commands";

const EASE = [0.16, 1, 0.3, 1];
const WELCOME = [{ text: "abhimanyu.model console — type 'help', or ask anything about my work", tone: "dim" }];
const TONE = { ok: "text-signal", err: "text-fg", dim: "text-dim", out: "text-mid" };
const FOCUSABLE = "a[href], button, input";

const close = () => worldStore.set({ consoleOpen: false });

/** Keeps Tab inside the dialog: wraps from the last focusable to the first and back. */
function trapFocus(container, event) {
  const items = [...container.querySelectorAll(FOCUSABLE)];
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function Line({ line }) {
  if (line.tone === "cmd") {
    return (
      <p className="text-fg">
        <span className="text-signal">$ </span>
        {line.text}
      </p>
    );
  }
  if (line.tone === "hit") {
    return (
      <div className="my-2 border-l border-signal/50 pl-3">
        <a
          href={line.href}
          onClick={close}
          className="text-fg underline decoration-line-2 underline-offset-4 hover:decoration-signal"
        >
          {line.text}
        </a>
        <span className="ml-2 text-dim">{line.score.toFixed(2)}</span>
        <p className="text-mid">{line.sub}</p>
      </div>
    );
  }
  return (
    <p className={TONE[line.tone]}>
      {line.tone === "err" && <span className="text-signal">✗ </span>}
      {line.text}
    </p>
  );
}

/**
 * The ⌘K console. ⌘K / Ctrl+K toggles it from anywhere, `/` opens it when you
 * are not typing in a field, and the HUD has a button. Commands are parsed in
 * commands.js; anything else is a question for the same BM25 search as the
 * hero, and its scores light the world. A proper modal: focus moves in, stays
 * in, and goes back to where it came from on close.
 */
export default function Console() {
  const open = useWorld((s) => s.consoleOpen);
  const [lines, setLines] = useState(WELCOME);
  const [value, setValue] = useState("");
  const [options, setOptions] = useState([]);
  const [history] = useState(createHistory);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const outputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        worldStore.set({ consoleOpen: !worldStore.get().consoleOpen });
        return;
      }
      const typing = e.target.closest?.("input, textarea, select, [contenteditable='true']");
      if (e.key === "/" && !typing && !worldStore.get().consoleOpen) {
        e.preventDefault();
        worldStore.set({ consoleOpen: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    inputRef.current?.focus();
    return () => opener?.focus?.({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [lines]);

  const append = (more) => setLines((previous) => [...previous, ...more].slice(-200));

  const perform = async (action) => {
    if (!action) return;
    if (action.type === "scroll") {
      setTimeout(() => {
        close();
        scrollToHash(action.href);
      }, 650);
    } else if (action.type === "open") {
      window.open(action.url, "_blank", "noopener,noreferrer");
    } else if (action.type === "copy") {
      try {
        await navigator.clipboard.writeText(action.text);
        append([{ text: "copied to clipboard", tone: "ok" }]);
      } catch {
        append([{ text: "clipboard blocked — select the address above", tone: "err" }]);
      }
    }
  };

  const submit = () => {
    const input = value;
    history.push(input);
    setValue("");
    setOptions([]);
    const out = run(input);
    if ("scores" in out) worldStore.set({ scores: out.scores });
    if (out.action?.type === "clear") {
      setLines([]);
      return;
    }
    if (input.trim()) append([{ text: input.trim(), tone: "cmd" }, ...out.lines]);
    perform(out.action);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.target === inputRef.current) {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        const next = complete(value);
        setValue(next.value);
        setOptions(next.options);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setValue(history.prev());
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setValue(history.next());
        return;
      }
    }
    if (e.key === "Tab") trapFocus(dialogRef.current, e);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="console"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-void/70 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="console-title"
            onKeyDown={onKeyDown}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="panel w-full max-w-[44rem] bg-panel"
          >
            <span aria-hidden="true" className="panel-ck" />
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5 label-mono text-dim">
              <h2 id="console-title">
                ⌘K · <span className="text-signal">console</span>
              </h2>
              <button type="button" onClick={close} aria-label="Close console" className="hover:text-fg">
                Esc
              </button>
            </div>
            <div
              ref={outputRef}
              data-lenis-prevent
              aria-live="polite"
              className="max-h-[50vh] overflow-y-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed"
            >
              {lines.map((line, i) => (
                <Line key={i} line={line} />
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="flex items-center gap-2 border-t border-line px-4 py-3 font-mono text-sm"
            >
              <label htmlFor="console-input" className="text-signal">
                $
              </label>
              <input
                id="console-input"
                ref={inputRef}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setOptions([]);
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="try 'help', or ask a question"
                className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-dim focus-visible:outline-none"
              />
            </form>
            {options.length > 0 && <p className="px-4 pb-3 font-mono text-xs text-dim">{options.join("   ")}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 6: A button in the HUD** — in `src/hud/Hud.jsx`:
  - Change the store import to `import { useWorld, worldStore } from "../state/worldStore";`.
  - Insert this button directly before the `<span className="live …">Live</span>` element:

```jsx
        <button
          type="button"
          onClick={() => worldStore.set({ consoleOpen: true })}
          aria-keyshortcuts="Meta+K Control+K /"
          className="hidden items-center gap-1.5 border border-line-2 px-2.5 py-1 label-mono text-dim transition-colors hover:border-signal hover:text-signal sm:inline-flex"
        >
          Console <kbd className="font-mono text-fg">⌘K</kbd>
        </button>
```

- [ ] **Step 7: Mount it** — in `src/App.jsx`:
  - Add `import Console from "./hud/Console";`.
  - Render `<Console />` directly after `<Boot />`.

- [ ] **Step 8: Lint, test, build**

Run: `npm run lint && npm test && npm run build`
Expected: clean; all PASS.

- [ ] **Step 9: Drive it** — at 1440×900 after the boot:
  1. Press `Control+K`. Expected: the console opens with focus in the input.
  2. Type `ls projects` + Enter. Expected: four project ids.
  3. Type `op` + Tab. Expected: `open `. Then `comp` + Tab → `open complaint-agent`, then Enter. Expected: the console closes about 0.65 s later and the page scrolls to the card.
  4. Reopen it with `/`. Type `what runs on-prem` + Enter. Expected: hits with `goto` links, and the world's token clusters light up if you're at the top.
  5. Press ArrowUp. Expected: the last command comes back.
  6. Press Tab from a hit link. Expected: focus stays inside the dialog.
  7. Press Escape. Expected: the console closes and focus returns to the element focused before.
  8. Type `sudo hire abhimanyu`. Expected: the sudo lines, then a scroll to `#contact`.
  9. Click the HUD `CONSOLE ⌘K` button. Expected: the console opens.
  10. While it's open, scroll the mouse wheel over the page. Expected: the page does not scroll.

- [ ] **Step 10: Commit**

```bash
git add src/hud/commands.js src/hud/commands.test.js src/hud/Console.jsx src/hud/Hud.jsx src/App.jsx
git commit -m "⌘K console: commands, completion, history, and search for everything else" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 20: Hardening — remove the transitional layer, audit, document

**Files:**
- Modify: `src/index.css`, `src/fx/Reveal.jsx`, `index.html`, `README.md`, `public/og.png`
- Delete: `src/fx/magma.js`, `src/fx/GlassCard.jsx`

**Interfaces:**
- Consumes: everything above. Produces the finished branch.

- [ ] **Step 1: Prove nothing uses the old layer**

```bash
grep -rnE "\b(text|bg|border|from|via|to|decoration|divide|ring|fill|stroke|placeholder)-(ink|mist|haze|link|slate|deep|abyss)\b" src
grep -rn "magma\|GlassCard\|glass\b\|glass-solid\|spotlight\|stretch-wide\|stretch-narrow\|beacon\|glow-signal\|drift-a\|drift-b\|node-float\|mask-y\|WordReveal" src --include=*.jsx --include=*.js
```

Expected: no output, apart from `src/fx/magma.js`, `src/fx/GlassCard.jsx` and `src/fx/Reveal.jsx` (the `WordReveal` definition) themselves. Fix any other hit by switching it to the Phosphor equivalent (`ink`→`void`, `mist`→`fg`, `haze`→`mid`, `slate`→`line-2`, `deep`→`panel`, `link`→`fg`) before continuing.

- [ ] **Step 2: Delete the dead modules**

```bash
git rm src/fx/magma.js src/fx/GlassCard.jsx
```

In `src/fx/Reveal.jsx`:
- Delete the `WordReveal` function and its doc comment.
- Keep `Reveal`.

- [ ] **Step 3: Strip the transitional CSS** — in `src/index.css` delete:
  - In `@theme`: the comment `/* Transitional: …` and the seven alias lines (`--color-abyss` … `--color-link`).
  - In `:root`: the comment `/* Transitional, for magma.js …` and the seven `--magma-*` lines.
  - The two `@utility stretch-wide` / `@utility stretch-narrow` blocks and their comment.
  - In the first `@layer components`: the rules `.glass`, `.glass-solid`, `.spotlight`, `.spotlight::before`, `.spotlight:hover::before, .spotlight:focus-within::before`, `.mask-y`, the `drift-a`, `drift-b` and `node-float` keyframes plus their classes, the `beacon` keyframes and `.beacon::after`, and their comments.
  - In that layer's reduced-motion block: change the `.marquee-track, .beacon::after` selector to `.marquee-track`, and delete the `.beacon::after { display: none; }` rule.
  - The whole `@layer components { .glow-signal … }` block.

  Keep `.mask-x`, `hero-rise`, `marquee`, `flow-pulse`, `denoise`, `word-hit`, `hit` and `caret`.

- [ ] **Step 4: Meta** — in `index.html`, change `<meta name="theme-color" content="#130b20" />` to `<meta name="theme-color" content="#050705" />`.

- [ ] **Step 5: Lint, test, build, budget**

Run: `npm run lint && npm test && npm run build`
Expected:
- Lint is clean and every test passes (120 across 13 files).
- The build output shows the main `index-*.js` at **≤ 165 kB gzip** and a separate `World-*.js` chunk.
- `grep -c "magma\|--color-ink" dist/assets/*.css` prints `0` for every file.

- [ ] **Step 6: Full visual pass** — run `npm run preview -- --port 5200 --strictPort` in the background, then open http://localhost:5200 in Playwright.
  1. **Desktop, 1440×900, normal motion.** Let the boot finish. Screenshot each section after centring it: top, stats, work (first and last card), pipeline, experience, skills, credentials, approach, contact.
     - Check 1: every section's kicker matches the HUD readout.
     - Check 2: the world's formation matches the layer.
     - Check 3: no text is hard to read over the network.
  2. **Phone, 390×844, `hasTouch`.** The same screenshots.
     - Check 1: no horizontal scroll — `document.documentElement.scrollWidth === 390`.
     - Check 2: the HUD shows the layer code and the menu works.
     - Check 3: there is no crosshair.
     - Check 4: tapping sends a pulse — `__world.frame.pulses` is not available in preview, so judge it visually.
  3. **Reduced motion** (`browser_emulate_media` `reducedMotion: "reduce"`, then clear sessionStorage and reload).
     - Check 1: no boot.
     - Check 2: all streamed and decoded text is visible immediately.
     - Check 3: the world cuts between formations rather than flying.
     - Check 4: the marquee is still.
  4. **Console errors.** `browser_console_messages` must list no errors on any of the three passes.
  5. **Frame rate and load.** On the desktop pass, with `#pipeline` centred, evaluate the snippet below. Expected: ≥ 50 fps on this machine (the spec's target is 60 on a mid-range laptop; below 50 here means lowering `neuronCount` or `dpr`).

     ```js
     new Promise((r) => {
       let n = 0;
       const t0 = performance.now();
       const f = () => (performance.now() - t0 < 2000 ? (n++, requestAnimationFrame(f)) : r(n / 2));
       requestAnimationFrame(f);
     })
     ```

     Then, on a fresh load, evaluate the snippet below. Expected: under 2500 ms.

     ```js
     new Promise((r) =>
       new PerformanceObserver((l) => r(Math.round(l.getEntries().at(-1).startTime))).observe({
         type: "largest-contentful-paint",
         buffered: true,
       }),
     )
     ```

  Fix anything that fails, re-run Step 5, and only then continue.

- [ ] **Step 7: Social preview** — still on the preview server, at 1200×630:
  1. Skip the boot (press a key) and wait 1 s.
  2. Type `What runs on-prem?` into the hero search and wait 1.5 s.
  3. Save the viewport screenshot as `public/og.png` (`browser_take_screenshot` with `filename: "public/og.png"`, `scale: "css"`).
  4. Read the file back and confirm it shows the Phosphor hero with an answer.

- [ ] **Step 8: README** — replace everything from the line `## The idea` up to (but not including) the line `### Adding a résumé` with:

````markdown
## The idea

The page is one forward pass through a model. Every section is a layer — the
hero is the input, the projects are attention heads, the pipeline is
inference, the career is a training log, the skills are weights, the
principles are the system prompt, and contact is the output — and a single 3D
network behind the page reshapes into each layer's formation as the camera
descends through it.

| Layer | Section | The network becomes |
| --- | --- | --- |
| L0 · input | Hero | clusters of the page's own passages, lit by search score |
| L1 · embedding | Stats, tools | vertical embedding vectors |
| L2 · attention | Work | a lattice in four heads; the card being read lights its head |
| L3 · inference | Pipeline | seven layers of neurons with a forward-pass sweep |
| L4 · training log | Experience | a falling loss ribbon |
| L5 · weights | Skills, Credentials | a weight matrix |
| SYS · system prompt | Approach | the same matrix, dimmed |
| L6 · output | Contact | three softmax bars |

Decoration never passes for a claim: token ids are hashes, the loss curve has
no values on it, the boot's counts are read from `content.js`, and the
softmax over contact links says on the page that it is a joke.

### Colour means activation

Phosphor: a near-black ground (`void`), bone-green text (`fg`, `mid`, `dim`),
hairlines (`line`, `line-2`), and one acid-lime signal. `rule` is for lines
only — it is too dim for text. Hue is spent on one thing: activation. The
six `--act-*` stops run from a cold olive miss to a white-hot hit, and the
world, the search results, the pipeline's scores and the eval bars all read
from them. `src/fx/activation.js` turns a 0–1 score into a colour or a bar,
and holds the same stops as hex for WebGL — a test fails if the two drift.

### Type

Geist for display and body, Geist Mono for every label, readout and the
console. Display type is set tight (−0.045em); small labels are mono,
uppercase and tracked out (`label-mono`).

### The world (`src/world/`)

| File | What it does |
| --- | --- |
| `World.jsx` | The fixed, transparent canvas behind the page and the camera rig. Pauses when the tab is hidden. |
| `LazyWorld.jsx` | Loads the world after first paint, as its own chunk; never without WebGL. |
| `Network.jsx` | One point cloud that morphs between formations, plus the inference edges. All seven formations are uploaded once; changing layer re-points two attributes. |
| `formations.js` | Every formation, seeded. The token formation is built on `retrieval/layout.js`, so search lights real passages. |
| `cameraPath.js` | Scroll station → camera position, eased so it settles on each layer. |
| `Gates.jsx` | Hairline floors between layers that the camera descends through. |
| `tier.js` | Phones, narrow screens and ≤4-core machines get 3,000 neurons instead of 12,000 and a straight-down camera. |

### The bridge (`src/state/worldStore.js`)

The page and the world share one tiny store. Coarse state — layer, boot,
console, scores, active project — goes through `set` and `subscribe`, so the
HUD can render from it. Per-frame state — the scroll station, the pointer,
pulses — is written into a mutable `frame` object that the world reads every
frame, so scrolling and moving the mouse never re-render React.

### Scrolling (`src/fx/ScrollDirector.jsx`)

Lenis smooths the scroll and runs on GSAP's ticker; one ScrollTrigger per layer
turns the scroll position into the station and the current layer. It also
routes in-page links clear of the HUD and locks scrolling while the boot runs
or the console is open.

### Signature moments

| File | What it does |
| --- | --- |
| `hud/Boot.jsx` | Once per session: loads the real counts, tokenizes the name, reports ready, wipes. Any key skips. |
| `fx/Probe.jsx` | The cursor is a probe: a crosshair with coordinates, brackets that snap to interactive targets, and pulses sent into the network. Touch taps pulse too. |
| `fx/StreamText.jsx` | Paragraphs generate token by token on first view, with a caret and a real tok/s readout. |
| `fx/Decode.jsx` | Headings resolve out of glyph noise on first view and on hover. |
| `hud/Console.jsx` | ⌘K / Ctrl+K or `/`. `help`, `ls projects`, `open <project>`, `cat experience`, `skills`, `contact`, `email`, `github`, `linkedin`, `clear`, `sudo hire abhimanyu`. Anything else is a question for the search. Commands live in `hud/commands.js`. |
| `hud/Hud.jsx` | The fixed bar: layer readout, progress segments, links, console. |

All streamed and decoded text is in the DOM as real text from the start; only
the visible copy animates.

### The search (`src/retrieval/`)

| File | What it does |
| --- | --- |
| `corpus.js` | Cuts the page into ~50 passages, built from `content.js` and `site.config.js` so it cannot drift from what is rendered. Each keeps the anchor "Go to source" scrolls to. |
| `search.js` | Tokeniser, a small stemmer, BM25 (k1 1.2, b 0.75), and a hand-written expansion table standing in for the LLM query rewriting the real systems do. Also prefix matching, so a half-typed word still finds something. |
| `layout.js` | TF-IDF vectors and a seeded force-directed layout: passages pull together in proportion to how similar their text is. The world's input layer is built on it. |

It is honest on purpose: no model, no network, and the results say
"retrieved, not generated". The top three are one passage per source; the
world still lights every passage that scored. To add a suggestion, edit
`SUGGESTIONS` in `Hero.jsx`. To teach the search a synonym, add a line to
`EXPAND_SOURCE` in `search.js`.

The relevance uniform has 63 usable slots; a test fails if the corpus outgrows
it.

### Reduced motion

`prefers-reduced-motion: reduce` skips the boot, shows streamed and decoded
text immediately, turns off Lenis, the scanlines, the marquee and the probe's
pulses, and makes the world cut between formations at each layer instead of
flying between them. The search, the console and every link work the same.

````

Also replace the `## Running it` code block with:

````markdown
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the pure modules
npm run build    # production build into dist/
npm run preview  # serve the built output
npm run lint
```
````

And in the "Where things live" table, replace the rows for `src/index.css` and `src/fx/` with these four rows:

```markdown
| `src/index.css` | Design tokens (`@theme`), the activation ramp, Phosphor primitives (`panel`, `chip`, buttons), effect CSS |
| `src/world/` | The 3D network behind the page |
| `src/hud/` | HUD, boot, console |
| `src/fx/` | Scroll, probe, text effects, Panel, activation colours |
```

Finally, change the intro paragraph's second sentence to: "React 19, Vite, Tailwind v4, a react-three-fiber world behind the whole page, and GSAP-driven scroll."

- [ ] **Step 9: Final verification**

Run: `npm run lint && npm test && npm run build && git status --short`
Expected:
- Lint is clean and all tests pass.
- The build succeeds within budget.
- `git status` lists only the files changed in this task.

- [ ] **Step 10: Commit**

```bash
git add -A src index.html README.md public/og.png
git commit -m "Remove the transitional palette, refresh docs and social preview" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
