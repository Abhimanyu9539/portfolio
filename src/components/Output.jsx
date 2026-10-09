import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Check, Copy, Linkedin } from "lucide-react";
import Panel from "../fx/Panel";
import Decode from "../fx/Decode";
import Magnetic from "../fx/Magnetic";
import { Reveal } from "../fx/Reveal";
import { kickerFor, nextActions, site } from "../site.config";

const EASE = [0.16, 1, 0.3, 1];
const LABEL = {
  email: "Email Abhimanyu",
  linkedin: "LinkedIn profile, opens in a new tab",
  github: "GitHub profile, opens in a new tab",
};
const HREF = { email: `mailto:${site.email}`, linkedin: site.linkedin, github: site.github };

/** The next-token distribution over the three ways to reach me. Each bar is the link it names. */
function Softmax() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="mx-auto mt-10 max-w-[30rem] text-left lg:mx-0">
      <p className="flex justify-between label-mono text-dim">
        <span>
          Next token → <span className="text-signal">hire</span>
        </span>
        <span>t = 0.7</span>
      </p>
      <ol className="mt-4 space-y-2.5">
        {nextActions.map((action, i) => {
          const top = i === 0;
          const external = action.key !== "email";
          return (
            <li key={action.key}>
              <a
                href={HREF[action.key]}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={`${LABEL[action.key]} (${action.p.toFixed(2)})`}
                className="group grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 font-mono text-sm"
              >
                <span className={top ? "text-fg" : "text-mid group-hover:text-fg"}>{action.key}</span>
                <span className="relative h-4 bg-line">
                  <motion.span
                    initial={reduced ? false : { scaleX: 0 }}
                    animate={lit ? { scaleX: 1 } : undefined}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: EASE }}
                    className={`absolute inset-y-0 left-0 origin-left ${
                      top
                        ? "bg-signal shadow-[0_0_14px_rgb(204_255_61/0.45)]"
                        : "bg-[var(--act-2)] group-hover:bg-[var(--act-3)]"
                    }`}
                    style={{ width: `${action.p * 100}%` }}
                  />
                </span>
                <span className={`text-right tabular-nums ${top ? "text-signal" : "text-dim"}`}>
                  {action.p.toFixed(2)}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-dim">
        Playful: these are guesses about which link you&rsquo;ll press, not figures about me.
      </p>
    </div>
  );
}

/** L6, the output layer: where the forward pass ends. */
export default function Output() {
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
      <div className="relative mx-auto max-w-[1200px] px-6">
        <Panel scan className="mx-auto max-w-[56rem] bg-panel/85 p-8 text-center md:p-14 lg:mx-0 lg:mr-auto lg:max-w-[560px] lg:text-left">
          <p className="kicker">{kickerFor("contact")}</p>

          <Reveal as="p" className="mt-5 inline-flex items-center gap-2.5 label-mono text-mid">
            <span aria-hidden="true" className="live" />
            {site.availability}
          </Reveal>

          <Decode as="h2" text={site.contactHeadline} className="mt-6 block text-section font-semibold text-balance text-fg" />

          <Reveal delay={0.2} className="mt-8">
            <a
              href={`mailto:${site.email}`}
              className="inline-block text-title font-semibold break-words text-fg underline decoration-line-2 underline-offset-[6px] transition-colors hover:decoration-signal"
            >
              {site.email}
            </a>
          </Reveal>

          <Softmax />

          <Reveal delay={0.28} className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Magnetic>
              <button type="button" onClick={copyEmail} data-cursor="Copy email" className="btn-primary">
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </Magnetic>
            <span role="status" className="sr-only">
              {copied ? "Email address copied" : ""}
            </span>
            <Magnetic>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <Linkedin size={15} />
                LinkedIn
              </a>
            </Magnetic>
          </Reveal>

          <Reveal
            delay={0.34}
            className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-x-10 gap-y-3 border-t border-line pt-8 label-mono text-dim"
          >
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-fg">
              {site.phone}
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-fg">
              github.com/Abhimanyu9539
            </a>
            <span>{site.location}</span>
          </Reveal>
        </Panel>
      </div>
    </section>
  );
}
