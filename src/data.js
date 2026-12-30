// Every fact here comes from the résumé, the current portfolio, or the two public demo projects on GitHub.
// Where they differ, the résumé wins.
export const me = {
  name: 'Abhimanyu Dasarwar',
  roles: 'AI Engineer, ML Engineer and Data Scientist',
  lede: 'I build retrieval and agent systems that run in production, and the evaluation that keeps them honest. Over five years of experience, now at AM/NS India.',
  phone: '+91 74994 12049',
  email: 'jobsforabhi1@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abhimanyu-dasarwar/',
  github: 'https://github.com/Abhimanyu9539',
  // Put a PDF at public/resume.pdf and set this to 'resume.pdf' to show the download button.
  // While it is null there is no button, so the site never offers a link that leads nowhere.
  resume: null,
};

export const projects = [
  {
    id: 'cms',
    title: 'Resolvr',
    where: 'Complaint management system, an agentic RAG support desk',
    big: '90%',
    label: 'of complaints sent to the right department, out of 12',
    scores: [
      ['Right department', 90, '90%'],
      ['Policy text found', 94, '94%'],
      ['Faithful to sources', 98, '97–99%'],
    ],
    text: 'Reads each complaint, sends it to the right department and drafts a reply with cited sources. Aadhaar, PAN and UPI PINs are hidden before the AI sees them, and legal, safety or uncertain cases wait for a person.',
    proof:
      'Tested on 200 cases with DeepEval. It learns from resolved complaints, which raised correctness on repeat issues from 70% to 80%.',
    also: 'cms resolvr customer support tickets email guardrails presidio privacy personal data human review escalate department routing chatbot keyword semantic hybrid search cost tracking',
    tech: [
      'LangGraph',
      'LangChain',
      'Ollama',
      'Qdrant',
      'FastAPI',
      'React',
      'MS SQL',
      'DeepEval',
      'LangSmith',
      'n8n',
      'Airflow',
    ],
    github: 'https://github.com/Abhimanyu9539/complaint-management-system',
    page: 'https://abhimanyu9539.github.io/complaint-management-system/',
    open: true,
  },
  {
    id: 'selectai',
    title: 'Select AI',
    where: 'Agentic text-to-SQL assistant',
    big: '~11 s',
    label: 'from a question about the data to its answer',
    figures: [
      ['7', 'custom tools'],
      ['213', 'test questions'],
      ['Read-only', 'by design'],
    ],
    text: 'An agent that plans its own steps and writes SQL to answer questions about data. Its tools find the right tables, check and run the query, and ask the person when a request is unclear.',
    proof:
      'Before a large query it stops until someone approves it. It respects each person’s permissions, keeps its state, and retries when a query fails.',
    also: 'text to sql database analytics agent planning human in the loop approval guardrails permissions natural language question',
    tech: [
      'Claude',
      'tool calling and routing',
      'Python',
      'FastAPI',
      'Next.js',
      'PostgreSQL',
      'Celery',
      'Redis',
      'OpenTelemetry',
      'Docker',
    ],
    github: 'https://github.com/Abhimanyu9539/SelectAI',
    page: 'https://abhimanyu9539.github.io/SelectAI/',
    open: true,
  },
  {
    id: 'hr',
    title: 'HR policy assistant',
    where: 'AM/NS India, internal tool',
    big: '80%',
    label: 'fewer repetitive HR tickets',
    before: 100,
    after: 20,
    text: 'Employees asked HR the same leave and reimbursement questions every week. This assistant holds a conversation, rephrases each question in context and answers only from the policy text it retrieved.',
    also: 'question rephrase in context search policy clause',
    tech: [
      'LangChain',
      'Ollama',
      'OpenAI',
      'Pinecone',
      'FastAPI',
      'prompt engineering',
      'DeepEval',
      'LangSmith',
    ],
  },
  {
    id: 'portal',
    title: 'Enterprise document portal',
    where: 'AM/NS India, production',
    big: '65%',
    label: 'less time spent finding documents',
    before: 100,
    after: 35,
    text: 'One plain-language search over more than 5,000 company documents. Chunking and ranking are tuned per document type, every answer cites its source, and most come back in under four seconds.',
    proof:
      'The live system runs its language models on-prem with Ollama. Only the public demo uses OpenRouter.',
    also: 'search rank by type write answer source',
    tech: [
      'LangGraph',
      'LangChain',
      'Ollama',
      'OpenRouter',
      'OpenAI',
      'FAISS',
      'MongoDB',
      'NeMo Guardrails',
      'DeepEval',
      'FastAPI',
      'React',
      'Docker',
    ],
    github: 'https://github.com/Abhimanyu9539/Document_portal',
    open: true,
  },
  {
    id: 'shop',
    title: 'E-commerce product assistant',
    where: 'Side project',
    big: '40%',
    label: 'fewer zero-result searches',
    before: 100,
    after: 60,
    text: 'Shoppers ask in whole sentences, and keyword search came back empty. A LangGraph agent routes each question to the catalogue or to live web search. It runs on AWS EKS, with tests gating every deploy.',
    also: 'route catalogue web combine answer',
    tech: [
      'LangGraph',
      'LangChain',
      'MCP',
      'OpenRouter',
      'OpenAI',
      'AstraDB',
      'NeMo Guardrails',
      'RAGAS',
      'FastAPI',
      'Docker',
      'AWS EKS',
    ],
    github: 'https://github.com/Abhimanyu9539/ecommerce-product-assistant',
    demo: 'https://youtu.be/twwJIcAAuJU',
  },
];

