import { describe, expect, it } from "vitest";
import { cn, formatPhone, splitName } from "./utils";

describe("cn", () => {
  it("joins strings, maps and nested lists, skipping falsy values", () => {
    expect(cn("a", false, null, undefined, "", { b: true, c: false }, ["d", ["e", 0]])).toBe("a b d e");
  });
});

describe("formatPhone", () => {
  it("groups ten digits as 4-3-3", () => {
    expect(formatPhone("8050768882")).toBe("8050 768 882");
  });

  it("drops a +91 or 0 prefix and anything past ten digits", () => {
    expect(formatPhone("+91 80507 68882")).toBe("8050 768 882");
    expect(formatPhone("08050768882")).toBe("8050 768 882");
    expect(formatPhone("805076888299")).toBe("8050 768 882");
  });

  it("formats a partial number as it is typed", () => {
    expect(formatPhone("80507")).toBe("8050 7");
  });
});

describe("splitName", () => {
  it("splits at the most balanced word boundary", () => {
    expect(splitName("Royal Sundaram General Insurance")).toEqual(["Royal Sundaram", "General Insurance"]);
  });

  it("keeps a single word on the first line", () => {
    expect(splitName("Acko")).toEqual(["Acko", ""]);
  });
});
