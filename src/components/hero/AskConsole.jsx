import { Search, X } from "lucide-react";
import { index } from "../../retrieval/search";

function formatMs(ms) {
  // Browsers coarsen the clock to 0.1 ms, which this search is usually under.
  return ms < 0.1 ? "under 0.1 ms" : `${ms.toFixed(1)} ms`;
}

/** The search box, and the questions it suggests when it is empty. */
export default function AskConsole({ value, result, suggestions, inputRef, onChange, onPick, onClear }) {
  const status = !result
    ? `${index.N} passages`
    : result.matches
      ? `${result.matches} matched in ${formatMs(result.ms)}`
      : "No matches";

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="ask" className="mb-2.5 block text-sm text-haze">
          Ask about my work. Search runs on this page, in your browser.
        </label>
        <div className="flex items-center gap-3 rounded-glass border border-slate/80 bg-ink/75 px-4 py-3.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.7)] backdrop-blur-md transition-colors focus-within:border-signal/80 focus-within:bg-ink/90">
          <Search size={18} aria-hidden="true" className="shrink-0 text-haze" />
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
            className="min-w-0 flex-1 bg-transparent text-[1.0625rem] text-mist outline-none placeholder:text-haze/55 focus-visible:outline-none"
          />
          <span className="hidden shrink-0 text-xs text-haze/80 tabular-nums stretch-narrow sm:inline">
            {status}
          </span>
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear the search"
              className="-mr-1 shrink-0 rounded-full p-1 text-haze transition-colors hover:bg-deep hover:text-mist"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-haze/80">Try</span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onPick(suggestion)}
            className={`rounded-full border px-3 py-1 text-[0.8125rem] transition-colors ${
              value === suggestion
                ? "border-signal/70 bg-signal/12 text-mist"
                : "border-slate/70 bg-ink/40 text-haze hover:border-haze/70 hover:text-mist"
            }`}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
