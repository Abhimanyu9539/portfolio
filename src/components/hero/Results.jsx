import { motion, useReducedMotion } from "motion/react";
import { excerpt, markTerms, readQuery } from "../../retrieval/search";
import { magmaBar, magmaCss } from "../../fx/magma";

const EASE = [0.16, 1, 0.3, 1];
const SHOWN_EXPANSIONS = 6;

/**
 * How the query was read. Each word is set at a weight proportional to its
 * IDF — the rarer, and so the more telling, a term is in this corpus, the
 * heavier it reads. Stopwords stay light; a word the index has never seen is
 * struck through.
 */
function QueryReadout({ query }) {
  return (
    <p className="text-[1.05rem] leading-snug text-mist" aria-label={`Query: ${query}`}>
      {readQuery(query).map((part, i) => {
        if (part.space) return <span key={i}>{part.text}</span>;
        if (part.kind === "term") {
          return (
            <span
              key={i}
              style={{ fontWeight: Math.round(380 + part.weight * 480), color: magmaCss(0.35 + part.weight * 0.65) }}
            >
              {part.text}
            </span>
          );
        }
        return (
          <span
            key={i}
            className={`font-light text-haze/60 ${part.kind === "unknown" ? "line-through decoration-haze/40" : ""}`}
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
      className="grid grid-cols-[1.5rem_1fr] gap-x-3 border-t border-slate/40 py-4 first:border-t-0 first:pt-1"
    >
      <span
        className="pt-px text-lg leading-none font-bold tabular-nums stretch-wide"
        style={{ color: magmaCss(relevance) }}
      >
        {rank}
      </span>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <p className="truncate text-[0.95rem] font-semibold text-mist">{passage.source}</p>
          <span className="shrink-0 text-xs text-haze tabular-nums">{relevance.toFixed(2)}</span>
        </div>
        <p className="mt-0.5 truncate text-xs text-haze stretch-narrow">{passage.facet}</p>
        <span className="mt-2.5 block h-[3px] w-full overflow-hidden rounded-full bg-deep">
          <motion.span
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: delay + 0.1, ease: EASE }}
            className="block h-full origin-left rounded-full"
            style={{ width: `${relevance * 100}%`, ...magmaBar(relevance) }}
          />
        </span>
        <p className="mt-3 text-sm leading-relaxed text-haze">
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
        <a
          href={passage.href}
          className="mt-2 inline-block text-sm text-link underline decoration-link/35 underline-offset-4 transition-colors hover:decoration-link"
        >
          Go to source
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
      <div className="rounded-glass border border-slate/60 bg-ink/80 p-5 backdrop-blur-md">
        <QueryReadout query={result.query} />
        <p className="mt-3 text-sm leading-relaxed text-haze">
          Nothing on this page matches that. Struck-through words are not in the index. Try a
          tool name, or one of these:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onPick(s)}
              className="rounded-full border border-slate/70 px-3 py-1 text-sm text-haze transition-colors hover:border-haze/70 hover:text-mist"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const expansions = result.expanded.slice(0, SHOWN_EXPANSIONS);

  return (
    <section
      aria-label="Search results"
      className="rounded-glass border border-slate/60 bg-ink/80 p-5 backdrop-blur-md md:p-6"
    >
      <QueryReadout query={result.query} />
      {expansions.length > 0 && (
        <p className="mt-2 text-xs leading-relaxed text-haze/80">
          Also searched for {expansions.join(", ")}
          {result.expanded.length > SHOWN_EXPANSIONS ? ", and more" : ""}
        </p>
      )}

      <ol className="mt-4">
        {result.hits.map((hit, i) => (
          <Hit key={hit.passage.id} hit={hit} rank={i + 1} delay={i * 0.07} />
        ))}
      </ol>

      <p className="mt-1 border-t border-slate/40 pt-3 text-xs leading-relaxed text-haze/75">
        Retrieved, not generated: BM25 over {result.total} passages from this page, ranked in your
        browser. The brighter a crystal in the space, the higher it scored.
      </p>
    </section>
  );
}
