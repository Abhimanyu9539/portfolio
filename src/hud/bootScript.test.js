import { describe, expect, it } from "vitest";
import { BOOT_KEY, bootScript, script, shouldBoot } from "./bootScript";
import { experience, projects, skills } from "../content";
import { passages } from "../retrieval/corpus";

const fakeWindow = ({ reduced = false, seen = false, throws = false } = {}) => ({
  matchMedia: () => ({ matches: reduced }),
  sessionStorage: {
    getItem: (key) => {
      if (throws) throw new Error("SecurityError");
      return seen && key === BOOT_KEY ? "1" : null;
    },
  },
});

describe("script", () => {
  it("loads counts taken from the content, not written by hand", () => {
    expect(script.load).toBe(
      `loading ${projects.length} systems · ${experience.length} roles · ${skills.length} skill clusters · ${passages.length} passages indexed`,
    );
  });
  it("initialises the model by first name", () => {
    expect(script.init).toBe("init abhimanyu.model");
  });
  it("tokenizes the name without losing a character", () => {
    expect(script.tokens.map((t) => t.text).join("")).toBe("AbhimanyuDasarwar");
    for (const t of script.tokens) expect(Number.isInteger(t.id)).toBe(true);
  });
  it("works for any content", () => {
    const s = bootScript({ projects: [], experience: [], skills: [], passages: [], name: "Ada Lovelace" });
    expect(s.init).toBe("init ada.model");
    expect(s.load).toBe("loading 0 systems · 0 roles · 0 skill clusters · 0 passages indexed");
  });
});

describe("shouldBoot", () => {
  it("boots a fresh visit", () => expect(shouldBoot(fakeWindow())).toBe(true));
  it("boots once per session", () => expect(shouldBoot(fakeWindow({ seen: true }))).toBe(false));
  it("never boots under reduced motion", () => expect(shouldBoot(fakeWindow({ reduced: true }))).toBe(false));
  it("does not boot when storage throws", () => expect(shouldBoot(fakeWindow({ throws: true }))).toBe(false));
  it("does not boot without a window", () => expect(shouldBoot(undefined)).toBe(false));
});
