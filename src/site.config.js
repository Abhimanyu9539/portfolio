/**
 * The page's sections, in scroll order. One list feeds both the header and the
 * index rail — `nav` marks the handful short enough to fit across the header,
 * while the rail, which has a full column to itself, shows every one.
 */
export const sections = [
  { id: "work", label: "Work", nav: true },
  { id: "pipeline", label: "Pipeline", nav: true },
  { id: "experience", label: "Experience", nav: true },
  { id: "skills", label: "Skills", nav: true },
  { id: "credentials", label: "Credentials" },
  { id: "approach", label: "Approach" },
  { id: "contact", label: "Contact", nav: true },
];

export const site = {
  name: "Abhimanyu Dasarwar",
  role: "AI Engineer",
  email: "jobsforabhi1@gmail.com",
  phone: "+91 74994 12049",
  location: "Surat, India",
  linkedin: "https://www.linkedin.com/in/abhimanyu-dasarwar/",
  github: "https://github.com/Abhimanyu9539",

  // Drop a PDF at public/resume.pdf and set this to "/resume.pdf" to show the
  // download button. Left null so the site never offers a link that 404s.
  resumeUrl: null,

  availability: "Available for AI engineer roles",
  headline: "I build retrieval and agent systems that run in production.",
  // Deliberately free of a year count: the Experience section derives that from
  // the dates in content.js, and a second hand-written copy would drift.
  lede: "AI engineer at AM/NS India, shipping LLM systems on-prem — RAG pipelines with hybrid retrieval, LangGraph agents, and the evaluation harnesses that keep them honest.",
  proof: "Three systems live in production, p95 under five seconds inside the network, 70% less spent on the work they replaced.",
  contactHeadline: "Hiring for AI engineering? Let’s talk.",
  description:
    "Abhimanyu Dasarwar is an AI engineer building production RAG pipelines, LangGraph agents, and the infrastructure underneath them.",
};
