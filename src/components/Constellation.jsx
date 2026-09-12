import { useMemo, useRef, useState } from "react";
import { skills } from "../content";

const W = 1000;
const H = 640;
const CX = W / 2;
const CY = H / 2;
const RX = 322;
const RY = 188;
const LINKS = 3; // lines drawn from the cursor to its nearest nodes

/** Deterministic jitter, so the map looks hand-placed but never moves. */
function wobble(seed) {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

/**
 * Skills as a star map: six category hubs on a ring, each skill a satellite
 * around its hub. Hovering a hub or a legend chip lights that cluster and
 * names its satellites. The cursor draws links to its nearest nodes — the same
 * nearest-neighbour idea the hero runs in 3D.
 */
export default function Constellation() {
  const svgRef = useRef(null);
  const lineRefs = useRef([]);
  // Starts on the first cluster so the map is legible before anyone hovers,
  // and keeps the last cluster on pointer-out rather than blanking every label.
  const [active, setActive] = useState(skills[0].name);

  const { hubs, nodes, edges } = useMemo(() => {
    const hubs = skills.map((group, i) => {
      const angle = (i / skills.length) * Math.PI * 2 - Math.PI / 2;
      return {
        id: group.name,
        short: group.short ?? group.name,
        items: group.items,
        angle,
        x: CX + Math.cos(angle) * RX * (1 + wobble(i) * 0.06),
        y: CY + Math.sin(angle) * RY * (1 + wobble(i + 9) * 0.08),
      };
    });

    const nodes = [];
    const edges = [];

    hubs.forEach((hub, hi) => {
      nodes.push({ ...hub, hub: true, category: hub.id });
      const count = hub.items.length;
      hub.items.forEach((item, si) => {
        // Fan the satellites outward from the centre so clusters don't collide.
        const spread = Math.PI * 0.86;
        const t = count === 1 ? 0.5 : si / (count - 1);
        const angle = hub.angle - spread / 2 + spread * t + wobble(hi * 31 + si) * 0.1;
        // Alternating radii keep neighbouring labels from landing on one line.
        const radius = 94 + (si % 3) * 30 + wobble(hi * 7 + si * 3) * 10;
        const x = hub.x + Math.cos(angle) * radius;
        const y = hub.y + Math.sin(angle) * radius * 0.9;
        const node = {
          id: `${hub.id}-${item}`,
          label: item,
          x: Math.max(30, Math.min(W - 30, x)),
          y: Math.max(26, Math.min(H - 26, y)),
          // Labels sit beside the dot, on whichever side faces outward, so a
          // cluster's names fan out instead of stacking on top of each other.
          right: x >= hub.x,
          category: hub.id,
          hub: false,
          float: 6 + ((hi + si) % 5),
          delay: ((hi * 3 + si) % 7) * 0.4,
        };
        nodes.push(node);
        edges.push({ x1: hub.x, y1: hub.y, x2: node.x, y2: node.y, category: hub.id });
      });
    });

    // A faint ring joining the hubs, so the six clusters read as one system.
    hubs.forEach((hub, i) => {
      const next = hubs[(i + 1) % hubs.length];
      edges.push({ x1: hub.x, y1: hub.y, x2: next.x, y2: next.y, category: null });
    });

    return { hubs, nodes, edges };
  }, []);

  const trackCursor = (event) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W;
    const y = ((event.clientY - rect.top) / rect.height) * H;

    const nearest = nodes
      .map((node) => ({ node, d: (node.x - x) ** 2 + (node.y - y) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, LINKS);

    lineRefs.current.forEach((line, i) => {
      if (!line) return;
      const match = nearest[i];
      if (!match) return;
      line.setAttribute("x1", x);
      line.setAttribute("y1", y);
      line.setAttribute("x2", match.node.x);
      line.setAttribute("y2", match.node.y);
      line.style.opacity = "0.75";
    });
  };

  const clearCursor = () => {
    lineRefs.current.forEach((line) => line && (line.style.opacity = "0"));
  };

  const dim = (category) => active && category !== active;

  return (
    <div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Skills grouped into six clusters"
        onPointerMove={trackCursor}
        onPointerLeave={clearCursor}
        className="mx-auto w-full max-w-[1180px]"
      >
        {edges.map((edge, i) => (
          <line
            key={`e-${i}`}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke="var(--color-link)"
            strokeWidth={edge.category ? 1 : 0.75}
            className="transition-opacity duration-300"
            opacity={dim(edge.category) ? 0.05 : edge.category ? 0.22 : 0.12}
          />
        ))}

        {/* Cursor links, updated imperatively so pointer moves never re-render. */}
        {Array.from({ length: LINKS }).map((_, i) => (
          <line
            key={`cursor-${i}`}
            ref={(el) => {
              lineRefs.current[i] = el;
            }}
            stroke="var(--color-signal)"
            strokeWidth="1.2"
            opacity="0"
            style={{ transition: "opacity 0.25s" }}
          />
        ))}

        {nodes.map((node) => {
          const faded = dim(node.category);
          const named = node.hub || active === node.category;
          return (
            <g
              key={node.id}
              className="node-float transition-opacity duration-300"
              style={{
                opacity: faded ? (node.hub ? 0.5 : 0.22) : 1,
                "--float-duration": `${node.float ?? 8}s`,
                "--float-delay": `${node.delay ?? 0}s`,
              }}
              onPointerEnter={() => setActive(node.category)}
            >
              {node.hub && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="16"
                  fill="var(--color-signal)"
                  opacity={active === node.category ? 0.2 : 0.09}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.hub ? 6 : 3.2}
                fill={node.hub ? "var(--color-signal)" : "var(--color-link)"}
              />
              {node.hub ? (
                <text
                  x={node.x}
                  y={node.y - 22}
                  textAnchor="middle"
                  fill="var(--color-mist)"
                  fontSize="20"
                  fontWeight="600"
                >
                  {node.short}
                </text>
              ) : (
                named && (
                  <text
                    x={node.x + (node.right ? 10 : -10)}
                    y={node.y + 4.5}
                    textAnchor={node.right ? "start" : "end"}
                    fill="var(--color-haze)"
                    fontSize="13.5"
                  >
                    {node.label}
                  </text>
                )
              )}
            </g>
          );
        })}
      </svg>

      {/* Keyboard and touch route into the same highlight the hover uses. */}
      <ul className="mt-8 flex flex-wrap justify-center gap-2">
        {hubs.map((hub) => (
          <li key={hub.id}>
            <button
              type="button"
              onPointerEnter={() => setActive(hub.id)}
              onFocus={() => setActive(hub.id)}
              onClick={() => setActive(hub.id)}
              aria-pressed={active === hub.id}
              className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                active === hub.id
                  ? "border-signal/70 bg-signal/12 text-mist"
                  : "border-slate/50 text-haze hover:border-haze hover:text-mist"
              }`}
            >
              {hub.id}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
