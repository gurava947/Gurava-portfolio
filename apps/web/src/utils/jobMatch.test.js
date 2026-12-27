import { describe, expect, it } from "vitest";
import { matchJob, termsIn } from "./jobMatch";

describe("termsIn", () => {
  it("finds a skill under any of its usual names", () => {
    expect(termsIn("ReactJS, Node, Postgres and TS")).toEqual(["React", "TypeScript", "Node.js", "PostgreSQL"]);
  });

  it("does not take a part of a word, or an everyday word, for a skill", () => {
    expect(termsIn("JavaScript developers express interest. The rest is a javascripting reactive nest, go ahead.")).toEqual(["JavaScript"]);
    expect(termsIn("C++, C# and .NET")).toEqual(["C#", "C++", ".NET"]);
  });
});

describe("matchJob", () => {
  it("splits what a job asks for into what the resume has, what is being learned and what is missing", () => {
    const result = matchJob("We need React, Node.js, PostgreSQL, MongoDB and Angular. React is a must.");
    expect(result.have).toEqual(["React", "Node.js", "PostgreSQL"]);
    expect(result.learning).toEqual(["MongoDB"]);
    expect(result.missing).toEqual(["Angular"]);
    expect(result.asked).toBe(5);
  });

  it("says when a text names no skill", () => {
    expect(matchJob("A friendly office near the station.").asked).toBe(0);
  });
});
