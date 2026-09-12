import { lazy, Suspense, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import Magnetic from "../fx/Magnetic";
import { site } from "../site.config";

const EmbeddingSpace = lazy(() => import("./hero/EmbeddingSpace"));

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

/** Shown while the scene loads, and instead of it when WebGL is unavailable. */
function SceneFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        background: [
          "radial-gradient(44% 44% at 60% 46%, color-mix(in srgb, var(--color-link) 22%, transparent), transparent 70%)",
          "radial-gradient(18% 18% at 57% 52%, color-mix(in srgb, var(--color-signal) 30%, transparent), transparent 70%)",
        ].join(", "),
      }}
    />
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { amount: 0.15 });
  const reduced = useReducedMotion();
  const [webgl] = useState(hasWebGL);

  // Staggered entrance, in order down the column.
  const step = (i) => ({ animationDelay: `${0.08 + i * 0.09}s` });

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-[92svh] items-center overflow-hidden pt-28 pb-20 md:pt-32"
    >
      {/* The scene bleeds off the right edge and sits behind the copy. */}
      <div className="absolute inset-0 md:left-[36%]">
        {webgl ? (
          <Suspense fallback={<SceneFallback />}>
            <EmbeddingSpace active={inView} reduced={Boolean(reduced)} />
          </Suspense>
        ) : (
          <SceneFallback />
        )}
      </div>
      {/* Scrim: keeps the headline readable wherever the cloud drifts. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-ink from-20% via-ink/60 to-ink/80 md:bg-gradient-to-r md:from-ink md:from-42% md:via-ink/45 md:to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1200px] px-6">
        <div className="max-w-[38rem]">
          <p className="hero-rise mb-6 flex items-center gap-2.5 text-sm text-haze" style={step(0)}>
            <span className="inline-block size-1.5 rounded-full bg-signal" />
            {site.availability}
          </p>

          <h1 className="hero-rise text-display font-semibold text-mist" style={step(1)}>
            {site.headline}
          </h1>

          <p className="hero-rise mt-7 max-w-[33rem] text-lede text-haze" style={step(2)}>
            {site.lede}
          </p>

          <p
            className="hero-rise mt-4 max-w-[33rem] text-[0.95rem] leading-relaxed text-mist/70"
            style={step(3)}
          >
            {site.proof}
          </p>

          <div className="hero-rise mt-10 flex flex-wrap items-center gap-3" style={step(4)}>
            <Magnetic>
              <a
                href="#work"
                className="inline-block rounded-full bg-signal px-7 py-3 font-medium text-ink transition-colors hover:bg-signal/85"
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
        </div>

        <p
          className="hero-rise mt-16 max-w-[21rem] text-sm leading-relaxed text-haze/75 md:absolute md:right-6 md:bottom-0 md:mt-0 md:text-right"
          style={{ animationDelay: "1.05s" }}
        >
          Each dot is a document. The bright one is your question, linked to its nearest matches.
        </p>
      </div>
    </section>
  );
}
