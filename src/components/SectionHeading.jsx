import Decode from "../fx/Decode";
import StreamText from "../fx/StreamText";
import { kickerFor } from "../site.config";

/**
 * Every section opens the same way: the layer it belongs to as a mono kicker,
 * the title decoding into place, and one line of framing that streams in like
 * model output. The kicker comes from the same list as the HUD, so the two
 * cannot disagree.
 */
export default function SectionHeading({ id, title, summary }) {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
        <div className="relative isolate">
          {/* A soft pool of page colour: the kicker and title read over the brightest formation, and the world still glows around it. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-16 md:-inset-x-20 -z-10 bg-[radial-gradient(ellipse_at_40%_55%,var(--color-void)_0%,color-mix(in_oklab,var(--color-void)_88%,transparent)_55%,transparent_100%)]"
          />
          <p className="kicker mb-5">{kickerFor(id)}</p>
          <Decode as="h2" text={title} className="max-w-[16ch] text-section font-semibold text-fg" />
        </div>
        {summary && (
          <div className="relative isolate md:pb-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-12 md:-inset-x-10 -z-10 bg-[radial-gradient(ellipse_at_50%_55%,var(--color-void)_0%,color-mix(in_oklab,var(--color-void)_88%,transparent)_55%,transparent_100%)]"
            />
            <StreamText text={summary} meta className="max-w-[40ch] text-mid" />
          </div>
        )}
      </div>
      <div aria-hidden="true" className="mt-10 h-px bg-gradient-to-r from-line-2 via-line to-transparent" />
    </div>
  );
}
