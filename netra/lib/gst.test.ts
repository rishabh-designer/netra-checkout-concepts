import { describe, expect, it } from "vitest";
import { amountOf, amountsFrom } from "./gst";

describe("amountsFrom", () => {
  it("keeps the API's premium and GST, including a GST of 0", () => {
    expect(amountsFrom({ premium: 10000, gst: 0, total: 10000 })).toEqual({ premium: 10000, gst: 0, total: 10000 });
    expect(amountsFrom({ premium: "10000", gst: "1800" })).toEqual({ premium: 10000, gst: 1800, total: 11800 });
  });

  it("works out the missing part at 18%", () => {
    expect(amountsFrom({ premium: 10000 })).toEqual({ premium: 10000, gst: 1800, total: 11800 });
    expect(amountsFrom({ total: 11800 })).toEqual({ premium: 10000, gst: 1800, total: 11800 });
    expect(amountsFrom({ premium: 10000, total: 11800, gst: "" })).toEqual({ premium: 10000, gst: 1800, total: 11800 });
  });

  it("keeps stamp duty as its own part of the total", () => {
    expect(amountsFrom({ premium: 10000, gst: 1800, stampDuty: "1", total: 11801 })).toEqual({ premium: 10000, gst: 1800, stampDuty: 1, total: 11801 });
    expect(amountsFrom({ premium: 10000, gst: 1800, stampDuty: 1 })).toEqual({ premium: 10000, gst: 1800, stampDuty: 1, total: 11801 });
    expect(amountsFrom({ total: 11801, stampDuty: 1 })).toEqual({ premium: 10000, gst: 1800, stampDuty: 1, total: 11801 });
    expect(amountsFrom({ premium: 10000, gst: 1800, stampDuty: 0, total: 11800 })).toEqual({ premium: 10000, gst: 1800, total: 11800 });
  });

  it("returns null with no amount", () => {
    expect(amountsFrom({ premium: "", gst: null })).toBeNull();
  });
});

describe("amountOf", () => {
  it("treats empty and junk as missing, and 0 as an amount", () => {
    expect(amountOf("")).toBeUndefined();
    expect(amountOf("abc")).toBeUndefined();
    expect(amountOf(0)).toBe(0);
  });
});
