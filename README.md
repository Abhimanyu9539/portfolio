# Portfolio — Abhimanyu Dasarwar

Single-page portfolio for an AI engineer. React 19, Vite, Tailwind v4, a
react-three-fiber hero scene, and a set of scroll- and cursor-driven effects.

The hero is a working retrieval system over the page itself: type a question
and BM25 ranks every passage on the site, in the browser, while a 3D map of
those passages lights up by score.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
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
| `src/index.css` | Design tokens (`@theme`), the magma ramp, the `glass`/`spotlight` surfaces, keyframes |
| `src/fx/` | Reusable effects, used by every section |
| `src/components/` | The sections themselves |

Editing copy should rarely mean touching a component — the two data files cover
almost everything on the page.

## The idea

The page is a retrieval system over itself. Every passage on it — each
project's problem, build and result, each role's bullets, the skills, the
pipeline stages, the principles — is indexed, laid out in 3D, and searchable
from the hero. A hiring manager can ask *what runs on-prem?* and get three
cited passages and a link to each, which says more about a retrieval engineer
than a paragraph claiming to be one.

### Colour means relevance

The palette is an aubergine ground, bone text, and the **magma** colormap —
the scale attention heatmaps are plotted in — as six `--magma-*` stops in
`index.css`. Hue is spent on one thing only: how well something scored. The
3D scene, the search results, the pipeline's BM25 and dense scores, and the
eval bars all read from the same ramp, so cold violet always means a miss and
pale gold always means a hit. `src/fx/magma.js` turns a 0–1 score into a CSS
colour or a bar background without restating any hex value.

### Type

Archivo, one variable family on two axes. Display type is set wide (116%) and
heavy, small labels narrow (84%) — the `stretch-wide` / `stretch-narrow`
utilities. In search results each query word is set at a weight proportional
to its IDF in this corpus, so the words that did the work read heaviest.

### Effects (`src/fx/`)

| File | What it does |
| --- | --- |
| `SmoothScroll.jsx` | Lenis inertial scrolling; also routes in-page anchors so they land clear of the fixed nav |
| `Cursor.jsx` | Replaces the system cursor with a dot and trailing ring; widens over links, shows a label for `data-cursor="…"` |
| `Ambient.jsx` | Fixed dot grid and two drifting glows behind everything — this is what the glass surfaces blur |
| `GlassCard.jsx` | The page's one surface; writes `--mx`/`--my` on pointer move for the border spotlight |
| `Tilt.jsx` | Perspective tilt toward the cursor |
| `Magnetic.jsx` | Pulls a button a few pixels toward the cursor |
| `Reveal.jsx` | `Reveal` for blocks, `WordReveal` for headings |
| `CountUp.jsx` | Counts a figure up once, on first view |

Pointer-driven effects write to refs, CSS variables or motion values — never
React state — so moving the mouse never triggers a re-render.

### The search (`src/retrieval/`)

| File | What it does |
| --- | --- |
| `corpus.js` | Cuts the page into ~50 passages, built from `content.js` and `site.config.js` so it cannot drift from what is rendered. Each keeps the anchor "Go to source" scrolls to. |
| `search.js` | Tokeniser, a small stemmer, BM25 (k1 1.2, b 0.75), and a hand-written expansion table standing in for the LLM query rewriting the real systems do. Also prefix matching, so a half-typed word still finds something. |
| `layout.js` | TF-IDF vectors and a seeded force-directed layout: passages pull together in proportion to how similar their text is. Positions are computed, not placed. |

It is honest on purpose: no model, no network, and the results say
"retrieved, not generated". The hero's own headline is not indexed — a result
whose source is the box you typed into is not an answer.

The top three are one passage per source, so they point at three different
places on the page; the 3D scene still lights every passage that scored.

To add a suggestion, edit `SUGGESTIONS` in `Hero.jsx`. To teach the search a
synonym, add a line to `EXPAND_SOURCE` in `search.js` — written in plain words,
and run through the same tokeniser at load.

### The hero scene

`LatentSpace.jsx`. Each passage is a faceted crystal; the particles around it
are its neighbourhood and share its score. The query is a small light. With
the box empty it follows the cursor, warms what it passes, and names the
nearest passage; with a question it moves to the passages that answered, the
space pans them into view, and labels pin the top three. Relevance reaches the
GPU as one 64-float uniform array, so a new query costs a few dozen floats,
not a geometry rebuild.

On load the whole index unfolds from a single point — the page's one
orchestrated moment — and the headline arrives out of blur, the way a
diffusion sample does. On a wide screen with a mouse, if nobody touches the
search a few seconds in, it types its first suggestion itself, once per visit.

The scene pauses when the hero scrolls out of view, renders on demand under
`prefers-reduced-motion`, and falls back to a CSS gradient without WebGL —
the search still works either way. `three` is a lazy chunk, so the page
paints before it arrives.

### The project deck

The four project cards are **sticky siblings in one container**, each pinned a
few pixels lower than the last, so a card stays put while the next scrolls up
and covers it. Scroll progress is measured on the container, not the cards — a
sticky element's own rect stops moving and would read as frozen. Deck cards use
`glass-solid` rather than `glass`: stacked translucent cards show every card
beneath them at once.

Below `md` the deck is a plain stack, and the tilt and custom cursor are off.

### Reduced motion

`prefers-reduced-motion: reduce` turns off Lenis, the custom cursor, tilt and
magnetic pull; renders reveals and counters at their final values immediately;
stops the marquee, the ambient drift and the beacon; and drops the deck to a
normal stack. In the hero it skips the intro and the self-typing demo, sets
suggestions instantly instead of typing them, and redraws the scene once per
query rather than animating.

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
