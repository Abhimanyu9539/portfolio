import Panel from "../fx/Panel";
import Decode from "../fx/Decode";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { principles } from "../content";

const pad = (n) => String(n).padStart(2, "0");

/** SYS: the three habits, set literally as the system prompt everything above was run under. */
export default function SystemPrompt() {
  return (
    <section id="approach" className="relative py-20 md:py-24">
      <SectionHeading
        id="approach"
        title="How I work"
        summary="Three habits that decide whether a retrieval system survives contact with real users."
      />

      <div className="mx-auto mt-12 max-w-[1200px] px-6">
        <Reveal>
          <Panel label="system prompt" meta={`${principles.length} rules`} className="bg-panel/85 p-6 md:p-10">
            <p className="font-mono text-sm text-signal">&lt;system&gt;</p>
            <ol className="mt-6 grid gap-x-12 gap-y-10 border-l border-line-2 pl-5 md:grid-cols-3 md:pl-8">
              {principles.map((principle, i) => (
                <li key={principle.id}>
                  <p className="label-mono text-dim">## rule {pad(i + 1)}</p>
                  <Decode as="h3" text={principle.title} className="mt-2 block text-xl font-semibold text-fg" />
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-mid">{principle.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 font-mono text-sm text-signal">&lt;/system&gt;</p>
          </Panel>
        </Reveal>

        <div className="relative isolate mt-10">
          <div aria-hidden="true" className="heading-scrim -inset-y-10 -left-6 -right-6" />
          <p className="text-lede text-fg">
            Based in Surat, India. Open to AI engineer and founding engineer roles.
          </p>
        </div>
      </div>
    </section>
  );
}
