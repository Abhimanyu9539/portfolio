// Self-attention, worked out for real on one short sentence: softmax(Q·Kᵀ), in two layers with three heads.
// A trained model learns its vectors from billions of words. These few are set by hand, so that each number can be explained.

// What each word carries into the first layer.
const words = {
  The: { det: 1 },
  the: { det: 1 },
  robot: { noun: 1, living: 1 },
  cup: { noun: 1, object: 1 },
  dropped: { verb: 1, action: 1 },
  because: { link: 1 },
  it: { pronoun: 1 },
  was: { verb: 1, state: 1 },
  clumsy: { trait: 1, ofLiving: 1 },
  slippery: { trait: 1, ofObject: 1 },
};
export const endings = ['clumsy', 'slippery'];
export const sentence = (end) => ['The', 'robot', 'dropped', 'the', 'cup', 'because', 'it', 'was', end];

// One row of Q or K for each rule: a word that has the first feature asks, a word that has the second answers.
const SELF = ['here', 'here', 0.9];
// "the" points at the word right after it, so each place in the sentence has its own rule.
const pairs = (from, to, much) =>
  Array.from({ length: 8 }, (_, i) => [`${from}${i + 1}`, `${to}${i + 1}`, much]);
export const heads = {
  Meaning: [
    ['seeksLiving', 'living', 4.6],
    ['seeksObject', 'object', 4.6],
    ['ofLiving', 'living', 3.4],
    ['ofObject', 'object', 3.4],
    ['living', 'ofLiving', 2.6],
    ['object', 'ofObject', 2.6],
    ['noun', 'action', 1.6],
    ['noun', 'pronoun', 1],
    ['action', 'noun', 2.6],
    ['state', 'trait', 2.8],
    ['state', 'pronoun', 1.4],
    ['link', 'action', 2],
    ['link', 'trait', 2.2],
    ...pairs('opens', 'at', 3),
    SELF,
  ],
  Grammar: [
    ...pairs('opens', 'at', 4.4),
    ...pairs('at', 'opens', 2.4),
    ['noun', 'action', 2.6],
    ['action', 'noun', 3],
    ['pronoun', 'state', 3.4],
    ['state', 'pronoun', 3],
    ['state', 'trait', 1.8],
    ['trait', 'state', 3.2],
    ['link', 'verb', 2.8],
    SELF,
  ],
  Neighbours: [],
};
// The head that lets "it" read the end of the sentence before it decides what it stands for.
const first = [
  ['pronoun', 'trait', 5],
  ['here', 'here', 1],
];

const softmax = (row) => {
  const top = Math.max(...row),
    e = row.map((v) => Math.exp(v - top)),
    sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
};

// Q and K have one number for each rule, and the score of a pair is their dot product.
function attend(vectors, rules) {
  const Q = vectors.map((v) => rules.map(([asks, , much]) => (v[asks] ?? 0) * much)),
    K = vectors.map((v) => rules.map(([, answers]) => v[answers] ?? 0));
  return Q.map((q, i) =>
    softmax(
      K.map((k, j) => q.reduce((s, x, r) => s + (rules[r][0] === 'here' && i !== j ? 0 : x * k[r]), 0)),
    ),
  );
}
// Words close by look at each other most. The positions are written as waves, as in the first transformers.
function nearby(n) {
  const wave = (i) => [1.5, 0.6, 0.25].flatMap((f) => [Math.sin(i * f), Math.cos(i * f)]);
  return Array.from({ length: n }, (_, i) =>
    softmax(Array.from({ length: n }, (_, j) => 1.05 * wave(i).reduce((s, x, d) => s + x * wave(j)[d], 0))),
  );
}

// Every word's attention to every word, for one head: rows look, columns are looked at. Each row adds up to 1.
export function attention(list, head) {
  if (head === 'Neighbours') return nearby(list.length);
  const base = list.map((w, i) => ({
    ...words[w],
    here: 1,
    [`at${i}`]: words[w].noun ?? 0,
    [`opens${i + 1}`]: words[w].det ?? 0,
  }));
  // First layer: each word takes in what it looked at. "it" learns whether the trait fits someone or something.
  const read = attend(base, first),
    next = base.map((v, i) => {
      const got = (f) => (v.pronoun ? read[i].reduce((s, a, j) => s + a * (base[j][f] ?? 0), 0) : 0);
      return { ...v, seeksLiving: got('ofLiving'), seeksObject: got('ofObject') };
    });
  return attend(next, heads[head]);
}
