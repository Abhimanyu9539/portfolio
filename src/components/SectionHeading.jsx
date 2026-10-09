import { Reveal, WordReveal } from "../fx/Reveal";

/** Every section opens the same way: title left, one line of framing right. */
export default function SectionHeading({ title, summary }) {
  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
        <WordReveal
          text={title}
          className="max-w-[15ch] text-section font-[760] text-mist stretch-wide"
        />
        {summary && (
          <Reveal delay={0.12} as="p" className="max-w-[38ch] text-haze md:pb-2">
            {summary}
          </Reveal>
        )}
      </div>
      <Reveal
        delay={0.2}
        y={0}
        className="mt-10 h-px bg-gradient-to-r from-slate/70 via-slate/25 to-transparent"
      />
    </div>
  );
}
