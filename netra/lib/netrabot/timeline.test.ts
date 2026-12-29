import { describe, expect, it } from "vitest";
import type { NetraAnimation } from "@netra/types/netrabot";
import { buildSequence, layoutTimeline, locate } from "./timeline";
import { ease, lerpColor } from "./interpolate";
import { createRandom } from "./random";

// Only the timing fields matter here.
const anim = (mode: string, steps: [number, number][]) =>
  ({ playbackMode: mode, steps: steps.map(([transitionMs, holdMs]) => ({ transitionMs, holdMs })) }) as unknown as NetraAnimation;

describe("timeline", () => {
  it("walks ping-pong back without repeating the ends", () => {
    expect(buildSequence(anim("pingPong", [[0, 1], [0, 1], [0, 1], [0, 1]]))).toEqual([0, 1, 2, 3, 2, 1]);
    expect(buildSequence(anim("loop", [[0, 1], [0, 1], [0, 1]]))).toEqual([0, 1, 2]);
  });

  it("lays steps end to end and splits travel from hold", () => {
    const { segments, total } = layoutTimeline(anim("loop", [[100, 200], [50, 0]]));
    expect(total).toBe(350);
    expect(segments[1]).toMatchObject({ start: 300, travel: 50, hold: 0, end: 350 });
  });

  it("wraps a loop and stops a one-shot at its end", () => {
    const loop = anim("loop", [[100, 0], [100, 0]]);
    expect(locate(loop, 250)).toMatchObject({ lap: 1, position: 0, positionStart: 200, finished: false });
    expect(locate(anim("once", [[100, 0], [100, 0]]), 999)).toMatchObject({ position: 1, finished: true });
  });
});

describe("ease and colour", () => {
  it("starts at 0 and lands on 1 for every curve", () => {
    for (const kind of ["linear", "accelerate", "decelerate", "smooth", "snappy", "anticipate", "spring"] as const) {
      expect(ease(kind, 0, 0.3)).toBeCloseTo(0);
      expect(ease(kind, 1, 0.3)).toBe(1);
    }
  });

  it("mixes hex colours and falls back to the nearer one otherwise", () => {
    expect(lerpColor("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(lerpColor("red", "#ffffff", 0.2)).toBe("red");
  });
});

describe("createRandom", () => {
  it("replays the same numbers from the same seed", () => {
    const a = createRandom(42);
    const b = createRandom(42);
    const run = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(run);
    expect(run.every((n) => n >= 0 && n < 1)).toBe(true);
  });
});
