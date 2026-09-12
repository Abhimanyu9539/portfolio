import docPortalDiagram from "./assets/Document Portal - System Architecture.png";
import ecommerceDiagram from "./assets/Ecommerce Product Assistant - Architecture.png";

/**
 * Each project leads with its outcome. `value` is optional — where there is no
 * honest number, `label` carries the result on its own.
 * `demo` and `github` are omitted unless the link is real; the UI hides what is
 * missing rather than rendering a dead icon.
 */
export const projects = [
  {
    id: "complaint-agent",
    title: "Complaint Management Chatbot",
    context: "AM/NS India, on-prem",
    outcome: { value: 95, unit: "%", label: "contextual recall, up from 70%" },
    problem:
      "Resolving a complaint meant reading the policy that governed it and finding how similar cases had been settled before — two separate archives, neither searchable in the way anyone actually asks.",
    built:
      "A RAG system over both corpora at once: policy documents and resolved case records. Retrieval is hybrid — BM25 alongside dense vectors, with LLM-generated multi-query expansion, weighted RRF fusion, and a cross-encoder reranking what comes back. A LangGraph pipeline serves it through FastAPI with LangSmith tracing; Qdrant holds the vectors and MS SQL holds complaint lifecycle state. Ingestion is idempotent: a policy update re-chunks and re-indexes without duplicating vectors.",
    result:
      "Contextual recall went from 70% to 95%, measured on a DeepEval harness of 50 hand-written goldens scored for recall, precision and relevancy — not spot-checked by eye. It runs on-prem against Ollama, so complaint data never leaves the network.",
    tech: ["LangGraph", "LangChain", "Ollama", "Qdrant", "DeepEval", "FastAPI", "MS SQL"],
    flow: ["Complaint in", "Hybrid retrieve", "RRF fusion", "Rerank", "Answer + cite"],
    github: "https://github.com/Abhimanyu9539/complaint-management-system",
    // Only the metrics that were actually measured carry numbers. `also` names
    // the other dimensions the harness scores, without inventing figures for
    // them — the panel renders them as measured-but-unquoted.
    evals: {
      harness: "DeepEval · 50 hand-written goldens",
      metrics: [{ name: "Contextual recall", before: 70, after: 95, unit: "%" }],
      also: ["Contextual precision", "Answer relevancy"],
    },
  },
  {
    id: "hr-assistant",
    title: "HR Policy Assistant",
    context: "AM/NS India, internal tool",
    outcome: { value: 80, unit: "%", label: "fewer repetitive HR helpdesk tickets" },
    problem:
      "Employees asked HR the same leave, benefits and reimbursement questions every week, because the answers were buried in long policy documents nobody reads end to end.",
    built:
      "A retrieval assistant over the internal HR policy set, built on OpenAI embeddings and LangChain. It holds a conversation rather than answering one question at a time — each query is rephrased against what came before, so follow-ups land in context. Prompt templates and document ranking are tuned to constrain answers to the retrieved policy text.",
    result:
      "Ticket volume for repetitive policy queries fell by roughly 80%, and the tuning cut unsupported answers on the ambiguous questions where policy only half-covers the case. HR spends its time on decisions that genuinely need a person.",
    tech: ["LangChain", "OpenAI", "RAG", "Pinecone", "FastAPI"],
    flow: ["Question", "Rephrase in context", "Retrieve policy", "Answer + cite clause"],
  },
  {
    id: "document-portal",
    title: "Enterprise Document Portal",
    context: "AM/NS India, production",
    outcome: { value: 65, unit: "%", label: "less time spent finding documents" },
    problem:
      "Finding a single clause across thousands of internal policies and reports meant trawling shared drives or waiting on whoever wrote it.",
    built:
      "A retrieval portal over 5,000+ enterprise documents. LangGraph orchestrates retrieval, reasoning and generation; chunking and ranking are tuned per document type; every answer cites the source it came from.",
    result:
      "Retrieval time fell by about 65%, with most answers back in under four seconds. Several teams now query the archive in plain language instead of filing a request.",
    tech: ["LangGraph", "LangChain", "AstraDB", "FastAPI", "Docker"],
    flow: ["Question", "Retrieve", "Rank per doc type", "Generate", "Answer + source"],
    diagram: docPortalDiagram,
    github: "https://github.com/Abhimanyu9539/Document_portal",
  },
  {
    id: "product-assistant",
    title: "E-commerce Product Assistant",
    context: "Side project",
    outcome: { value: 40, unit: "%", label: "fewer zero-result product searches" },
    problem:
      "Keyword search fell over on the way people actually ask about products. Anything conversational or ambiguous — “is this good for a small kitchen?” — came back empty.",
    built:
      "A LangGraph agent that routes each question between an AstraDB vector index of the catalogue and live web search when the catalogue is thin or out of date. FastAPI service, containerised, running on EKS behind a load balancer, with tests gating every deploy.",
    result:
      "Zero-result searches dropped by roughly 40% across a catalogue of several thousand products. About one in five questions is answered by the web-search fallback — queries that used to dead-end.",
    tech: ["LangGraph", "LangChain", "AstraDB", "FastAPI", "Docker", "AWS EKS"],
    flow: ["Question", "Route", "Catalogue or web", "Synthesize", "Answer"],
    diagram: ecommerceDiagram,
    demo: "https://youtu.be/twwJIcAAuJU",
    github: "https://github.com/Abhimanyu9539/ecommerce-product-assistant",
  },
];