export const jobs = [
  {
    id: 'amns',
    role: 'Data Scientist',
    at: 'AM/NS India',
    place: 'Surat',
    when: 'May 2024 to now',
    points: [
      'Designed and shipped two production RAG systems for internal users, on LangChain and LangGraph.',
      'Runs language models on-prem with Ollama, so sensitive documents stay inside the network, with p95 response under five seconds.',
      'Set up prompt testing: versioned templates run against a fixed set of questions, which cut unsupported and off-topic answers.',
      'Replaced spot checks with DeepEval golden sets that score both the retrieval and the answers.',
    ],
    tech: [
      'LangGraph',
      'LangChain',
      'Ollama',
      'Qdrant',
      'Pinecone',
      'FastAPI',
      'DeepEval',
      'LangSmith',
      'Docker',
    ],
  },
  {
    id: 'primal',
    role: 'ML Engineer',
    at: 'Primal Infosys',
    place: 'Pune',
    when: 'Jun 2023 to May 2024',
    points: [
      'Designed and built machine learning and deep learning models end to end, from data preparation to monitoring.',
      'Explored datasets of 1M+ records to find the patterns and features that went into the models.',
      'Built pipelines for data cleaning, feature scaling and feature engineering.',
      'Trained and benchmarked regression and neural network models.',
      'Tuned models with cross-validation and hyperparameter search, reaching 95% accuracy.',
    ],
    tech: ['Python', 'PyTorch', 'TensorFlow', 'Pandas', 'NumPy', 'FastAPI', 'AWS'],
  },
  {
    id: 'accenture',
    role: 'Application Development Analyst',
    at: 'Accenture',
    place: 'Pune',
    when: 'Jun 2017 to Jan 2020',
    points: [
      'Created interactive dashboards using Power BI for business intelligence and data visualization.',
      'Collaborated with business stakeholders to gather requirements and deliver analytics solutions.',
    ],
    tech: ['Power BI', 'SQL', 'Excel'],
  },
];
// The few figures that sum up each job, and what was shipped there.
export const highlights = {
  amns: [
    ['2', 'RAG systems in production'],
    ['<5 s', 'p95 response time'],
    ['70%', 'lower operating cost'],
  ],
  primal: [
    ['95%', 'accuracy after tuning'],
    ['1M+', 'records explored'],
  ],
  accenture: [['2½ years', 'of dashboards and analytics']],
};
export const shipped = { amns: ['cms', 'selectai', 'hr', 'portal'] };

