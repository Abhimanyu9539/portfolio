import { passages } from "./corpus";

/**
 * BM25 over the page, in the browser.
 *
 * This is the hero's search, and it is deliberately the honest version: no
 * model and no network call, just lexical retrieval with a small hand-written
 * expansion table standing in for the LLM query rewriting the complaint agent
 * does. What comes back is retrieved, never generated, and the UI says so.
 */

const K1 = 1.2;
const B = 0.75;
const EXPANDED_WEIGHT = 0.35; // an expansion term counts for about a third of a typed one
const PREFIX_WEIGHT = 0.6; // "lang" while typing still finds LangGraph

const STOP = new Set(
  `a an and are as at be been but by can could did do does for from had has have how
  i if in into is it its me my of on or our over so than that the their them then there
  these they this to too up us was we were what when where which while who whom why will
  with would you your about after all also any just more most no not only other out same
  some such very via each every both before through between under above own again once
  here off yes tell show give get got does did done abhimanyu he his him`.split(/\s+/),
);

/** Multi-word names and hyphenations, collapsed so they survive tokenising. */
const PHRASES = [
  [/\bon[\s-]?prem(?:ise|ises)?\b/g, "onprem"],
  [/\be-?commerce\b/g, "ecommerce"],
  [/\blang\s?graph\b/g, "langgraph"],
  [/\blang\s?chain\b/g, "langchain"],
  [/\blang\s?smith\b/g, "langsmith"],
  [/\bdeep\s?eval\b/g, "deepeval"],
  [/\bfast\s?api\b/g, "fastapi"],
  [/\bastra\s?db\b/g, "astradb"],
  [/\bhugging\s?face\b/g, "huggingface"],
  [/\bpower\s?bi\b/g, "powerbi"],
  [/\bcross[\s-]encoder\b/g, "crossencoder"],
  [/\bre[\s-]?rank/g, "rerank"],
  [/\bmulti[\s-]query\b/g, "multiquery"],
  [/\bmulti[\s-]step\b/g, "multistep"],
  [/\bam\/ns\b/g, "amns"],
];

/** A deliberately small stemmer — consistent on both sides is all BM25 needs. */
function stem(word) {
  let w = word;
  if (w.length <= 3) return ALIAS[w] ?? w;
  w = w.replace(/ies$/, "y").replace(/sses$/, "ss").replace(/([^su])s$/, "$1");
  if (w.length > 6) w = w.replace(/ational$/, "ate").replace(/ation$/, "ate");
  if (w.length > 6) w = w.replace(/ment$/, "");
  if (w.length > 5) w = w.replace(/ing$/, "");
  if (w.length > 5) w = w.replace(/ed$/, "");
  if (w.length > 6) w = w.replace(/al$/, "");
  if (w.length > 4) w = w.replace(/e$/, "");
  return ALIAS[w] ?? w;
}

/** Stems that should be one term, after stemming has had its go. */
const ALIAS = {
  eval: "evaluat",
  reranker: "rerank",
  agentic: "agent",
  doc: "document",
  docu: "document",
};

function normalise(text) {
  let t = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’]/g, "'");
  for (const [pattern, replacement] of PHRASES) t = t.replace(pattern, replacement);
  return t;
}