/**
 * Roles, newest first.
 *
 * `start`/`end` are the source of truth for every length of time on the page —
 * per-role and total — so nothing here is a hand-counted year that quietly goes
 * stale. `focus` is the remit in one line; the bullets are what came of it.
 * `shipped` holds ids from `projects` above rather than repeated titles, so a
 * renamed project cannot leave the timeline out of step with the deck.
 */
export const experience = [
  {
    role: "AI Engineer",
    company: "AM/NS India",
    period: "May 2024 — present",
    start: "2024-05",
    end: null,
    location: "Surat",
    focus: "Retrieval, agents, evaluation, and the on-prem infrastructure underneath them.",
    bullets: [
      "Architected and shipped production RAG systems for internal users, built on LangChain and LangGraph with vector databases for retrieval and structured multi-step orchestration.",
      "Deployed on-premise LLM inference via Ollama to keep sensitive documents inside the network perimeter, holding p95 response latency under five seconds.",
      "Established a prompt evaluation workflow — versioned templates tested against a curated question set — cutting unsupported and off-topic answers through iterative refinement.",
      "Introduced systematic RAG evaluation with DeepEval, replacing ad-hoc spot-checking with reproducible golden-set scoring across both retrieval and generation.",
      "Cut operational cost by 70% on the processes these systems automated.",
    ],
    stack: [
      "LangGraph",
      "LangChain",
      "Ollama",
      "Qdrant",
      "Pinecone",
      "FastAPI",
      "DeepEval",
      "LangSmith",
      "Docker",
    ],
    shipped: ["complaint-agent", "hr-assistant", "document-portal"],
  },
  {
    role: "ML Engineer",
    company: "Primal Infosys",
    period: "Jun 2023 — May 2024",
    start: "2023-06",
    end: "2024-05",
    location: "Pune",
    focus: "Recommendation systems and applied machine learning, data through to serving.",
    bullets: [
      "Designed and implemented ML and deep learning models for recommendation systems serving 10,000+ users.",
      "Ran exploratory analysis across datasets of 1M+ records in Pandas — profiling, aggregation and statistical summarisation — to establish what the models could actually learn from.",
      "Engineered the preprocessing underneath: Pandas for cleaning and transformation, NumPy for scaling, normalisation and feature engineering.",
      "Tuned the result to a 95% accuracy improvement over the baseline models.",
    ],
    stack: ["Python", "PyTorch", "TensorFlow", "Pandas", "NumPy", "FastAPI", "AWS"],
  },
  {
    role: "Application Development Analyst",
    company: "Accenture",
    period: "Jun 2017 — Jan 2020",
    start: "2017-06",
    end: "2020-01",
    location: "Pune",
    focus: "Business intelligence and reporting for enterprise stakeholders.",
    bullets: [
      "Built interactive Power BI dashboards for business intelligence and data visualisation.",
      "Worked with business stakeholders to gather requirements and turn them into analytics people actually used.",
    ],
    stack: ["Power BI", "SQL", "Excel"],
  },
];

const WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

/** Small numbers read better as words in prose. */
export const inWords = (n) => WORDS[n] ?? String(n);

/** Months worked in a role. An open-ended role is counted up to today. */
export function roleMonths({ start, end }) {
  const [sy, sm] = start.split("-").map(Number);
  const now = new Date();
  const [ey, em] = end
    ? end.split("-").map(Number)
    : [now.getFullYear(), now.getMonth() + 1];
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}

