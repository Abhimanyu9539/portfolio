/** GPT-2's vocabulary size. Token ids on the page fall in the same range so they look the part. */
const VOCAB = 50257;

/**
 * A word's "token id": an FNV-1a hash of the text, folded into the vocabulary
 * range. Deterministic, so a word shows the same id on every visit. It is a
 * decoration, not a real tokenizer's output.
 */
export function tokenId(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % VOCAB;
}

/**
 * Cuts a name into subword-looking pieces: 3 characters, then 4, alternating,
 * with a one-letter tail folded into the piece before it. Decorative.
 */
export function tokenizeName(name) {
  const out = [];
  for (const word of name.split(/\s+/).filter(Boolean)) {
    const pieces = [];
    for (let i = 0, k = 0; i < word.length; k++) {
      const len = k % 2 === 0 ? 3 : 4;
      pieces.push(word.slice(i, i + len));
      i += len;
    }
    if (pieces.length > 1 && pieces[pieces.length - 1].length < 2) {
      const tail = pieces.pop();
      pieces[pieces.length - 1] += tail;
    }
    out.push(...pieces);
  }
  return out;
}
