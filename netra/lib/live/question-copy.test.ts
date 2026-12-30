import { describe, expect, it } from "vitest";
import { displayText, fieldCopy, noteInTooltip } from "./question-copy";
import { groupRupees, rupeesInWords } from "./rupees";

describe("the design's words for the site's questions", () => {
  it("fix case and spelling, whatever the quotes, spaces and closing mark", () => {
    expect(displayText("Company’s Annual Turnover")).toBe("Company's Annual Turnover");
    expect(displayText("Do you have an existing Fire policy in place?")).toBe("Do You Have an Existing Fire Policy?");
    expect(displayText("Buying poilicy for the first time? ")).toBe("Buying This Policy for the First Time?");
    expect(displayText("Total Plant & Machinary Value")).toBe("Total Plant & Machinery Value");
    expect(displayText("Your risk exposure is")).toBe("Your Risk Exposure");
  });

  it("drop the notes the design has in the field's tooltip, and no others", () => {
    expect(noteInTooltip("<p>Gross profit can be calculated by the following Methods</p>1. Addition Basis")).toBe(true);
    expect(noteInTooltip("<b>GROSS PROFIT CAN BE ARRIVED BY FOLLOWING TWO METHODS.</b>")).toBe(true);
    expect(noteInTooltip("The indemnity period is the maximum period required to put the business back")).toBe(true);
    expect(noteInTooltip("<p>Attach the invoice</p>")).toBe(false);
  });

  it("leave a label they don't know as the site writes it", () => {
    expect(displayText(" Description ")).toBe("Description");
    expect(displayText("5 Cr and Above")).toBe("5 Cr and Above");
  });

  it("give the long lists their search and empty lines, by the label as shown", () => {
    expect(fieldCopy("Type of Business").empty).toBe("No Matching Type of Business");
    expect(fieldCopy("Type of Property").empty).toBe("No Matching Type of Property");
    expect(fieldCopy("Choose Your Building's District").empty).toBe("No Matching District");
    expect(fieldCopy("Building Type").empty).toBe("No Matching Building Type");
    expect(fieldCopy(displayText("What is the Indemnity period you would like to opt for?")).placeholder).toBe("Select the Period");
    expect(fieldCopy("Something Else")).toEqual({});
    expect(fieldCopy(undefined)).toEqual({});
  });
});

describe("rupee amounts", () => {
  it("read with Indian commas", () => {
    expect(["", "500", "5000", "150000", "5000000", "80000000000", "0500"].map(groupRupees)).toEqual(["", "500", "5,000", "1,50,000", "50,00,000", "80,00,00,00,000", "500"]);
  });

  it("read out in thousand, lakh and crore", () => {
    expect(["", "0", "500", "15000", "450000", "5000000", "12345678"].map(rupeesInWords)).toEqual([
      "",
      "",
      "Rupees 500",
      "Rupees 15 Thousand",
      "Rupees 4.5 Lakh",
      "Rupees 50 Lakh",
      "Rupees 1.23 Crore",
    ]);
  });
});
