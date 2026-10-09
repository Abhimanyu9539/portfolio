import { experience, projects, skills } from "../content";
import { site } from "../site.config";
import { excerpt, search } from "../retrieval/search";
import { projectAnchor } from "../retrieval/corpus";

const defaults = { projects, experience, skills, site, search };

const err = (text) => ({ lines: [{ text, tone: "err" }], action: null });
const firstName = (ctx) => ctx.site.name.split(" ")[0].toLowerCase();

/** The commands, in the order `help` lists them. `args` drives Tab completion. */
export function commandList(ctx = defaults) {
  const list = [
    { name: "help", usage: "help", about: "list commands" },
    { name: "ls", usage: "ls projects", about: "the systems I have shipped", args: () => ["projects"] },
    { name: "open", usage: "open <project>", about: "jump to a project", args: () => ctx.projects.map((p) => p.id) },
    { name: "cat", usage: "cat experience", about: "print the training log", args: () => ["experience"] },
    { name: "skills", usage: "skills", about: "print the weight matrix" },
    { name: "contact", usage: "contact", about: "how to reach me" },
    { name: "email", usage: "email", about: "copy my email address" },
    { name: "github", usage: "github", about: "open GitHub" },
    { name: "linkedin", usage: "linkedin", about: "open LinkedIn" },
  ];
  if (ctx.site.resumeUrl) list.push({ name: "resume", usage: "resume", about: "download my résumé" });
  list.push({ name: "clear", usage: "clear", about: "clear the screen" });
  list.push({
    name: "sudo",
    usage: `sudo hire ${firstName(ctx)}`,
    about: "you know you want to",
    args: () => [`hire ${firstName(ctx)}`],
  });
  return list;
}

/** Anything that is not a command is a question: BM25 over the page, top three, one per source. */
function ask(raw, ctx) {
  const result = ctx.search(raw, { k: 3 });
  if (!result.matches) {
    return { lines: [{ text: `no command or passage matched '${raw}' — type 'help'`, tone: "err" }], action: null, scores: null };
  }
  const ms = result.ms < 0.1 ? "<0.1" : result.ms.toFixed(1);
  return {
    lines: [
      { text: `${result.matches} passages retrieved · bm25 · ${ms} ms`, tone: "dim" },
      ...result.hits.map((hit) => ({
        text: `${hit.passage.source} — ${hit.passage.facet}`,
        sub: excerpt(hit.passage.text, hit.matched, 140),
        href: hit.passage.href,
        score: hit.relevance,
        tone: "hit",
      })),
    ],
    action: null,
    scores: result.relevance,
  };
}

/**
 * Runs one line of console input. Commands are case-insensitive and forgiving
 * about spacing; anything that is not a command falls through to the search.
 * Returns what to print and, at most, one thing for the UI to do.
 */
