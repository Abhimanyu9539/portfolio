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
