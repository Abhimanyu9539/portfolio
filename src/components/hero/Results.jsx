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
