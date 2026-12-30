# Portfolio of Abhimanyu Dasarwar

A single-page portfolio for an AI Engineer, ML Engineer and Data Scientist: https://abhimanyu9539.github.io/portfolio/

A robot answers questions about the work, and each of the five projects has a small demo. It is plain JavaScript built with Vite. The only runtime libraries are three.js, for the robot, and the Instrument Sans font. Nothing is loaded from another server.

## Running it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the content, the search and the network
npm run lint
npm run build    # production build into dist/
npm run preview  # serve the built site
```

## Changing the words

Almost everything on the page comes from two files:

| File | What it holds |
| --- | --- |
| `src/data.js` | Name, contact details, projects, jobs, skills, education, certificates, and what each tool is and where it was used |
| `src/search.js` | The robot's six suggested questions and their answers, and the search itself |

The tests fail if a tool is shown without an explanation, or if the page claims a tool was used that no project or job lists.

### Adding a résumé

Put the PDF at `public/resume.pdf` and set `resume: 'resume.pdf'` in `src/data.js`. The download button appears only when that is set. Whatever is in the PDF becomes public.

## Where things live

| File | What it does |
| --- | --- |
| `src/main.js` | Builds the page and connects the parts |
| `src/style.css` | All styles. Colours for light and dark sit at the top |
| `src/theme.js` | The same colours for the drawings |
| `src/ask.js`, `src/search.js` | The question box. BM25 search over the page's own text, in the browser. Nothing is generated |
| `src/robot.js`, `src/face.js`, `src/flat.js` | The 3D robot with its gestures and moods, its face, and the flat drawing that stands in until it loads or where 3D cannot run |
| `src/tokens.js` | The background tokens that orbit the pointer |
| `src/attention.js`, `src/attend.js` | Self-attention computed on one sentence, softmax(Q·Kᵀ) in two layers with three heads, and the section that shows it. The vectors are set by hand |
| `src/net.js`, `src/brain.js` | A tiny neural network that picks the colours of the background and the light on the robot's chest |
| `src/demos.js` | The step-by-step demo in each project |
| `src/diagrams.js` | The architecture diagrams under the demos, from `src/assets/`, and the popup they open in |
| `src/meet.js` | The end of the page: the robot comes down, waves, and reacts to each way of getting in touch |
| `src/work.js` | The experience road and its moving pictures |
| `src/skills.js`, `src/scenes.js`, `src/chip.js` | The cloud of tools, the picture for each skill, and the cards that explain a tool |
| `src/ticker.js` | One clock for every moving picture. Only what is on screen is drawn |
| `src/logos.js`, `src/glyphs.js` | Tool logos from Simple Icons (CC0), and the line icons |

The Resolvr and Select AI demos show recorded runs of their public demo projects, on made-up data. The others are illustrations. Nothing comes from production servers.

## Light, dark and reduced motion

The page follows the system's light or dark setting until a visitor presses the button, and then remembers their choice. With `prefers-reduced-motion`, nothing moves by itself and every demo rests on its last step.

## Social preview

`public/og.png` is a 1200×630 picture of the opening screen. Retake it if that changes noticeably. `index.html` gives its full address, so update that if the site moves.

## Deploying

Every push to `main` builds the site and publishes it to GitHub Pages at `/portfolio/` (`.github/workflows/pages.yml`). Netlify and Vercel can also build it with no extra settings.
