import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { isMetric, streamDuration, streamTokens } from "./text";
import { useWorld } from "../state/worldStore";

/**
 * A paragraph that generates itself token by token the first time it scrolls
 * into view, the way a model's output arrives. Every token is rendered from the
 * start and only its opacity changes, so the paragraph's shape never reflows
 * while it streams. The real text sits in an sr-only copy throughout.
 *
 * With `meta`, a mono readout above reports the rate the stream actually ran
 * at, then the token count and time once it is done.
 */
export default function StreamText({ as: Tag = "p", text, className = "", meta = false }) {
  const ref = useRef(null);
  const tagRef = useRef(null);
  const played = useRef(false);
  const reduced = useReducedMotion();
  const booted = useWorld((s) => s.boot === "done");
  const tokens = useMemo(() => streamTokens(text.trim()), [text]);
  const duration = streamDuration(tokens.length);
  const rate = Math.round(tokens.length / (duration / 1000));

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (reduced || played.current) {
      root.dataset.streamed = "";
      return;
    }
    if (!booted) return;

    const spans = [...root.querySelectorAll("[data-tok]")];
    const tag = tagRef.current;
    let raf = 0;
    let settle = 0;

    const play = () => {
      const start = performance.now();
      let shown = 0;
      if (tag) tag.textContent = `generating · ${rate} tok/s`;
      const tick = (now) => {
        const target = Math.min(spans.length, Math.ceil(((now - start) / duration) * spans.length));
        for (; shown < target; shown++) {
          const span = spans[shown];
          span.style.opacity = "1";
          if (span.dataset.metric != null) span.classList.add("metric-flash");
          spans[shown - 1]?.classList.remove("tok-caret");
          span.classList.add("tok-caret");
        }
        if (shown < spans.length) {
          raf = requestAnimationFrame(tick);
          return;
        }
        played.current = true;
        root.dataset.streamed = "";
        if (tag) tag.textContent = `${spans.length} tokens · ${duration} ms`;
        settle = setTimeout(() => spans.at(-1)?.classList.remove("tok-caret"), 700);
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.35 },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      if (!played.current) {
        spans.forEach((span) => {
          span.style.opacity = "";
          span.classList.remove("tok-caret", "metric-flash");
        });
      }
    };
  }, [tokens, reduced, booted, duration, rate]);

  return (
    <Tag ref={ref} className={`stream ${className}`}>
      {meta && (
        <span ref={tagRef} aria-hidden="true" className="mb-2 block label-mono text-dim">
          {`${tokens.length} tokens`}
        </span>
      )}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((token, i) => (
          <span key={i} data-tok="" data-metric={isMetric(token) ? "" : undefined}>
            {token}
          </span>
        ))}
      </span>
    </Tag>
  );
}