export const skills = [
  {
    name: 'Agents',
    say: 'Systems that plan, choose a tool and act on the result.',
    items: ['LangGraph', 'LangChain', 'CrewAI', 'AutoGen', 'MCP', 'n8n', 'tool calling and routing'],
  },
  {
    name: 'Retrieval',
    say: 'Finding the right passage before the model answers.',
    items: [
      'Hybrid search',
      'multi-query expansion',
      'RRF fusion',
      'cross-encoder reranking',
      'Qdrant',
      'Pinecone',
      'AstraDB',
      'FAISS',
    ],
  },
  {
    name: 'Language models',
    say: 'Choosing, prompting and tuning the model itself.',
    items: [
      'OpenAI',
      'Claude',
      'Ollama',
      'OpenRouter',
      'Hugging Face',
      'prompt engineering',
      'LLM fine-tuning',
    ],
  },
  {
    name: 'Guardrails',
    say: 'Keeping private data in, and unsafe actions out.',
    items: ['Presidio', 'NeMo Guardrails', 'Guardrails AI', 'human in the loop'],
  },
  {
    name: 'Evaluation',
    say: 'Knowing whether an answer is right, with numbers.',
    items: ['DeepEval', 'RAGAS', 'LangSmith', 'LangTrace', 'MLflow', 'golden-set scoring'],
  },
  {
    name: 'Machine learning',
    say: 'Models that learn patterns from data.',
    items: [
      'PyTorch',
      'TensorFlow',
      'Pandas',
      'NumPy',
      'regression and classification',
      'clustering',
      'ensembles',
    ],
  },
  {
    name: 'Backend and data',
    say: 'The services and databases underneath.',
    items: [
      'Python',
      'SQL',
      'FastAPI',
      'Flask',
      'Node.js',
      'PostgreSQL',
      'Supabase',
      'MS SQL',
      'MySQL',
      'MongoDB',
    ],
  },
  {
    name: 'Infrastructure',
    say: 'Where it all runs, and how it gets there.',
    items: ['Docker', 'AWS (EC2, EKS, S3)', 'Airflow', 'on-prem inference', 'CI/CD', 'Git', 'Linux'],
  },
];

export const education = [
  {
    what: 'Postgraduate Diploma in Data Science',
    where: 'International Institute of Information Technology, Bangalore',
  },
  { what: 'B.Tech', where: 'Vishwakarma Institute of Technology' },
];
export const certificates = [
  { what: 'AWS Certified Cloud Practitioner', where: 'Amazon Web Services', when: 'Feb 2025' },
  { what: 'Gen AI Pinnacle', where: 'Analytics Vidhya', when: 'Oct 2024 to Mar 2025' },
  { what: 'OpenCV Specialization', where: 'PyImageSearch University', when: 'Aug 2023 to Aug 2024' },
  { what: 'Deep Learning Specialization', where: 'Coursera', when: 'Jul 2020' },
];

