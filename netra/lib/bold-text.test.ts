import { describe, expect, it } from "vitest";
import { boldParts } from "./bold-text";

describe("boldParts", () => {
  it("plain text stays one part", () => {
    expect(boldParts("No quotes yet.")).toEqual([{ text: "No quotes yet.", bold: false }]);
  });

  it("marks the text between double asterisks as bold", () => {
    expect(boldParts("- **HDFC ERGO:** Side A: Nil")).toEqual([
      { text: "- ", bold: false },
      { text: "HDFC ERGO:", bold: true },
      { text: " Side A: Nil", bold: false },
    ]);
  });

  it("keeps an unpaired marker as text", () => {
    expect(boldParts("5 ** 2")).toEqual([{ text: "5 ** 2", bold: false }]);
  });
});
