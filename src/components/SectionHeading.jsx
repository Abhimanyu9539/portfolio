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
      <p className="kicker mb-5">{kickerFor(id)}</p>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
        <Decode as="h2" text={title} className="max-w-[16ch] text-section font-semibold text-fg" />
        {summary && <StreamText text={summary} meta className="max-w-[40ch] text-mid md:pb-2" />}
      </div>
      <div aria-hidden="true" className="mt-10 h-px bg-gradient-to-r from-line-2 via-line to-transparent" />
    </div>
  );
}