// What each tool is, then what I did with it. The second line is left out where neither the résumé nor the projects say.
export const facts = {
  LangGraph: [
    'Runs an AI agent as a graph of steps.',
    'Runs Resolvr, the document portal and the product assistant.',
  ],
  LangChain: ['Building blocks for apps that use language models.', 'Used in four of my five projects.'],
  CrewAI: ['A framework for teams of agents that work together.'],
  AutoGen: ['Microsoft’s framework for agents that talk to each other.'],
  MCP: [
    'The Model Context Protocol, a standard way to give models tools and data.',
    'Connects the product assistant to its search tools.',
  ],
  n8n: ['Visual automation that connects apps and agents.', 'Brings customer emails into Resolvr.'],
  'tool calling and routing': [
    'Lets an agent choose a tool and use it.',
    'Select AI works through seven tools I wrote. The product assistant routes each question to the catalogue or the web.',
  ],
  'Hybrid search': [
    'Searches by keyword and by meaning at the same time.',
    'How Resolvr finds the right policy text.',
  ],
  'multi-query expansion': [
    'Rewrites a question several ways, so any wording can match.',
    'Resolvr rewrites each complaint in policy wording before it searches.',
  ],
  'RRF fusion': ['Merges several result lists by rank.', 'Combines Resolvr’s keyword and meaning searches.'],
  'cross-encoder reranking': [
    'Reads the question against each passage and reorders them.',
    'The last filter before Resolvr drafts a reply.',
  ],
  Qdrant: [
    'A database that finds text by its meaning.',
    'Holds the policies and past cases Resolvr searches.',
  ],
  Pinecone: ['A hosted vector database.', 'Finds the clauses the HR policy assistant answers from.'],
  AstraDB: ['A cloud database with vector search.', 'Indexes the catalogue for the product assistant.'],
  FAISS: ['Meta’s library for fast similarity search.', 'Finds the right passages in the document portal.'],
  OpenAI: [
    'A provider of language models and embeddings.',
    'Embeddings for the HR policy assistant, the document portal and the product assistant.',
  ],
  Claude: ['Anthropic’s family of language models.', 'The language model behind Select AI.'],
  OpenRouter: [
    'One service that reaches many hosted language models.',
    'A model provider for the product assistant, and for the public demo of the document portal.',
  ],
  Ollama: [
    'Runs language models on your own machines.',
    'Runs the language models on-prem, for Resolvr, the HR policy assistant and the document portal.',
  ],
  'Hugging Face': ['The main hub for open models and datasets.'],
  'prompt engineering': [
    'Writing and testing the instructions a model gets.',
    'At AM/NS India, versioned prompts are tested against a fixed set of questions.',
  ],
  'LLM fine-tuning': ['Trains a language model further on a narrower task.'],
  Presidio: [
    'Microsoft’s library for finding and hiding personal data.',
    'Hides personal data before Resolvr’s models see it.',
  ],
  'NeMo Guardrails': [
    'NVIDIA’s toolkit for keeping a model within its rules.',
    'Checks what goes into Resolvr, the document portal and the product assistant.',
  ],
  'Guardrails AI': [
    'Checks what a model wrote before anyone sees it.',
    'Catches invented numbers and missing sources in Resolvr’s drafts.',
  ],
  'human in the loop': [
    'The system stops and asks a person before anything risky.',
    'Risky drafts wait for review in Resolvr, and Select AI asks before a large query.',
  ],
  DeepEval: [
    'A test framework for language model answers.',
    'Scores Resolvr on 200 test cases, and the systems at AM/NS India.',
  ],
  RAGAS: ['Scores RAG answers for faithfulness and relevance.', 'Scores the product assistant’s answers.'],
  LangSmith: [
    'Traces what a language model app did, step by step.',
    'Traces Resolvr and the systems at AM/NS India, step by step.',
  ],
  LangTrace: ['Open-source tracing for language model apps.'],
  MLflow: ['Tracks experiments, models and their results.'],
  'golden-set scoring': [
    'Scores a system against questions with known answers.',
    '200 cases for Resolvr, and 213 questions for Select AI.',
  ],
  PyTorch: ['A deep learning framework.', 'Used for models at Primal Infosys.'],
  TensorFlow: ['A deep learning framework.', 'Used for models at Primal Infosys.'],
  Pandas: [
    'Python’s table and data analysis library.',
    'Explored datasets of over 1M records at Primal Infosys.',
  ],
  NumPy: ['Fast arrays and maths for Python.', 'Scaling and feature engineering at Primal Infosys.'],
  'regression and classification': [
    'Predicting numbers and categories from data.',
    'Trained and benchmarked models at Primal Infosys.',
  ],
  clustering: ['Finding natural groups in data without labels.'],
  ensembles: ['Combining several models so they beat any one of them.'],
  Python: ['The language of data science and AI.', 'Behind my agents, pipelines and models.'],
  SQL: [
    'The language of relational databases.',
    'What Select AI writes, and what I used for reporting at Accenture.',
  ],
  FastAPI: ['A fast Python framework for APIs.', 'The service behind all five of my projects.'],
  Flask: ['A small Python web framework.'],
  'Node.js': ['JavaScript on the server.'],
  PostgreSQL: ['A relational database.', 'The database behind Select AI.'],
  Supabase: ['Hosted PostgreSQL with sign-in and storage.', 'Runs the public demo of Resolvr.'],
  'MS SQL': ['Microsoft’s relational database.', 'Stores the complaints and their status.'],
  MySQL: ['A relational database.'],
  MongoDB: [
    'A document database.',
    'Remembers conversations in the document portal, and in Resolvr’s public demo.',
  ],
  Docker: [
    'Packages an app so it runs the same everywhere.',
    'Packages Select AI, the document portal and the product assistant.',
  ],
  'AWS (EC2, EKS, S3)': ['Amazon’s cloud.', 'Runs the product assistant on EKS, behind a load balancer.'],
  Airflow: ['Runs scheduled data pipelines.', 'Turns resolved complaints into searchable cases every night.'],
  'on-prem inference': [
    'Running models inside the company network.',
    'At AM/NS India, with p95 response under five seconds.',
  ],
  'CI/CD': [
    'Tests and ships every change automatically.',
    'Tests gate every deploy of the product assistant.',
  ],
  Git: ['Version control for code.'],
  Linux: ['The operating system under most servers.'],
  React: ['A library for building web interfaces.', 'The web apps of Resolvr and the document portal.'],
  'Next.js': ['A React framework for web apps.', 'Select AI’s web app.'],
  Celery: ['Runs background jobs for Python apps.', 'Runs Select AI’s long queries in the background.'],
  Redis: ['A very fast in-memory store.', 'Queues Select AI’s background work.'],
  OpenTelemetry: ['An open standard for tracing software.', 'Traces every step Select AI takes.'],
  'AWS EKS': [
    'Amazon’s service for running containers.',
    'Runs the product assistant, behind a load balancer.',
  ],
  AWS: ['Amazon’s cloud.', 'Used at Primal Infosys, and for the product assistant.'],
  'Power BI': [
    'Microsoft’s tool for interactive dashboards.',
    'Dashboards for enterprise teams at Accenture.',
  ],
  Excel: ['Spreadsheets.', 'Used for reporting at Accenture.'],
};
// Where a tool was used: read from the projects and jobs, plus the techniques and demo parts their descriptions name.
const alias = { 'AWS (EC2, EKS, S3)': ['AWS', 'AWS EKS'] };
const named = {
  'tool calling and routing': ['selectai', 'shop'],
  'Hybrid search': ['cms'],
  'multi-query expansion': ['cms'],
  'RRF fusion': ['cms'],
  'cross-encoder reranking': ['cms'],
  'prompt engineering': ['amns'],
  Presidio: ['cms'],
  'NeMo Guardrails': ['cms'],
  'Guardrails AI': ['cms'],
  'human in the loop': ['cms', 'selectai'],
  'golden-set scoring': ['cms', 'selectai', 'amns'],
  'on-prem inference': ['amns'],
  'CI/CD': ['shop'],
  Supabase: ['cms'],
  MongoDB: ['cms'],
  SQL: ['selectai'],
  'regression and classification': ['primal'],
};
const used = (tool, x) =>
  x.tech.some((t) => (alias[tool] ?? [tool]).includes(t)) || named[tool]?.includes(x.id);
export const usedIn = (...tools) =>
  [...projects, ...jobs].filter((x) => tools.some((t) => used(t, x))).map((x) => [x.id, x.title ?? x.at]);
