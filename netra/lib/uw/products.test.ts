import { afterEach, describe, expect, it, vi } from "vitest";
import { UW_PRODUCTS, enabledUwProducts, uwFor } from "./products";

afterEach(() => vi.unstubAllEnvs());

describe("UW_PRODUCTS", () => {
  it("gives every product its engine key", () => {
    for (const c of Object.values(UW_PRODUCTS)) expect(c.product).toMatch(/^[a-z0-9-]{1,16}$/);
    expect(UW_PRODUCTS["directors-and-officers-insurance"].product).toBe("dno");
  });
});

describe("enabledUwProducts", () => {
  it("is D&O when NEXT_PUBLIC_NETRA_PRODUCTS is not set", () => {
    expect([...enabledUwProducts(undefined)]).toEqual(["dno"]);
  });

  it("reads the comma-separated keys, ignoring case, spaces and unknown keys", () => {
    expect([...enabledUwProducts(" DNO , fire")]).toEqual(["dno"]);
    expect([...enabledUwProducts("")]).toEqual([]);
  });

  it("reads NEXT_PUBLIC_NETRA_PRODUCTS by default", () => {
    vi.stubEnv("NEXT_PUBLIC_NETRA_PRODUCTS", "");
    expect(enabledUwProducts().size).toBe(0);
    vi.stubEnv("NEXT_PUBLIC_NETRA_PRODUCTS", "dno");
    expect([...enabledUwProducts()]).toEqual(["dno"]);
  });
});

describe("uwFor", () => {
  it("D&O by default, with or without slashes", () => {
    expect(uwFor("directors-and-officers-insurance")).toMatchObject({ product: "dno", prefill: true, report: true, quotes: true });
    expect(uwFor("/directors-and-officers-insurance/")?.product).toBe("dno");
  });

  it("null for a product the engine does not cover", () => {
    expect(uwFor("cyber-insurance")).toBeNull();
  });

  it("null when the product is turned off in this build", () => {
    expect(uwFor("directors-and-officers-insurance", new Set())).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_NETRA_PRODUCTS", "");
    expect(uwFor("directors-and-officers-insurance")).toBeNull();
  });
});
