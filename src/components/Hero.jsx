import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Magnetic from "../fx/Magnetic";
import AskConsole from "./hero/AskConsole";
import Results from "./hero/Results";
import { search, tokenize } from "../retrieval/search";
import { site } from "../site.config";
import { worldStore } from "../state/worldStore";

/** Questions a hiring manager would actually ask. The first one plays itself. */
const SUGGESTIONS = ["What runs on-prem?", "How is RAG evaluated?", "LangGraph agents", "Measured results"];

const TYPE_MS = 38;
const DEMO_AFTER_MS = 3400;
const EASE = [0.16, 1, 0.3, 1];

/**
 * The page as a retrieval system over itself.
 *
 * The search box runs BM25 over every passage on the page; the 3D space behind
 * it is those same passages, and lights up by score as you type. On a wide
 * screen, if nobody has touched the box a few seconds after load, it types the
 * first suggestion itself — once per visit — so the idea explains itself.
 */
export default function Hero() {
  const inputRef = useRef(null);
  const typer = useRef(null);
  const touched = useRef(false);
  const reduced = Boolean(useReducedMotion());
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

  // The self-typing demo: wide screens with a mouse only, where the answer has
  // room beside the scene, and never under reduced motion.
  useEffect(() => {
    if (reduced) return;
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
  }, [reduced, typeOut]);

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
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 md:pt-32"
    >
      {/* Scrims: the copy stays readable wherever the space drifts, and the
          hero's foot fades into the page instead of ending on a hard edge. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/55 to-ink/90 md:bg-gradient-to-r md:from-ink md:from-25% md:via-ink/60 md:via-50% md:to-transparent md:to-75%"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink"
      />

      <div className="relative mx-auto w-full max-w-[1200px] px-6">
        <div className="max-w-[42rem]">
          <p
            className="hero-rise mb-7 flex items-center gap-2.5 text-sm text-haze"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="beacon relative inline-block size-2 rounded-full bg-signal" />
            {site.availability}
          </p>

          <h1 className="text-display font-[780] text-balance text-mist stretch-wide">
            {words.map((word, i) => {
              const hit = tokenize(word).some((t) => typed.has(t));
              return (
                <span key={`${word}-${i}`}>
                  <span
                    className={`denoise inline-block transition-[color,text-shadow] duration-500 ${hit ? "word-hit" : ""}`}
                    style={{ animationDelay: `${0.15 + i * 0.07}s` }}
                  >
                    {word}
                  </span>
                  {i < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </h1>

          <div className="hero-rise mt-9" style={{ animationDelay: "0.85s" }}>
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
          <div className="hero-rise mt-7" style={{ animationDelay: "1s" }}>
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
                  <p className="max-w-[34rem] text-lede text-haze">{site.lede}</p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Magnetic>
                      <a
                        href="#work"
                        className="inline-block rounded-full bg-signal px-7 py-3 font-semibold text-ink transition-colors hover:bg-signal/85"
                      >
                        See the work
                      </a>
                    </Magnetic>
                    <Magnetic>
                      <a
                        href="#contact"
                        className="inline-block rounded-full border border-slate px-7 py-3 font-medium text-mist transition-colors hover:border-haze hover:bg-deep/60"
                      >
                        Get in touch
                      </a>
                    </Magnetic>
                    {site.resumeUrl && (
                      <a
                        href={site.resumeUrl}
                        className="px-3 py-3 text-mist underline decoration-slate underline-offset-4 transition-colors hover:decoration-signal"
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