export function run(input, ctx = defaults) {
  const raw = input.trim();
  if (!raw) return { lines: [], action: null };
  const [head, ...rest] = raw.split(/\s+/);
  const name = head.toLowerCase();
  const arg = rest.join(" ").toLowerCase();
  if (!commandList(ctx).some((c) => c.name === name)) return ask(raw, ctx);

  switch (name) {
    case "help":
      return {
        lines: [
          ...commandList(ctx).map((c) => ({ text: `${c.usage.padEnd(22)}${c.about}`, tone: "out" })),
          { text: "anything else is a question — BM25 over this page", tone: "dim" },
        ],
        action: null,
      };
    case "ls":
      if (arg && arg !== "projects") return err(`ls: cannot access '${rest.join(" ")}': try 'ls projects'`);
      return {
        lines: ctx.projects.map((p) => ({ text: `${p.id.padEnd(19)} ${p.title}`, tone: "out" })),
        action: null,
      };
    case "open": {
      if (!arg) return err("usage: open <project> — try 'ls projects'");
      const prefixed = ctx.projects.filter((p) => p.id.startsWith(arg));
      const project = ctx.projects.find((p) => p.id === arg) ?? (prefixed.length === 1 ? prefixed[0] : null);
      if (!project) return err(`open: no such project '${rest.join(" ")}'`);
      return {
        lines: [{ text: `opening ${project.title}…`, tone: "ok" }],
        action: { type: "scroll", href: `#${projectAnchor(project)}` },
      };
    }
    case "cat":
      if (arg !== "experience") return err("cat: try 'cat experience'");
      return {
        lines: ctx.experience.map((job) => ({ text: `${job.period.padEnd(22)}${job.role}, ${job.company}`, tone: "out" })),
        action: { type: "scroll", href: "#experience" },
      };
    case "skills":
      return {
        lines: ctx.skills.map((group) => ({
          text: `${group.short.padEnd(12)}${group.items.slice(0, 4).join(", ")}${group.items.length > 4 ? ", …" : ""}`,
          tone: "out",
        })),
        action: { type: "scroll", href: "#skills" },
      };
    case "contact":
      return {
        lines: [
          { text: `email     ${ctx.site.email}`, tone: "out" },
          { text: `linkedin  ${ctx.site.linkedin}`, tone: "out" },
          { text: `github    ${ctx.site.github}`, tone: "out" },
        ],
        action: { type: "scroll", href: "#contact" },
      };
    case "email":
      return { lines: [{ text: ctx.site.email, tone: "out" }], action: { type: "copy", text: ctx.site.email } };
    case "github":
      return { lines: [{ text: `opening ${ctx.site.github}`, tone: "ok" }], action: { type: "open", url: ctx.site.github } };
    case "linkedin":
      return { lines: [{ text: `opening ${ctx.site.linkedin}`, tone: "ok" }], action: { type: "open", url: ctx.site.linkedin } };
    case "resume":
      return { lines: [{ text: "downloading résumé…", tone: "ok" }], action: { type: "open", url: ctx.site.resumeUrl } };
    case "clear":
      return { lines: [], action: { type: "clear" } };
    case "sudo": {
      const who = firstName(ctx);
      if (arg !== `hire ${who}`) return err(`sudo: only 'sudo hire ${who}' is permitted here`);
      return {
        lines: [
          { text: "[sudo] password for recruiter: ********", tone: "dim" },
          { text: "verifying credentials… ok", tone: "dim" },
          { text: "access granted ✓", tone: "ok" },
          { text: "opening contact channel…", tone: "out" },
        ],
        action: { type: "scroll", href: "#contact" },
      };
    }
    default:
      return ask(raw, ctx);
  }
}

/** Tab completion: a unique match completes; several are returned as options. */
export function complete(input, ctx = defaults) {
  const list = commandList(ctx);
  const [, head, space, tail] = input.match(/^\s*(\S*)(\s+)?(.*)$/);
  if (!space) {
    const options = list.map((c) => c.name).filter((name) => name.startsWith(head.toLowerCase()));
    if (options.length === 1) {
      const command = list.find((c) => c.name === options[0]);
      return { value: command.args ? `${command.name} ` : command.name, options: [] };
    }
    return { value: input, options };
  }
  const command = list.find((c) => c.name === head.toLowerCase());
  if (!command?.args) return { value: input, options: [] };
  const options = command.args().filter((a) => a.startsWith(tail.toLowerCase()));
  if (options.length === 1) return { value: `${command.name} ${options[0]}`, options: [] };
  return { value: input, options };
}

/** ↑/↓ history. Blank lines and immediate repeats are not stored. */
export function createHistory(limit = 50) {
  const items = [];
  let cursor = 0;
  return {
    push(entry) {
      if (entry.trim() && items[items.length - 1] !== entry) items.push(entry);
      if (items.length > limit) items.shift();
      cursor = items.length;
    },
    prev() {
      if (!items.length) return "";
      cursor = Math.max(0, cursor - 1);
      return items[cursor];
    },
    next() {
      cursor = Math.min(items.length, cursor + 1);
      return items[cursor] ?? "";
    },
  };
}
