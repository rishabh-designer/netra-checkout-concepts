import { describe, expect, it } from "vitest";
import { mockQuotesPageContent } from "@netra/mocks/quotesPage";
import { coverTabs, liveCompareView } from "./insurer-covers";

const group = (id: number, text: string) => ({ id, text, sequence: id, insurerCoverItems: [{ id, text: `${text} item`, insurerCovers: [{ text: "Yes", insurer: { id: 9 } }] }] });

describe("coverTabs", () => {
  it("shows the design's order, whatever the API's", () => {
    const { tabs } = coverTabs([group(1, "Exclusions"), group(2, "Extensions"), group(3, "Deductibles"), group(4, "Coverages"), group(5, "Overview")], [9]);
    expect(tabs.map((t) => t.label)).toEqual(["Overview", "Coverages", "Exclusions", "Deductibles", "Extensions"]);
  });
});

describe("liveCompareView", () => {
  const rows = (label?: string) => liveCompareView(mockQuotesPageContent.feed.compareView, [], label).sections[0].rows;

  it("keeps only the facts the quotes have", () => {
    expect(rows().map((r) => r.source)).toEqual(["premium", "sumInsured", "top", "purchase"]);
  });

  it("names the Sum Insured row as the quotes do", () => {
    expect(rows("Policy Period")[1]).toMatchObject({ title: "Policy Period", body: "How long the policy runs from its start date." });
    expect(rows()[1].title).toBe("Sum Insured");
  });
});
