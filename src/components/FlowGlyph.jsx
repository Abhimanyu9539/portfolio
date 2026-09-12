/**
 * Stands in for an architecture diagram on the projects that do not have one,
 * so every card in the deck has something to look at.
 *
 * Each connector is drawn by its own step rather than as one rail behind the
 * list: it starts at that step's dot (`top-1/2`, which is the dot's centre
 * because the row is centre-aligned) and runs to the next dot, so the line can
 * never drift out of alignment with the dots.
 *
 * The single travelling pulse hangs off the first step for the same reason —
 * it inherits that dot's centre as its origin — and is given the full length of
 * the rail: with uniform rows, one row plus one gap is the distance between two
 * dot centres, so `segments` of them reaches the last dot exactly.
 */
export default function FlowGlyph({ steps }) {
  const segments = Math.max(steps.length - 1, 0);

  return (
    <ol className="relative space-y-7">
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={step} className="relative flex items-center gap-4">
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-[6px] h-[calc(100%+1.75rem)] w-px bg-gradient-to-b from-link/45 to-link/20"
              />
            )}

            {i === 0 && segments > 0 && (
              <span
                aria-hidden="true"
                // z-10 keeps the pulse above the later rows, which are
                // positioned too and would otherwise paint over it.
                className="pointer-events-none absolute top-1/2 left-[6px] z-10 w-px"
                style={{ height: `calc((100% + 1.75rem) * ${segments})` }}
              >
                <span className="flow-pulse absolute -left-[3px] size-[7px] -translate-y-1/2 rounded-full bg-signal glow-signal [--glow-blur:10px] [--glow-spread:2px]" />
              </span>
            )}

            <span
              className={`relative size-[13px] shrink-0 rounded-full border ${
                last ? "border-signal/70 bg-signal/25" : "border-link/60 bg-deep"
              }`}
            />
            <span className="text-[0.95rem] text-mist">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
