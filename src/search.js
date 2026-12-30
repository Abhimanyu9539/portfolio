// Search over the portfolio's own text, in the browser. BM25 ranking, ported from the current site.
// Nothing is generated: every answer is a passage that is already in the portfolio.
import { me, projects, jobs, skills, education, certificates } from './data.js';

const STOP = new Set(
  `a an and are as at be been but by can could did do does for from had has have how i if in into is it its me my of on or our
  over so than that the their them then there these they this to too up us was we were what when where which while who whom why will with would you your
  about after all also any just more most no not only other out same some such very via each every both before through between under above own again once
  here off yes tell show com gmail js give get got done abhimanyu he his him dasarwar use used using`.split(
    /\s+/,
  ),
);
const PHRASES = [
  [/\bon[\s-]?prem(?:ise|ises)?\b/g, 'onprem'],
  [/\be-?commerce\b/g, 'ecommerce'],
  [/\bpower\s?bi\b/g, 'powerbi'],
  [/\bhugging\s?face\b/g, 'huggingface'],
  [/\bcross[\s-]encoder\b/g, 'crossencoder'],
  [/\bre[\s-]?rank/g, 'rerank'],
  [/\bam\/ns\b/g, 'amns'],
  [/\bdata scien(?:ce|tist)s?\b/g, 'datascience'],
  [/\bmachine learning\b|\bml\b/g, 'machinelearning'],
  [/\bfine[\s-]?tun\w*/g, 'finetune'],
  [/\bci\/cd\b/g, 'cicd'],
  [/\bb\.?\s?tech\b/g, 'btech'],
];
const SHOWN = {
  onprem: 'on-prem',
  ecommerce: 'e-commerce',
  powerbi: 'Power BI',
  huggingface: 'Hugging Face',
  crossencoder: 'cross-encoder',
  amns: 'AM/NS',
  datascience: 'data science',
  machinelearning: 'machine learning',
  finetune: 'fine-tuning',
  cicd: 'CI/CD',
  btech: 'B.Tech',
};
const ALIAS = {
  eval: 'evaluat',
  evaluate: 'evaluat',
  reranker: 'rerank',
  agentic: 'agent',
  doc: 'document',
  quer: 'query',
};

function stem(word) {
  let w = word;
  if (w.length <= 3) return ALIAS[w] ?? w;
  w = w
    .replace(/ies$/, 'y')
    .replace(/sses$/, 'ss')
    .replace(/([^su])s$/, '$1');
  if (w.length > 6)
    w = w
      .replace(/ational$/, 'ate')
      .replace(/ation$/, 'ate')
      .replace(/ment$/, '');
  if (w.length > 5) w = w.replace(/ing$/, '').replace(/ed$/, '');
  if (w.length > 4) w = w.replace(/e$/, '');
  return ALIAS[w] ?? w;
}
const plain = (text) =>
  PHRASES.reduce(
    (t, [a, b]) => t.replace(a, b),
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[‘’]/g, "'"),
  );
const words = (text) =>
  plain(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w));
export const tokens = (text) => words(text).map(stem);

// What a word in a question should also look for.
const ALSO = Object.fromEntries(
  Object.entries({
    local: 'onprem ollama',
    private: 'onprem network sensitive',
    secure: 'onprem network sensitive',
    evaluation: 'deepeval faithful',
    test: 'evaluation deepeval',
    quality: 'evaluation faithful deepeval',
    accurate: 'faithful deepeval evaluation',
    trust: 'deepeval faithful sources',
    right: 'faithful deepeval evaluation',
    hallucination: 'sources faithful guardrails',
    agent: 'langgraph tools crewai',
    safe: 'guardrails approval privacy',
    privacy: 'guardrails presidio onprem',
    text2sql: 'sql selectai',
    rag: 'retrieval hybrid rerank',
    retrieval: 'rag hybrid rerank',
    search: 'retrieval',
    vector: 'qdrant pinecone astradb faiss',
    database: 'qdrant pinecone astradb mysql mongodb',
    llm: 'language ollama openai langchain',
    chatbot: 'complaint assistant',
    cms: 'complaint',
    deploy: 'docker eks aws production',
    cloud: 'aws eks',
    kubernetes: 'eks docker',
    fast: 'seconds',
    latency: 'seconds',
    cost: 'operating',
    impact: 'cost tickets faithful',
    results: 'cost tickets faithful',
    python: 'pandas numpy fastapi pytorch',
    machinelearning: 'pytorch tensorflow models',
    datascience: 'pandas diploma dashboards powerbi',
    statistics: 'datascience regression',
    analytics: 'powerbi dashboards',
    hire: 'email contact roles',
    hiring: 'email contact roles',
    available: 'email contact roles',
    reach: 'email contact',
    education: 'diploma btech',
    degree: 'diploma btech',
    study: 'diploma btech',
    studied: 'diploma btech',
    certification: 'certified specialization',
    certificates: 'certified specialization',
    worked: 'role amns primal accenture',
    job: 'role',
    experience: 'role',
    companies: 'role amns primal accenture',
  }).map(([k, v]) => [tokens(k)[0], tokens(v)]),
);

