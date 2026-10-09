/**
 * Stands in for an architecture diagram on the projects without one.
 *
 * Each connector is drawn by its own step, from that step's node to the next,
 * so the line can never drift out of alignment with the nodes. The travelling
 * pulse hangs off the first step and is given the full rail: with uniform
 * rows, one row plus one gap is the distance between two node centres.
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
                className="absolute top-1/2 left-[5px] h-[calc(100%+1.75rem)] w-px bg-gradient-to-b from-signal/45 to-line-2"
              />
            )}

            {i === 0 && segments > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-[5px] z-10 w-px"
                style={{ height: `calc((100% + 1.75rem) * ${segments})` }}
              >
                <span className="flow-pulse absolute -left-[3px] size-[7px] -translate-y-1/2 bg-signal shadow-[0_0_10px_var(--color-signal)]" />
              </span>
            )}

            <span
              className={`relative size-[11px] shrink-0 border ${
                last ? "border-signal bg-signal/25" : "border-line-2 bg-panel"
              }`}
            />
            <span className="font-mono text-sm text-fg">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
