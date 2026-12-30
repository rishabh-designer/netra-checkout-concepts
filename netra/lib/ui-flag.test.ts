import { afterEach, describe, expect, it, vi } from "vitest";
import { NETRA_UI_PREFIX, isNetraProduct, isNetraUiOn, netraUiMode, netraUiTarget } from "./ui-flag";

afterEach(() => vi.unstubAllEnvs());

describe("netraUiMode / isNetraUiOn", () => {
  it("is off in a production build without the flag", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI", "");
    expect(netraUiMode()).toBe("off");
    expect(isNetraUiOn("1")).toBe(false);
  });

  it("preview: only browsers that opted in", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI", "preview");
    expect(isNetraUiOn(undefined)).toBe(false);
    expect(isNetraUiOn("1")).toBe(true);
  });

  it("on: everyone but browsers that opted out", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_UI", "on");
    expect(isNetraUiOn(undefined)).toBe(true);
    expect(isNetraUiOn("0")).toBe(false);
  });
});

describe("netraUiTarget", () => {
  it("swaps the flow pages and live products only", () => {
    expect(netraUiTarget("/quotes/")).toBe(`${NETRA_UI_PREFIX}/quotes/`);
    expect(netraUiTarget("/quotes/purchase-flow")).toBe(`${NETRA_UI_PREFIX}/checkout/`);
    expect(netraUiTarget("/quotes/risk-report/")).toBe(`${NETRA_UI_PREFIX}/risk-report/`);
    expect(netraUiTarget("/directors-and-officers-insurance/")).toBe(`${NETRA_UI_PREFIX}/product/directors-and-officers-insurance/`);
    // Every product page has the new form UI; the journey after it stays classic unless live.
    expect(netraUiTarget("/cyber-insurance/")).toBe(`${NETRA_UI_PREFIX}/product/cyber-insurance/`);
    expect(netraUiTarget("/about-us/")).toBeNull();
  });

  it("knows a live product by its short name", () => {
    expect(isNetraProduct({ shortName: "D&O" })).toBe(true);
    for (const shortName of ["PII", "CGL", "Cyber"]) expect(isNetraProduct({ shortName })).toBe(true);
    expect(isNetraProduct({ shortName: "GHI" })).toBe(false);
    expect(isNetraProduct(null)).toBe(false);
  });
});
