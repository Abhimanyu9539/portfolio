import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

/** Full-bleed view of an architecture diagram. Closes on Esc or backdrop click. */
export default function Lightbox({ image, alt, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!image) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [image, onClose]);

  // Portalled to body: <main> is a stacking context, which would trap this under the HUD.
  return createPortal(
    <AnimatePresence>
      {image && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-void/95 p-4 backdrop-blur-sm md:p-10"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close diagram"
            className="absolute top-4 right-4 border border-line-2 bg-panel p-2 text-fg transition-colors hover:border-signal hover:text-signal md:top-6 md:right-6"
          >
            <X size={20} />
          </button>
          <img
            src={image}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full bg-fg object-contain"
          />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