/** "2 yr 4 mo", dropping either half once it reads as noise. */
export function formatMonths(months) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [years ? `${years} yr` : null, rest ? `${rest} mo` : null].filter(Boolean);
  return parts.length ? parts.join(" ") : "under a month";
}

/** Time actually spent in a role — not the span from the first job to today. */
export const yearsOfExperience = Math.floor(
  experience.reduce((total, job) => total + roleMonths(job), 0) / 12,
);

/** Roles are newest first, so the current one is the language-model years. */
export const yearsInAI = Math.floor(roleMonths(experience[0]) / 12);

export const skills = [
  {
    name: "Agents & orchestration",
    short: "Agents",
    items: ["LangGraph", "LangChain", "CrewAI", "AutoGen", "n8n", "tool calling & routing", "multi-step reasoning"],
  },
  {
    name: "Retrieval",
    short: "Retrieval",
    items: ["Hybrid search (BM25 + dense)", "multi-query expansion", "RRF fusion", "cross-encoder reranking", "chunking strategy", "Qdrant", "Pinecone", "AstraDB", "FAISS"],
  },
  {
    name: "Evaluation & observability",
    short: "Evaluation",
    items: ["DeepEval", "LangSmith", "golden-set scoring", "RAGAS", "MLflow", "hallucination mitigation"],
  },
  {
    name: "Backend & data",
    short: "Backend",
    items: ["Python", "FastAPI", "Flask", "Node.js", "MySQL", "MongoDB", "Supabase", "REST APIs"],
  },
  {
    name: "Machine learning",
    short: "ML",
    items: ["PyTorch", "TensorFlow", "HuggingFace", "LLM finetuning", "embeddings", "Pandas & NumPy", "regression & classification"],
  },
  {
    name: "Infrastructure",
    short: "Infra",
    items: ["Docker", "AWS (EC2, EKS, S3)", "Ollama", "on-prem inference", "CI/CD", "Linux"],
  },
];

/**
 * The one figure that gets the big cell in the bento. It leads because it is
 * the only number on this page with a written-down harness behind it — every
 * other stat is an outcome, this one is a measurement.
 */
export const headlineStat = {
  from: 70,
  value: 95,
  suffix: "%",
  label: "contextual recall, complaint agent",
  note: "Scored on 50 hand-written goldens in DeepEval — not spot-checked by eye.",
};

/** The supporting figures around it. */
export const stats = [
  { value: yearsOfExperience, suffix: "+", label: "years building software" },
  { value: 3, label: "LLM systems in production" },
  { value: 70, suffix: "%", label: "lower operational cost" },
  { prefix: "<", value: 5, suffix: " s", label: "p95 on-prem response" },
];

/** The marquee under the stats. Order is deliberate: it reads as a pipeline. */
export const tools = [
  "LangGraph",
  "LangChain",
  "AstraDB",
  "Qdrant",
  "Pinecone",
  "FAISS",
  "FastAPI",
  "Ollama",
  "Docker",
  "AWS EKS",
  "LangSmith",
  "DeepEval",
  "RAGAS",
  "MLflow",
  "PyTorch",
  "HuggingFace",
  "CrewAI",
  "n8n",
  "OpenAI",
];

/** Degrees, newest first. */
export const education = [
  {
    school: "International Institute of Information Technology, Bangalore",
    award: "Post Graduate Diploma, Data Science",
  },
  {
    school: "Vishwakarma Institute of Technology",
    award: "B.Tech",
  },
];

