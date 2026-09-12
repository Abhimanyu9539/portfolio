import { tools } from "../content";

/** A continuous strip of the toolchain. The track holds two copies of the
 *  list, so translating it by exactly half its width loops seamlessly. */
export default function Marquee() {
  return (
    <div className="marquee relative border-y border-slate/25 py-4">
      <div className="mask-x overflow-hidden">
        <div className="marquee-track flex w-max items-center">
          {[...tools, ...tools].map((tool, i) => (
            <span key={`${tool}-${i}`} className="flex items-center whitespace-nowrap">
              <span className="px-6 text-sm text-haze">{tool}</span>
              <span className="size-1 shrink-0 rounded-full bg-signal/55" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
