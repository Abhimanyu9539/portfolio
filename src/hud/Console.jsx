import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useWorld, worldStore } from "../state/worldStore";
import { scrollToHash } from "../fx/scroll";
import { complete, createHistory, run } from "./commands";

const EASE = [0.16, 1, 0.3, 1];
const WELCOME = [{ text: "abhimanyu.model console — type 'help', or ask anything about my work", tone: "dim" }];
const TONE = { ok: "text-signal", err: "text-fg", dim: "text-dim", out: "text-mid" };
const FOCUSABLE = "a[href], button, input";

const close = () => worldStore.set({ consoleOpen: false });

/**
 * Keeps Tab inside the dialog: wraps from the last focusable to the first and
 * back. After a click on its text the dialog itself holds focus, and
 * Shift+Tab from there would leave it too.
 */
function trapFocus(container, event) {
  const items = [...container.querySelectorAll(FOCUSABLE)];
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function Line({ line }) {
  if (line.tone === "cmd") {
    return (
      <p className="text-fg">
        <span className="text-signal">$ </span>
        {line.text}
      </p>
    );
  }
  if (line.tone === "hit") {
    return (
      <div className="my-2 border-l border-signal/50 pl-3">
        <a
          href={line.href}
          onClick={close}
          className="text-fg underline decoration-line-2 underline-offset-4 hover:decoration-signal"
        >
          {line.text}
        </a>
        <span className="ml-2 text-dim">{line.score.toFixed(2)}</span>
        <p className="text-mid">{line.sub}</p>
      </div>
    );
  }
  return (
    <p className={TONE[line.tone]}>
      {line.tone === "err" && <span className="text-signal">✗ </span>}
      {line.text}
    </p>
  );
}

/**
 * The ⌘K console. ⌘K / Ctrl+K toggles it from anywhere, `/` opens it when you
 * are not typing in a field, and the HUD has a button. Commands are parsed in
 * commands.js; anything else is a question for the same BM25 search as the
 * hero, and its scores light the world. A proper modal: focus moves in, stays
 * in, and goes back to where it came from on close.
 */
export default function Console() {
  const open = useWorld((s) => s.consoleOpen);
  const [lines, setLines] = useState(WELCOME);
  const [value, setValue] = useState("");
  const [options, setOptions] = useState([]);
  const [history] = useState(createHistory);
  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const outputRef = useRef(null);
  const closeTimer = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key?.toLowerCase() === "k") {
        e.preventDefault();
        worldStore.set({ consoleOpen: !worldStore.get().consoleOpen });
        return;
      }
      const typing = e.target.closest?.("input, textarea, select, [contenteditable='true']");
      if (e.key === "/" && !typing && !worldStore.get().consoleOpen) {
        e.preventDefault();
        worldStore.set({ consoleOpen: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    const lit = worldStore.get().scores;
    inputRef.current?.focus();
    return () => {
      clearTimeout(closeTimer.current);
      worldStore.set({ scores: lit });
      // Back where it came from — unless a jump has already moved focus to its target.
      const here = document.activeElement;
      if (!here || here === document.body || dialog?.contains(here)) opener?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [lines]);

  const append = (more) => setLines((previous) => [...previous, ...more].slice(-200));

  const perform = async (action) => {
    if (!action) return;
    if (action.type === "scroll") {
      clearTimeout(closeTimer.current);
      closeTimer.current = setTimeout(() => {
        close();
        scrollToHash(action.href);
      }, 650);
    } else if (action.type === "open") {
      window.open(action.url, "_blank", "noopener,noreferrer");
    } else if (action.type === "copy") {
      try {
        await navigator.clipboard.writeText(action.text);
        append([{ text: "copied to clipboard", tone: "ok" }]);
      } catch {
        append([{ text: "clipboard blocked — select the address above", tone: "err" }]);
      }
    }
  };

  const submit = () => {
    const input = value;
    history.push(input);
    setValue("");
    setOptions([]);
    const out = run(input);
    if ("scores" in out) worldStore.set({ scores: out.scores });
    if (out.action?.type === "clear") {
      setLines([]);
      return;
    }
    if (input.trim()) append([{ text: input.trim(), tone: "cmd" }, ...out.lines]);
    perform(out.action);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.target === inputRef.current) {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        const next = complete(value);
        setValue(next.value);
        setOptions(next.options);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setValue(history.prev());
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setValue(history.next());
        return;
      }
    }
    if (e.key === "Tab") trapFocus(dialogRef.current, e);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="console"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
          className="fixed inset-0 z-[95] flex items-start justify-center bg-void/70 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="console-title"
            tabIndex={-1}
            onKeyDown={onKeyDown}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="panel w-full max-w-[44rem] bg-panel outline-none"
          >
            <span aria-hidden="true" className="panel-ck" />
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5 label-mono text-dim">
              <h2 id="console-title">
                ⌘K · <span className="text-signal">console</span>
              </h2>
              <button type="button" onClick={close} aria-label="Close console" className="hover:text-fg">
                Esc
              </button>
            </div>
            <div
              ref={outputRef}
              data-lenis-prevent
              aria-live="polite"
              className="max-h-[50vh] overflow-y-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed"
            >
              {lines.map((line, i) => (
                <Line key={i} line={line} />
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="flex items-center gap-2 border-t border-line px-4 py-3 font-mono text-sm"
            >
              <label htmlFor="console-input" className="text-signal">
                $
              </label>
              <input
                id="console-input"
                ref={inputRef}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setOptions([]);
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="try 'help', or ask a question"
                className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-dim focus-visible:outline-none"
              />
            </form>
            {options.length > 0 && <p className="px-4 pb-3 font-mono text-xs text-dim">{options.join("   ")}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
