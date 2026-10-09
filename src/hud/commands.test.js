import { describe, expect, it } from "vitest";
import { commandList, complete, createHistory, run } from "./commands";
import { experience, projects, skills } from "../content";
import { site } from "../site.config";
import { search } from "../retrieval/search";

describe("run", () => {
  it("ignores empty input", () => {
    expect(run("   ")).toEqual({ lines: [], action: null });
  });
  it("lists the commands", () => {
    const out = run("help");
    expect(out.lines.some((l) => l.text.startsWith("ls projects"))).toBe(true);
    expect(out.action).toBeNull();
  });
  it("lists projects, with or without the argument", () => {
    expect(run("ls projects").lines.map((l) => l.text.split(/\s+/)[0])).toEqual(projects.map((p) => p.id));
    expect(run("ls").lines).toHaveLength(projects.length);
  });
  it("refuses other directories", () => {
    expect(run("ls secrets").lines[0].tone).toBe("err");
  });
  it("opens a project by id or unique prefix", () => {
    expect(run("open complaint-agent").action).toEqual({ type: "scroll", href: "#project-complaint-agent" });
    expect(run("open hr").action).toEqual({ type: "scroll", href: "#project-hr-assistant" });
  });
  it("explains a missing argument", () => {
    const out = run("open");
    expect(out.lines[0].tone).toBe("err");
    expect(out.lines[0].text).toMatch(/^usage: open/);
  });
  it("refuses an unknown project", () => {
    expect(run("open nonsense").lines[0].text).toMatch(/no such project/);
  });
  it("prints the training log and goes there", () => {
    const out = run("cat experience");
    expect(out.lines).toHaveLength(experience.length);
    expect(out.action).toEqual({ type: "scroll", href: "#experience" });
  });
  it("prints the weight matrix", () => {
    expect(run("skills").lines).toHaveLength(skills.length);
  });
  it("copies the email", () => {
    expect(run("email").action).toEqual({ type: "copy", text: site.email });
  });
  it("opens the profiles", () => {
    expect(run("github").action).toEqual({ type: "open", url: site.github });
    expect(run("linkedin").action).toEqual({ type: "open", url: site.linkedin });
  });
  it("clears", () => {
    expect(run("clear").action).toEqual({ type: "clear" });
  });
  it("lets you hire, and only hire", () => {
    const out = run("sudo hire abhimanyu");
    expect(out.lines.at(-2).text).toBe("access granted ✓");
    expect(out.action).toEqual({ type: "scroll", href: "#contact" });
    expect(run("sudo rm -rf /").lines[0].tone).toBe("err");
  });
  it("tolerates case and spacing", () => {
    expect(run("  OPEN   Complaint-Agent ").action).toEqual({ type: "scroll", href: "#project-complaint-agent" });
    expect(run("ls   Projects").lines).toHaveLength(projects.length);
    expect(run("Sudo Hire ABHIMANYU").action).toEqual({ type: "scroll", href: "#contact" });
  });
  it("offers the résumé only when there is one", () => {
    const withResume = { projects, experience, skills, search, site: { ...site, resumeUrl: "/resume.pdf" } };
    expect(run("resume", withResume).action).toEqual({ type: "open", url: "/resume.pdf" });
    const without = { ...withResume, site: { ...site, resumeUrl: null } };
    expect(commandList(without).map((c) => c.name)).not.toContain("resume");
    expect(run("resume", without).action).toBeNull();
  });
  it("searches the page for anything that is not a command", () => {
    const out = run("what runs on-prem?");
    expect(out.lines[0].text).toMatch(/passages retrieved · bm25/);
    const hits = out.lines.filter((l) => l.tone === "hit");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.length).toBeLessThanOrEqual(3);
    for (const hit of hits) {
      expect(hit.href).toMatch(/^#/);
      expect(hit.score).toBeGreaterThan(0);
    }
    expect(out.scores).toBeInstanceOf(Float32Array);
  });
  it("says so when nothing matches, and clears the world's scores", () => {
    const out = run("zzzqqq");
    expect(out.lines[0].tone).toBe("err");
    expect(out.scores).toBeNull();
  });
});

describe("complete", () => {
  it("completes a unique command, adding a space when it takes an argument", () => {
    expect(complete("op").value).toBe("open ");
    expect(complete("he").value).toBe("help");
  });
  it("lists the options when the prefix is ambiguous", () => {
    expect(complete("c")).toEqual({ value: "c", options: ["cat", "contact", "clear"] });
  });
  it("completes arguments", () => {
    expect(complete("open comp").value).toBe("open complaint-agent");
    expect(complete("sudo h").value).toBe("sudo hire abhimanyu");
  });
  it("shows every command at an empty prompt", () => {
    expect(complete("").options).toEqual(commandList().map((c) => c.name));
  });
  it("leaves an argument-less command alone", () => {
    expect(complete("email x")).toEqual({ value: "email x", options: [] });
  });
});

describe("createHistory", () => {
  it("is empty to start", () => {
    const h = createHistory();
    expect(h.prev()).toBe("");
    expect(h.next()).toBe("");
  });
  it("walks back and forward", () => {
    const h = createHistory();
    h.push("a");
    h.push("b");
    expect(h.prev()).toBe("b");
    expect(h.prev()).toBe("a");
    expect(h.prev()).toBe("a");
    expect(h.next()).toBe("b");
    expect(h.next()).toBe("");
  });
  it("skips blanks and repeats", () => {
    const h = createHistory();
    h.push("a");
    h.push("a");
    h.push("  ");
    expect(h.prev()).toBe("a");
    expect(h.prev()).toBe("a");
    expect(h.next()).toBe("");
  });
  it("forgets the oldest past its limit", () => {
    const h = createHistory(2);
    h.push("a");
    h.push("b");
    h.push("c");
    expect(h.prev()).toBe("c");
    expect(h.prev()).toBe("b");
    expect(h.prev()).toBe("b");
  });
});
