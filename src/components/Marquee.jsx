import { tools } from "../content";
import { tokenId } from "../fx/tokens";

/**
 * The toolchain as a token stream. The track holds two copies of the list, so
 * translating it by exactly half its width loops seamlessly — which is why the
 * spacing is a margin on every chip rather than a gap between them. Assistive
 * tech gets the list once, as text.
 */
export default function Marquee() {
  return (
    <div className="marquee relative border-y border-line bg-void/60 py-3">
      <p className="sr-only">Tools: {tools.join(", ")}.</p>
      <div aria-hidden="true" className="mask-x overflow-hidden">
        <div className="marquee-track flex w-max items-center">
          {[...tools, ...tools].map((tool, i) => (
            <span key={`${tool}-${i}`} className="chip mr-2 whitespace-nowrap">
              {tool}
              <sub>{tokenId(tool)}</sub>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
