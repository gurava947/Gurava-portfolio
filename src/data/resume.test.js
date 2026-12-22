import { describe, expect, it } from "vitest";
import { RESUME_CONTENT } from "./resume";

describe("resume skill groups", () => {
  it("lists every resume skill exactly once", () => {
    const grouped = RESUME_CONTENT.skillGroups.flatMap((group) => group.skills);
    expect([...grouped].sort()).toEqual([...RESUME_CONTENT.skills].sort());
  });
});
