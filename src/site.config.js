/**
 * The page's sections, in scroll order, and the layer of the forward pass each
 * one is. One list feeds the HUD, the scroll director and the boot screen.
 * `nav` marks the handful short enough to fit across the header. Sections that
 * share a layer (Skills and Credentials are both weights) share its kicker.
 */
export const sections = [
  { id: "top", label: "Input", layer: "L0", name: "input" },
  { id: "stats", label: "Numbers", layer: "L1", name: "embedding" },
  { id: "work", label: "Work", nav: true, layer: "L2", name: "attention" },
  { id: "pipeline", label: "Pipeline", nav: true, layer: "L3", name: "inference" },
  { id: "experience", label: "Experience", nav: true, layer: "L4", name: "training log" },
  { id: "skills", label: "Skills", nav: true, layer: "L5", name: "weights" },
  { id: "credentials", label: "Credentials", layer: "L5", name: "weights" },
  { id: "approach", label: "Approach", layer: "SYS", name: "system prompt" },
  { id: "contact", label: "Contact", nav: true, layer: "L6", name: "output" },
];

/** One entry per distinct layer, in order, each starting at its first section. */
export const layers = sections.reduce((list, section) => {
  if (!list.some((l) => l.layer === section.layer)) {
    list.push({ layer: section.layer, name: section.name, id: section.id });
  }
  return list;
}, []);

/** "L2 · attention" — the kicker a section opens with. */
export function kickerFor(id) {
  const section = sections.find((s) => s.id === id);
  return section ? `${section.layer} · ${section.name}` : "";
}

/**
 * The contact section's softmax. Playful, and labelled so on the page: these
 * are guesses about which link a visitor will press, not figures about anyone.
 * The world's last formation draws the same three bars.
 */
export const nextActions = [
  { key: "email", p: 0.62 },
  { key: "linkedin", p: 0.27 },
  { key: "github", p: 0.11 },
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
