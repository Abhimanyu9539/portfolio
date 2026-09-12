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
    diagram: docPortalDiagram,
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
    diagram: ecommerceDiagram,
    demo: "https://youtu.be/twwJIcAAuJU",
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

/** Headline figures for the strip under the hero. */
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