// The passages. "also" is searched but not shown.
const list = [];
const add = (group, source, text, also = '', to = '', weight = 1) =>
  list.push({ group, source, text, also, to, weight });
export const questions = [
  {
    q: 'What have you built with LLMs?',
    chip: 'LLM work',
    a: 'Resolvr, a support desk that routes complaints and drafts cited replies. Select AI, an agent that answers data questions by writing SQL. And two RAG systems in production at AM/NS India.',
    also: 'projects built build made language model llm genai rag',
    from: ['cms', 'selectai', 'hr', 'portal'],
  },
  {
    q: 'Do you have machine learning experience?',
    chip: 'Machine learning',
    a: 'Yes. At Primal Infosys I built machine learning and deep learning models end to end, from data preparation to monitoring, and tuned them to 95% accuracy.',
    also: 'ml models deep learning experience pytorch tensorflow',
    from: ['primal', 'skills'],
  },
  {
    q: 'Can you do data science?',
    chip: 'Data science',
    a: 'It is my job: I am a Data Scientist at AM/NS India, with a Postgraduate Diploma in Data Science from IIIT Bangalore. Before that, at Primal Infosys, I explored datasets of over 1M records and built the models on top of them.',
    also: 'data scientist analysis analytics',
    from: ['amns', 'education', 'primal'],
  },
  {
    q: 'How do you know the answers are right?',
    chip: 'Testing',
    a: 'I measure them. On 200 test cases, Resolvr finds 94% of the relevant policy text, and its drafts score 97% to 99% on faithfulness to their sources.',
    also: 'evaluation quality accuracy test hallucination trust measure',
    from: ['cms', 'amns'],
  },
  {
    q: 'How do you keep AI safe?',
    chip: 'Safety',
    a: 'Private data stays in, and a person has the last word. Resolvr hides Aadhaar and PAN numbers and holds risky drafts for review. Select AI can only read data, and asks before a large query.',
    also: 'guardrails safety security privacy personal data human in the loop approval responsible',
    from: ['cms', 'selectai'],
  },
  {
    q: 'What runs on-prem?',
    chip: 'On-prem',
    a: 'At AM/NS India, language models run on Ollama inside the company network, so sensitive documents never leave it, and p95 response stays under five seconds.',
    also: 'private secure local on premise',
    from: ['amns', 'hr', 'portal'],
  },
];
const more = [
  {
    q: 'How many years of experience do you have?',
    a: 'Over five. I am a Data Scientist at AM/NS India since May 2024. Before that I was an ML Engineer at Primal Infosys, and earlier an Application Development Analyst at Accenture, building Power BI dashboards.',
    also: 'years long career background seniority',
    from: ['amns', 'primal', 'accenture'],
  },
];
for (const f of [...questions, ...more]) add('faq', f.q, f.a, `${f.q} ${f.also}`, f.from);
for (const p of projects) {
  const tech = p.tech.join(' ');
  add(p.id, p.title, p.text, `${p.title} ${p.title} ${tech} ${p.where} ${p.also}`, p.id);
  add(
    p.id,
    p.title,
    `${p.big} ${p.label}${
      p.scores
        ? `, ${p.scores
            .slice(1)
            .map(([n, , v]) => `${v} ${n.toLowerCase()}`)
            .join(', ')}`
        : ''
    }. ${p.proof ?? ''}`.trim(),
    `${tech} result impact outcome`,
    p.id,
  );
  add(
    p.id,
    p.title,
    `Built with ${p.tech.map((t) => (t === 'tool calling and routing' ? 'tool calling' : t)).join(', ')}.`,
    'stack tools technology',
    p.id,
    0.6,
  ); // a list of tools answers less than a sentence does
}
for (const j of jobs) {
  j.points.forEach((t) => add(j.id, `${j.role}, ${j.at}`, t, `${j.tech.join(' ')} role work`, j.id));
  add(
    j.id,
    `${j.role}, ${j.at}`,
    `${j.role} at ${j.at}, ${j.place}. ${j.when}.`,
    'role job work experience company',
    j.id,
  );
}
for (const s of skills)
  add(`skill-${s.name}`, `Skills: ${s.name}`, `${s.items.join(', ')}.`, `${s.name} skills know`, 'skills');
