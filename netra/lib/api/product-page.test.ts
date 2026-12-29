import { describe, expect, it } from "vitest";
import { coverPoints } from "./product-page";

const seo = [
  { title: "What Is Workmen Compensation Insurance?", answerBlocks: [{ type: "paragraph", content: "…" }] },
  {
    title: "What Does Workmen Compensation Policy Cover?",
    answerBlocks: [{ type: "list", content: [{ icon: "ok", title: "Compensation for Injuries " }, { icon: "ok", title: "Legal Expenses" }, { icon: "ok" }] }],
  },
  { title: "Workmen Compensation Policy: Exclusions", answerBlocks: [{ type: "list", content: [{ title: "War" }] }] },
];

describe("coverPoints", () => {
  it("takes the item titles of the page's cover section", () => {
    expect(coverPoints(seo)).toEqual(["Compensation for Injuries", "Legal Expenses"]);
  });

  it("reads the other names the pages give that section, never its exclusions", () => {
    const list = (titles: string[]) => [{ type: "list", content: titles.map((title) => ({ title })) }];
    const page = (excluded: string, title: string) => [
      { title: excluded, answerBlocks: list(["Wear and Tear"]) },
      { title, answerBlocks: list(["Fire", "Lightning"]) },
    ];
    expect(coverPoints(page("What Is Not Covered Under CPM Insurance?", "What Is Covered Under CPM Insurance?"))).toEqual(["Fire", "Lightning"]);
    expect(coverPoints(page("What Is Not Covered in Marine Insurance Policy?", "What Is Covered in Marine Insurance Policy?"))).toEqual(["Fire", "Lightning"]);
    expect(coverPoints(page("Exclusions Under Fire Insurance", "Inclusions Under Fire Insurance in India"))).toEqual(["Fire", "Lightning"]);
  });

  it("has none without a cover section or content", () => {
    expect(coverPoints([seo[0], seo[2]])).toEqual([]);
    expect(coverPoints(undefined)).toEqual([]);
  });
});