export function tokenize(text) {
  return normalise(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

/**
 * The expansion table: what a query term also searches for. Written in plain
 * words and run through the same tokenizer at load, so it can never drift out
 * of step with the stemmer.
 */
const EXPAND_SOURCE = {
  onprem: "ollama network perimeter inside",
  local: "onprem ollama",
  private: "onprem network sensitive",
  privacy: "onprem network sensitive",
  secure: "onprem network sensitive",
  evaluation: "deepeval golden recall precision harness ragas",
  test: "evaluation golden",
  quality: "evaluation recall precision",
  metric: "recall precision relevancy",
  agent: "langgraph orchestration tool routing crewai autogen",
  workflow: "langgraph orchestration n8n",
  rag: "retrieval hybrid rerank vector bm25",
  retrieval: "rag hybrid rerank bm25 dense",
  search: "retrieval query bm25",
  vector: "qdrant pinecone astradb faiss embeddings dense",
  database: "qdrant pinecone astradb sql mongodb",
  llm: "model ollama openai language",
  model: "llm ollama pytorch",
  deploy: "docker eks aws production",
  production: "deployed live shipped",
  cloud: "aws eks ec2",
  kubernetes: "eks docker",
  fast: "latency p95 seconds",
  latency: "p95 seconds",
  speed: "latency p95 seconds",
  cost: "operational",
  impact: "cost recall fell dropped tickets",
  results: "recall fell dropped tickets",
  measured: "recall golden deepeval",
  python: "pandas numpy fastapi pytorch",
  ml: "machine learning pytorch tensorflow recommendation",
  hire: "available roles contact email",
  hiring: "available roles contact email",
  contact: "email linkedin",
  education: "degree diploma institute",
  degree: "diploma education",
  certification: "certified specialization",
  chatbot: "complaint assistant conversation",
  hr: "policy leave benefits",
  observability: "tracing langsmith observe",
  monitoring: "tracing langsmith observe",
  hallucination: "unsupported grounded cite",
};

const EXPAND = new Map(
  Object.entries(EXPAND_SOURCE).map(([key, words]) => [tokenize(key)[0], tokenize(words)]),
);

/* ---- the index ------------------------------------------------------- */

function buildIndex(list) {
  // The first surface spelling seen for each stem, so expansions can be shown
  // as words people recognise ("deepeval") instead of stems ("evaluat").
  const surface = new Map();

  const docs = list.map((p) => {
    const fields = [p.text, p.source, p.source, p.facet ?? "", p.keywords ?? ""].join(" ");
    for (const word of normalise(fields).split(/[^a-z0-9]+/)) {
      if (word.length < 2 || STOP.has(word)) continue;
      const s = stem(word);
      if (!surface.has(s)) surface.set(s, word);
    }
    const tokens = tokenize(fields);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { tf, length: tokens.length };
  });

  const df = new Map();
  for (const doc of docs) for (const term of doc.tf.keys()) df.set(term, (df.get(term) ?? 0) + 1);

  const N = docs.length;
  const avgdl = docs.reduce((sum, d) => sum + d.length, 0) / N;
  const idf = new Map();
  for (const [term, n] of df) idf.set(term, Math.log(1 + (N - n + 0.5) / (n + 0.5)));

  let minIdf = Infinity;
  let maxIdf = 0;
  for (const value of idf.values()) {
    minIdf = Math.min(minIdf, value);
    maxIdf = Math.max(maxIdf, value);
  }

  return { passages: list, docs, df, idf, N, avgdl, surface, minIdf, maxIdf, vocab: [...df.keys()] };
}

export const index = buildIndex(passages);

/** 0–1: how rare, and so how telling, a term is in this corpus. */
export function termWeight(term) {
  const value = index.idf.get(term);
  if (value == null) return null;
  return (value - index.minIdf) / (index.maxIdf - index.minIdf || 1);
}

/**
 * Run a query. Returns every passage's normalised relevance (for the 3D scene,
 * which lights the whole corpus, not just the winners) and the top `k` with
 * the terms each one matched (for the results list).
 */
export function search(query, { k = 3 } = {}) {
  const started = performance.now();
  const typed = [...new Set(tokenize(query))];
  const weights = new Map();
  const expanded = [];

  for (const term of typed) {
    if (index.df.has(term)) {
      weights.set(term, 1);
    } else if (term.length >= 3) {
      // Not a word in the index — treat it as an unfinished one.
      for (const candidate of index.vocab) {
        if (candidate.startsWith(term) && !weights.has(candidate)) weights.set(candidate, PREFIX_WEIGHT);
      }
    }
  }

  for (const term of typed) {
    for (const extra of EXPAND.get(term) ?? []) {
      if (!weights.has(extra) && index.df.has(extra)) {
        weights.set(extra, EXPANDED_WEIGHT);
        expanded.push(extra);
      }
    }
  }

  const scores = index.docs.map((doc) => {
    let score = 0;
    const matched = [];
    for (const [term, weight] of weights) {
      const f = doc.tf.get(term);
      if (!f) continue;
      const norm = f + K1 * (1 - B + (B * doc.length) / index.avgdl);
      score += weight * index.idf.get(term) * ((f * (K1 + 1)) / norm);
      matched.push(term);
    }
    return { score, matched };
  });

  const order = scores
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  const top = order[0]?.score ?? 0;
  const relevance = new Float32Array(index.N);
  if (top > 0) scores.forEach((s, i) => (relevance[i] = s.score / top));

  // One passage per source in the list. Five bullets from one role all carry
  // that role's stack as keywords and tie with each other; three different
  // places on the page answer the question better than one place three times.
  // The scene still lights every passage that scored.
  const seen = new Set();
  const distinct = order.filter((s) => {
    const source = index.passages[s.i].source;
    if (seen.has(source)) return false;
    seen.add(source);
    return true;
  });

  return {
    query,
    terms: [...weights.keys()],
    expanded: expanded.map((t) => index.surface.get(t) ?? t),
    matches: order.length,
    total: index.N,
    relevance,
    hits: distinct.slice(0, k).map((s) => ({
      passage: index.passages[s.i],
      score: s.score,
      relevance: s.score / top,
      matched: s.matched,
    })),
    ms: performance.now() - started,
  };
}

/* ---- presentation helpers ------------------------------------------- */

/**
 * Splits text into runs, marking each word whose stem is in `terms`. Words keep
 * their original spelling and punctuation; only the matching changes.
 */
export function markTerms(text, terms) {
  const set = new Set(terms);
  const out = [];
  const re = /[A-Za-z0-9][A-Za-z0-9/'’-]*[A-Za-z0-9]|[A-Za-z0-9]/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), hit: false });
    const hit = tokenize(m[0]).some((t) => set.has(t));
    out.push({ text: m[0], hit });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false });
  return out;
}

/** A window of about `size` characters around the first match. */
export function excerpt(text, terms, size = 230) {
  if (text.length <= size) return text;
  const runs = markTerms(text, terms);
  let offset = 0;
  let first = 0;
  for (const run of runs) {
    if (run.hit) {
      first = offset;
      break;
    }
    offset += run.text.length;
  }
  let start = Math.max(0, first - Math.round(size * 0.3));
  // Start on a word, not halfway through one.
  if (start > 0) start = text.indexOf(" ", start) + 1;
  let end = Math.min(text.length, start + size);
  if (end < text.length) end = text.lastIndexOf(" ", end);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

/** How each typed word was read: a stopword, unknown, or a term with a weight. */
export function readQuery(query) {
  return query
    .split(/(\s+)/)
    .filter((part) => part.length)
    .map((part) => {
      if (/^\s+$/.test(part)) return { text: part, space: true };
      const terms = tokenize(part);
      if (!terms.length) return { text: part, kind: "stop" };
      const weights = terms.map(termWeight).filter((w) => w != null);
      if (!weights.length) {
        const partial = terms[0].length >= 3 && index.vocab.some((v) => v.startsWith(terms[0]));
        return { text: part, kind: partial ? "partial" : "unknown" };
      }
      return { text: part, kind: "term", weight: Math.max(...weights) };
    });
}
