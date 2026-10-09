import { describe, expect, it } from "vitest";
import { tokenId, tokenizeName } from "./tokens";

describe("tokenizeName", () => {
  it("cuts a name into subword-looking pieces", () => {
    expect(tokenizeName("Abhimanyu Dasarwar")).toEqual(["Abh", "iman", "yu", "Das", "arwar"]);
  });
  it("loses no characters", () => {
    expect(tokenizeName("Ada Lovelace King").join("")).toBe("AdaLovelaceKing");
  });
  it("folds a one-letter tail into the piece before it", () => {
    expect(tokenizeName("Dasarwar").at(-1)).toBe("arwar");
  });
});

describe("tokenId", () => {
  it("is deterministic", () => {
    expect(tokenId("LangGraph")).toBe(tokenId("LangGraph"));
  });
  it("stays inside a GPT-2-sized vocabulary", () => {
    for (const word of ["a", "LangGraph", "Qdrant", "", "Abhimanyu Dasarwar"]) {
      const id = tokenId(word);
      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThanOrEqual(0);
      expect(id).toBeLessThan(50257);
    }
  });
  it("tells different words apart", () => {
    expect(tokenId("Abh")).not.toBe(tokenId("iman"));
  });
});
