import { afterEach, describe, expect, it, vi } from "vitest";
import { lockScroll, unlockScroll } from "./dialog";

function stubPage(scrollbar: number) {
  const style = { overflow: "auto", paddingRight: "2px" };
  vi.stubGlobal("document", { documentElement: { style, clientWidth: 1000 - scrollbar } });
  vi.stubGlobal("window", { innerWidth: 1000 });
  return style;
}

afterEach(() => vi.unstubAllGlobals());

describe("page scroll lock", () => {
  it("locks once for stacked dialogs and restores only after the last closes", () => {
    const style = stubPage(15);
    lockScroll();
    lockScroll();
    expect(style).toEqual({ overflow: "hidden", paddingRight: "15px" });
    unlockScroll();
    expect(style.overflow).toBe("hidden");
    unlockScroll();
    expect(style).toEqual({ overflow: "auto", paddingRight: "2px" });
  });

  it("leaves the padding alone when there is no scrollbar", () => {
    const style = stubPage(0);
    lockScroll();
    expect(style).toEqual({ overflow: "hidden", paddingRight: "2px" });
    unlockScroll();
  });
});
