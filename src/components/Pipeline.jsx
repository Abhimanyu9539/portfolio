import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { pipeline } from "../content";
import { magmaBar, magmaCss } from "../fx/magma";

const STEP_MS = 4200;
const EASE = [0.16, 1, 0.3, 1];

/** Policy and case records are two different corpora; the badge says which. */
function Kind({ kind }) {
  const policy = kind === "policy";
  return (
    <span
      className={`shrink-0 rounded-sm px-1.5 py-0.5 text-[0.7rem] font-medium stretch-narrow ${
        policy ? "bg-link/15 text-link" : "bg-signal/15 text-signal"
      }`}
    >
      {policy ? "Policy" : "Case"}
    </span>
  );
}

/**
 * One retrieved passage. Everything optional is genuinely optional — a lane hit
 * has a score, a fused hit has provenance, a reranked hit has a movement — so
 * one row serves all three stages instead of three near-identical ones.
 */
function Passage({ doc, rank, score, from, move, dropped, delay }) {
  const reduced = useReducedMotion();

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: dropped ? 0.35 : 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
      className={`flex items-center gap-3 rounded-panel border px-3 py-2.5 ${
        dropped ? "border-slate/25 bg-transparent" : "border-slate/40 bg-ink/45"
      }`}
    >
      {/* A dropped passage keeps the rank column so its title still lines up
          with the ones above it — it just has no rank to put in it. */}
      {(rank != null || dropped) && (
        <span className="w-5 shrink-0 text-xs text-haze/60 tabular-nums">
          {dropped ? "—" : rank}
        </span>
      )}

      <Kind kind={doc.kind} />

      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-sm ${
            dropped ? "text-haze/70 line-through decoration-haze/40" : "text-mist"
          }`}
        >
          {doc.title}
        </span>
        <span className="block truncate text-xs text-haze/70">{doc.ref}</span>
      </span>

      {score != null && (
        <span className="flex shrink-0 items-center gap-2">
          <span className="hidden h-1 w-20 overflow-hidden rounded-full bg-ink/80 sm:block">
            <motion.span
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: delay + 0.15, ease: EASE }}
              className="block h-full origin-left rounded-full"
              style={{ width: `${score * 100}%`, ...magmaBar(score) }}
            />
          </span>
          <span
            className="w-8 text-right text-xs tabular-nums"
            style={{ color: magmaCss(score) }}
          >
            {score.toFixed(2)}
          </span>
        </span>
      )}

      {from && <span className="hidden shrink-0 text-xs text-haze/70 sm:block">{from}</span>}

      {move != null && move !== 0 && (
        <span
          className={`flex shrink-0 items-center gap-0.5 text-xs tabular-nums ${
            move > 0 ? "text-signal" : "text-haze/60"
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
      <p className="text-lede leading-snug text-balance text-mist md:text-title md:font-semibold">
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
            className="flex items-start gap-3 text-sm leading-relaxed text-haze"
          >
            <span className="mt-[0.4rem] size-1.5 shrink-0 rounded-full bg-link/70" />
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
              <span
                className={`text-sm font-medium ${
                  lane.tone === "signal" ? "text-signal" : "text-link"
                }`}
              >
                {lane.name}
              </span>
              <span className="text-xs text-haze/70">{lane.hint}</span>
            </p>
            <ul className="space-y-2">
              {lane.hits.map((hit, i) => (
                <Passage
                  key={hit.doc}
                  doc={docs[hit.doc]}
                  rank={i + 1}
                  score={hit.score}
                  delay={li * 0.08 + i * 0.07}
                />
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
          <Passage
            key={hit.doc}
            doc={docs[hit.doc]}
            rank={i + 1}
            from={hit.from}
            move={hit.move}
            delay={i * 0.08}
          />
        ))}
        {stage.dropped?.map((id, i) => (
          <Passage
            key={id}
            doc={docs[id]}
            rank={null}
            dropped
            delay={(stage.hits.length + i) * 0.08}
          />
        ))}
      </ul>
    );
  }

  return (
    <div>
      <p className="text-[0.98rem] leading-relaxed text-mist">{stage.text}</p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs text-haze/70">Grounded in</span>
        {stage.cites.map((id) => (
          <span
            key={id}
            className="inline-flex items-center gap-2 rounded-full border border-slate/50 bg-ink/50 px-3 py-1 text-xs text-haze"
          >
            <Kind kind={docs[id].kind} />
            {docs[id].title}
          </span>
        ))}
      </div>
    </div>
  );
}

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
    <section
      id="pipeline"
      ref={ref}
      className="relative border-y border-slate/25 bg-deep/25 py-24 md:py-32"
    >
      <SectionHeading
        id="pipeline"
        title="What happens to a question"
        summary="The retrieval path behind the complaint agent, one stage at a time. Click any stage to stop and look at it."
      />

      <div className="mx-auto mt-12 max-w-[1100px] px-6">
        {/* the question, and the transport */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-glass border border-slate/40 bg-ink/50 px-5 py-4">
          <p className="min-w-0 flex-1 text-sm text-haze">
            <span className="mr-2 text-haze/70">Question</span>
            <span className="text-mist">{pipeline.question}</span>
          </p>
          <button
            type="button"
            onClick={() => (done ? replay() : setPlaying((p) => !p))}
            aria-label={done ? "Replay the walkthrough" : playing ? "Pause" : "Play"}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate/50 px-4 py-2 text-xs text-mist transition-colors hover:border-haze hover:bg-deep/60"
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

        {/* stage rail */}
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
                  className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "bg-signal font-semibold text-ink"
                      : past
                        ? "text-mist hover:bg-deep/60"
                        : "text-haze/60 hover:bg-deep/60 hover:text-mist"
                  }`}
                >
                  <span className="tabular-nums">{i + 1}</span>
                  <span className="ml-1.5 hidden sm:inline">{s.name}</span>
                </button>
                {i < total - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px w-2 sm:w-3 ${past ? "bg-signal/60" : "bg-slate/50"}`}
                  />
                )}
              </li>
            );
          })}
        </ol>

        {/* the stage itself */}
        <div className="mt-6 rounded-glass border border-slate/40 bg-ink/40 p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="text-base font-semibold text-mist">{stage.name}</h3>
                <p className="max-w-[62ch] text-sm leading-relaxed text-haze">{stage.caption}</p>
              </div>
              <div className="min-h-[15rem] md:min-h-[16rem]">
                <StageBody stage={stage} docs={pipeline.docs} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-haze/60">{pipeline.disclaimer}</p>
      </div>
    </section>
  );
}
