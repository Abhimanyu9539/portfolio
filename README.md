# Portfolio — Abhimanyu Dasarwar

Single-page portfolio for an AI engineer. React 19, Vite, Tailwind v4, a
react-three-fiber world behind the whole page, and GSAP-driven scroll.

The hero is a working retrieval system over the page itself: type a question
and BM25 ranks every passage on the site, in the browser, while a 3D map of
those passages lights up by score.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the pure modules
npm run build    # production build into dist/
npm run preview  # serve the built output
npm run lint
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/site.config.js` | Name, contact details, hero copy, résumé link |
| `src/content.js` | Projects, experience, skills, stats, tools, principles |
| `src/retrieval/` | The hero's search: corpus, BM25, and the 3D layout of passages |
| `src/index.css` | Design tokens (`@theme`), the activation ramp, Phosphor primitives (`panel`, `chip`, buttons), effect CSS |
| `src/world/` | The 3D network behind the page |
| `src/hud/` | HUD, boot, console |
| `src/fx/` | Scroll, probe, text effects, Panel, activation colours |
| `src/components/` | The sections themselves |

Editing copy should rarely mean touching a component — the two data files cover
almost everything on the page.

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

### Adding a résumé

Drop the PDF at `public/resume.pdf` and set `resumeUrl: "/resume.pdf"` in
`src/site.config.js`. The download button renders only when that is set, so the
site never offers a link that 404s. Project `demo` and `github` links in
`src/content.js` work the same way — omit the key and no link is rendered.

### Social preview

`public/og.png` is a 1200×630 capture of the hero with a search answered. If
the hero changes noticeably, retake it: run `npm run preview`, type a
suggestion, and screenshot the page at that viewport size.

## Deploying

A static site with no client-side routing, so no redirect rules are needed.

- **Netlify** — `netlify.toml` sets the build command and publish directory.
- **Vercel** — detected automatically as a Vite project. No configuration.

`dist/` is gitignored; the host builds from source.
