# Portfolio — Abhimanyu Dasarwar

Single-page portfolio for an AI engineer. React 19, Vite, Tailwind v4, a
react-three-fiber hero scene, and a set of scroll- and cursor-driven effects.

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
| `src/index.css` | Design tokens (`@theme`), the `glass`/`spotlight` surfaces, keyframes |
| `src/fx/` | Reusable effects, used by every section |
| `src/components/` | The sections themselves |

Editing copy should rarely mean touching a component — the two data files cover
almost everything on the page.

## The idea

In the hero, a warm query point follows the cursor through a cloud of document
embeddings and links to its nearest neighbours. The rest of the page carries
that through: the cursor *is* that query point, surfaces light up where it is,
and the skills map draws the same nearest-neighbour links in 2D.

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

### The hero scene

A cloud of points stands in for a document embedding space. The query point
follows the cursor and redraws links to its eight nearest neighbours every
frame; when the pointer goes idle it drifts on its own path. The scene pauses
rendering when the hero scrolls out of view, renders one static frame under
`prefers-reduced-motion`, and falls back to a CSS gradient when WebGL is
unavailable. `three` is a lazy chunk, so the page paints before it arrives.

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
normal stack.

### Adding a résumé

Drop the PDF at `public/resume.pdf` and set `resumeUrl: "/resume.pdf"` in
`src/site.config.js`. The download button renders only when that is set, so the
site never offers a link that 404s. Project `demo` and `github` links in
`src/content.js` work the same way — omit the key and no link is rendered.

### Social preview

`public/og.png` is a 1200×630 capture of the hero. If the hero changes
noticeably, retake it: run `npm run preview` and screenshot the page at that
viewport size.

## Deploying

A static site with no client-side routing, so no redirect rules are needed.

- **Netlify** — `netlify.toml` sets the build command and publish directory.
- **Vercel** — detected automatically as a Vite project. No configuration.

`dist/` is gitignored; the host builds from source.
