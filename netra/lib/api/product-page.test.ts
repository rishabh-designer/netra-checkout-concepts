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

  it("reads Cyber's name for the section, and lists a repeated point once", () => {
    const page = [{ title: "Risks Covered Under Cyber Insurance", answerBlocks: [{ type: "list", content: [{ title: "Client Data Leak" }, { title: "Loss of Reputation" }, { title: "Client Data Leak" }] }] }];
    expect(coverPoints(page)).toEqual(["Client Data Leak", "Loss of Reputation"]);
  });

  it("uses the list inside a policy section, not the section's heading", () => {
    const page = [
      {
        title: "What Is Covered Under Contractors All Risk Insurance?",
        answerBlocks: [
          {
            type: "list",
            content: [
              { title: "Section I – Material Damage", unorderList: ["Fire", "Theft and burglary"] },
              { title: "Personal or Advertising Injury", unorderList: ["Defamation or slander"] },
            ],
          },
        ],
      },
    ];
    expect(coverPoints(page)).toEqual(["Fire", "Theft and burglary", "Personal or Advertising Injury"]);
  });

  it("shortens a point too long for a chip without changing the cover it names, and leaves out sentences", () => {
    const chips = (...titles: string[]) => coverPoints([{ title: "Inclusions Under X", answerBlocks: [{ type: "list", content: titles.map((title) => ({ title })) }] }]);
    expect(chips("Breach of Confidentiality – Third-Party Information")).toEqual(["Breach of Confidentiality"]);
    expect(chips("Claims of Damaging Reputation Orally/Verbally (Libel & Slander)")).toEqual(["Claims of Damaging Reputation Orally/Verbally"]);
    expect(chips("Compensation for Third-Party Bodily Injury, Illness, or Death")).toEqual(["Third-Party Bodily Injury, Illness, or Death"]);
    // What tells these apart stays.
    expect(chips("Institute Cargo Clause (A) in Marine Insurance", "Institute Cargo Clause (B) in Marine Insurance")).toHaveLength(2);
    expect(chips("Covers machines whether running, idle, dismantled, or being shifted")).toEqual([]);
  });

  it("has none without a cover section or content", () => {
    expect(coverPoints([seo[0], seo[2]])).toEqual([]);
    expect(coverPoints(undefined)).toEqual([]);
  });
});
