import { useEffect, useRef, useState } from "react";
import { frame, pushPulse } from "../state/worldStore";

const INTERACTIVE = "a[href], button, input, textarea, select, label, [role='button'], [data-cursor]";
const PAD = 6;
const PULSE_EVERY_MS = 260;

/**
 * The cursor is a probe. On a fine pointer, the system cursor gives way to a
 * crosshair with its coordinates, and the pointer is handed to the world,
 * where neurons near it fire and pulses ripple out from where it has been.
 * Over anything interactive, brackets snap to the target's bounds;
 * `data-cursor="…"` adds a label. On touch the native cursor stays and a tap
 * sends a pulse. Every update is a direct write — nothing here is React state.
 */
export default function Probe() {
  const [fine] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const reticle = useRef(null);
  const readout = useRef(null);
  const brackets = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const toNdc = (e) => ({ x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 });
    const onDown = (e) => pushPulse(toNdc(e));

    if (!fine) {
      window.addEventListener("pointerdown", onDown, { passive: true });
      return () => window.removeEventListener("pointerdown", onDown);
    }

    const root = document.documentElement;
    let target = null;
    let lastPulse = -Infinity;

    const place = () => {
      const box = brackets.current;
      if (!target || !target.isConnected) {
        target = null;
        box.removeAttribute("data-on");
        reticle.current.classList.remove("probe-locked");
        return;
      }
      const r = target.getBoundingClientRect();
      box.style.transform = `translate3d(${r.left - PAD}px, ${r.top - PAD}px, 0)`;
      box.style.width = `${r.width + PAD * 2}px`;
      box.style.height = `${r.height + PAD * 2}px`;
      box.setAttribute("data-on", "");
      reticle.current.classList.add("probe-locked");
    };

    const onMove = (e) => {
      root.classList.add("probe-on");
      reticle.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      reticle.current.setAttribute("data-on", "");
      readout.current.textContent = `x=${(e.clientX / window.innerWidth).toFixed(2)} y=${(e.clientY / window.innerHeight).toFixed(2)}`;

      const p = toNdc(e);
      frame.pointer.x = p.x;
      frame.pointer.y = p.y;
      frame.pointer.active = true;
      if (e.timeStamp - lastPulse > PULSE_EVERY_MS) {
        pushPulse(p);
        lastPulse = e.timeStamp;
      }

      const next = e.target.closest?.(INTERACTIVE) ?? null;
      if (next !== target) {
        target = next;
        label.current.textContent = target?.getAttribute("data-cursor") ?? "";
        place();
      }
    };

    const onLeave = () => {
      frame.pointer.active = false;
      reticle.current.removeAttribute("data-on");
      target = null;
      place();
    };

    const onScroll = () => {
      if (target) place();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      root.classList.remove("probe-on");
      frame.pointer.active = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [fine]);

  if (!fine) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      <div ref={brackets} className="probe-brackets">
        <i />
        <i />
        <i />
        <i />
        <span ref={label} className="probe-label" />
      </div>
      <div ref={reticle} className="probe-reticle">
        <span className="probe-ring" />
        <span ref={readout} className="probe-readout" />
      </div>
    </div>
  );
}
