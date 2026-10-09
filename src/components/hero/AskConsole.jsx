import { X } from "lucide-react";
import { index } from "../../retrieval/search";

function formatMs(ms) {
  // Browsers coarsen the clock to 0.1 ms, which this search is usually under.
  return ms < 0.1 ? "<0.1 ms" : `${ms.toFixed(1)} ms`;
}

/** The input layer's prompt, and the questions it suggests when it is empty. */
export default function AskConsole({ value, result, suggestions, inputRef, onChange, onPick, onClear }) {
  const status = !result
    ? `${index.N} passages`
    : result.matches
      ? `${result.matches} matched · ${formatMs(result.ms)}`
      : "no match";

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="ask" className="mb-2.5 block text-sm text-dim">
          Ask about my work. Search runs on this page, in your browser.
        </label>
        <div className="panel flex items-center gap-3 bg-panel/85 px-4 py-3.5 transition-colors focus-within:border-signal/70">
          <span aria-hidden="true" className="panel-ck" />
          <span aria-hidden="true" className="shrink-0 font-mono text-sm text-signal">
            &gt;
          </span>
          <input
            ref={inputRef}
            id="ask"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onClear()}
            placeholder="What runs on-prem?"
            className="min-w-0 flex-1 bg-transparent font-mono text-[0.95rem] text-fg outline-none placeholder:text-dim focus-visible:outline-none"
          />
          <span className="hidden shrink-0 label-mono text-dim tabular-nums sm:inline">{status}</span>
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear the search"
              className="-mr-1 shrink-0 p-1 text-dim transition-colors hover:text-fg"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 label-mono text-dim">Try</span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onPick(suggestion)}
            className={`chip transition-colors ${value === suggestion ? "chip-hot" : "hover:border-rule hover:text-fg"}`}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
