import { describe, expect, it } from "vitest";
import { config } from "../../middleware";
import { NETRA_FORM_ROUTES, NETRA_LIVE_ROUTES } from "./ui-flag";

// A live product missing from the matcher never runs the middleware, so it silently stays classic.
describe("middleware matcher", () => {
  it("lists every product route with the new form UI", () => {
    for (const route of NETRA_FORM_ROUTES) expect(config.matcher).toContain(`/${route}`);
  });

  it("only gives the whole new journey to products whose page is on the new UI", () => {
    for (const route of NETRA_LIVE_ROUTES) expect(NETRA_FORM_ROUTES).toContain(route);
  });
});