/** Certifications, newest first. */
export const certificates = [
  { name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", when: "Feb 2025" },
  { name: "Gen AI Pinnacle", issuer: "Analytics Vidhya", when: "Oct 2024 — Mar 2025" },
  { name: "OpenCV Specialization", issuer: "PyImageSearch University", when: "Aug 2023 — Aug 2024" },
  { name: "Deep Learning Specialization", issuer: "Coursera", when: "Jul 2020" },
];

export const principles = [
  {
    id: "evaluate",
    title: "Evaluate before you build",
    body: "Retrieval breaks in predictable ways: the wrong chunk, a confident answer with nothing behind it, a question nobody anticipated. I build the evaluation first and keep it running long after launch.",
  },
  {
    id: "onprem",
    title: "On-prem by default",
    body: "Most of my production work runs inside the network, with no hosted API to fall back on. Models get picked deliberately rather than by habit, and retrieval has to earn the latency it costs.",
  },
  {
    id: "observe",
    title: "Observe from day one",
    body: "Tracing, evaluation and cost tracking ship with the first deploy, not after the first incident. If I cannot see why an answer was wrong, I cannot fix it.",
  },
];

/**
 * The scripted walkthrough behind the Pipeline section.
 *
 * This is an illustration, not a live endpoint. The passages are
 * representative of the complaint corpus rather than drawn from it — the real
 * one is on-prem and not mine to publish. What is real is the *shape*: these
 * are the stages the complaint agent runs, in this order, and the reordering
 * between them is the kind each stage exists to do.
 *
 * The component is a dumb renderer — every stage declares its own `kind` and
 * carries the data that kind needs, so adding a stage never means touching the
 * component.
 */
export const pipeline = {
  question: "Can a contractor claim overtime for a shutdown shift?",
  disclaimer:
    "Illustrative passages — the live corpus is on-prem. The stages, and the order they run in, are the real ones.",

  docs: {
    p1: { title: "Overtime Policy", ref: "§4.2 — shutdown shifts", kind: "policy" },
    p2: { title: "Contractor Engagement Terms", ref: "§11 — hours and claims", kind: "policy" },
    p3: { title: "Case #2291", ref: "contractor overtime claim, upheld", kind: "case" },
    p4: { title: "Leave & Attendance Policy", ref: "§2 — recording hours", kind: "policy" },
    p5: { title: "Shift Allowance Circular", ref: "2023 revision", kind: "policy" },
    p6: { title: "Case #1847", ref: "shutdown overtime, rejected", kind: "case" },
  },

  stages: [
    {
      id: "ask",
      name: "Question",
      kind: "query",
      caption:
        "One question, asked the way people actually ask it — not in the vocabulary the policy is written in.",
    },
    {
      id: "expand",
      name: "Multi-query expansion",
      kind: "queries",
      caption:
        "An LLM rewrites the question three ways. A passage that only matches one phrasing still surfaces.",
      queries: [
        "contractor eligibility for overtime pay during plant shutdown",
        "are non-permanent staff entitled to shutdown shift allowance",
        "precedent: overtime claims filed by contract workers",
      ],
    },
    {
      id: "retrieve",
      name: "Hybrid retrieval",
      kind: "lanes",
      caption:
        "BM25 and dense vectors run at the same time over both corpora. Each is wrong in a different way — which is the whole reason to run both.",
      lanes: [
        {
          name: "BM25",
          hint: "Matches the words.",
          tone: "link",
          hits: [
            { doc: "p1", score: 0.91 },
            { doc: "p5", score: 0.74 },
            { doc: "p4", score: 0.66 },
            { doc: "p6", score: 0.58 },
          ],
        },
        {
          name: "Dense",
          hint: "Matches the meaning.",
          tone: "signal",
          hits: [
            { doc: "p3", score: 0.88 },
            { doc: "p1", score: 0.85 },
            { doc: "p2", score: 0.79 },
            { doc: "p6", score: 0.71 },
          ],
        },
      ],
    },
    {
      id: "fuse",
      name: "Weighted RRF",
      kind: "ranked",
      caption:
        "Reciprocal rank fusion merges the two lists by position rather than by score, so one lane's confident-but-wrong hit cannot dominate the other's.",
      hits: [
        { doc: "p1", from: "BM25 #1 · Dense #2" },
        { doc: "p3", from: "Dense #1" },
        { doc: "p6", from: "BM25 #4 · Dense #4" },
        { doc: "p2", from: "Dense #3" },
        { doc: "p5", from: "BM25 #2" },
      ],
    },
    {
      id: "rerank",
      name: "Cross-encoder rerank",
      kind: "ranked",
      caption:
        "The reranker reads the question against each passage instead of comparing vectors. It is the stage that notices this question is about a contractor.",
      hits: [
        { doc: "p2", move: 3 },
        { doc: "p1", move: -1 },
        { doc: "p3", move: -1 },
        { doc: "p6", move: -1 },
      ],
      dropped: ["p5"],
    },
    {
      id: "answer",
      name: "Answer",
      kind: "answer",
      caption: "Grounded in what came back, and carrying the clauses it leaned on.",
      text: "Yes — contractors engaged on shutdown shifts can claim overtime, but the claim is filed against §11 of the engagement terms rather than the standard overtime policy, and it needs the shift to have been logged by the site supervisor on the day.",
      cites: ["p2", "p1", "p3"],
    },
  ],
};
