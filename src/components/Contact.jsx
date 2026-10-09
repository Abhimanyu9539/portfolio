import { useEffect, useState } from "react";
import { Check, Copy, Linkedin } from "lucide-react";
import GlassCard from "../fx/GlassCard";
import Magnetic from "../fx/Magnetic";
import { Reveal, WordReveal } from "../fx/Reveal";
import { site } from "../site.config";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
    } catch {
      // Clipboard blocked (insecure context or denied permission). The address
      // is a mailto link right above this button, so there is nothing to fix.
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="relative py-28 md:py-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 mx-auto h-[30rem] max-w-[44rem] rounded-full bg-signal/10 blur-[110px]"
      />

      <div className="relative mx-auto max-w-[1200px] px-6">
        <GlassCard className="mx-auto max-w-[56rem] p-8 text-center md:p-14">
          <Reveal as="p" className="inline-flex items-center gap-2.5 text-sm text-haze">
            <span className="beacon relative inline-block size-2 rounded-full bg-signal" />
            {site.availability}
          </Reveal>

          <WordReveal
            text={site.contactHeadline}
            delay={0.1}
            className="mt-6 text-section font-[760] text-balance text-mist stretch-wide"
          />

          <Reveal delay={0.2} className="mt-8">
            <a
              href={`mailto:${site.email}`}
              className="inline-block text-title font-semibold break-words text-mist underline decoration-slate underline-offset-[6px] transition-colors hover:decoration-signal"
            >
              {site.email}
            </a>
          </Reveal>

          <Reveal delay={0.28} className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 rounded-full bg-signal px-6 py-3 font-medium text-ink transition-colors hover:bg-signal/85"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate px-6 py-3 font-medium text-mist transition-colors hover:border-haze hover:bg-ink/40"
              >
                <Linkedin size={16} />
                LinkedIn
              </a>
            </Magnetic>
          </Reveal>

          <Reveal
            delay={0.34}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-slate/30 pt-8 text-sm text-haze"
          >
            <a
              href={`tel:${site.phone.replace(/\s/g, "")}`}
              className="transition-colors hover:text-mist"
            >
              {site.phone}
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-mist"
            >
              github.com/Abhimanyu9539
            </a>
            <span>{site.location}</span>
          </Reveal>
        </GlassCard>
      </div>
    </section>
  );
}