for (const e of education)
  add('education', 'Education', `${e.what}, ${e.where}.`, 'education degree iiit', 'education');
for (const c of certificates)
  add(
    'certificates',
    'Certificates',
    `${c.what}, ${c.where}, ${c.when}.`,
    'certification certified course',
    'education',
  );
add(
  'contact',
  'Contact',
  `Call ${me.phone}, email ${me.email}, or find me on LinkedIn and GitHub. Based in Surat, India.`,
  'contact phone number mobile call email mail hire roles available reach location where live based',
  'contact',
);
export const passages = list;

// The index: how often each word appears in each passage, and how rare it is overall.
// Names keep their capitals when they are shown: a word that is never written in lower case is a name.
const spelled = new Map(),
  common = new Set();
for (const p of list)
  for (const m of `${p.text} ${p.also}`.matchAll(/[A-Za-z0-9]+/g)) {
    const w = m[0],
      l = w.toLowerCase(),
      name = /[A-Z].*[A-Z]/.test(w),
      opens = !m.index || /[.?!:]\s*$/.test(m.input.slice(0, m.index)); // a capital that only opens a sentence proves nothing
    if (w === l) common.add(l);
    else if (name || (!opens && !spelled.has(l))) spelled.set(l, w);
  }
for (const l of common) if (!/[A-Z].*[A-Z]/.test(spelled.get(l) ?? '')) spelled.delete(l);
const surface = new Map(),
  docs = list.map((p) => {
    const all = `${p.text} ${p.source} ${p.source} ${p.also}`,
      tf = new Map(),
      t = tokens(all);
    for (const w of words(all)) {
      const s = stem(w);
      if (!surface.has(s) || surface.get(s).length > w.length)
        surface.set(s, SHOWN[w] ?? spelled.get(w) ?? w);
    }
    for (const s of t) tf.set(s, (tf.get(s) ?? 0) + 1);
    return { tf, n: t.length, shown: new Set(tokens(p.text)) };
  });
const df = new Map();
for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
const mean = docs.reduce((s, d) => s + d.n, 0) / docs.length,
  idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))]));
export const vocabulary = [...df.keys()].map((term) => ({
  term,
  word: surface.get(term) ?? term,
  idf: idf.get(term),
  docs: docs.flatMap((d, i) => (d.tf.has(term) ? [i] : [])),
}));

export function search(question) {
  const started = performance.now(),
    typed = [...new Set(tokens(question))],
    weight = new Map();
  for (const t of typed)
    if (idf.has(t)) weight.set(t, 1);
    else if (t.length > 2)
      for (const { term } of vocabulary) if (term.startsWith(t) && !weight.has(term)) weight.set(term, 0.6);
  for (const t of typed) for (const m of ALSO[t] ?? []) if (idf.has(m) && !weight.has(m)) weight.set(m, 0.35);
  const hits = docs
    .map((d, i) => {
      let score = 0;
      const matched = [];
      for (const [t, w] of weight) {
        const f = d.tf.get(t);
        if (!f) continue;
        const said = d.shown.has(t) ? 1.15 : 1; // a word the visitor will read counts a little more than a hidden hint
        score += (said * (w * idf.get(t) * (f * 2.2))) / (f + 1.2 * (0.25 + (0.75 * d.n) / mean));
        matched.push(t);
      }
      return { ...list[i], i, score: score * list[i].weight, matched };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
  return { hits, terms: [...weight.keys()], total: list.length, ms: performance.now() - started };
}
export const wordFor = (term) => surface.get(term) ?? term;
