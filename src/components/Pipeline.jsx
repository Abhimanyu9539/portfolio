import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, Pause, Play, RotateCcw } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Panel from "../fx/Panel";
import StreamText from "../fx/StreamText";
import { pipeline } from "../content";
import { actBar, actCss } from "../fx/activation";
import { frame } from "../state/worldStore";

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
          <div key={lane.name} className="min-w-0">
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

  // Tell the world which stage is lit; a plain write, read by the render loop.
  useEffect(() => {
    frame.stage = total > 1 ? index / (total - 1) : 0;
  }, [index, total]);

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

        <div className="relative isolate mt-6">
          <div aria-hidden="true" className="heading-scrim -inset-y-6 -left-6 -right-6" />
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
        </div>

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

        <div className="relative isolate mt-4">
          <div aria-hidden="true" className="heading-scrim -inset-y-6 -left-6 -right-6" />
          <p className="text-xs leading-relaxed text-dim">{pipeline.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}
