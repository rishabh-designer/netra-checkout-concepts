import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onFrame } from "./frame-loop";

let queued: FrameRequestCallback[] = [];
let requests = 0;

beforeEach(() => {
  queued = [];
  requests = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    requests++;
    queued.push(cb);
    return queued.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    queued = [];
  });
});
afterEach(() => vi.unstubAllGlobals());

const flush = (now: number) => {
  const due = queued;
  queued = [];
  for (const cb of due) cb(now);
};

describe("onFrame", () => {
  it("runs every subscriber on one shared frame request", () => {
    const a = vi.fn();
    const b = vi.fn();
    const stopA = onFrame(a);
    const stopB = onFrame(b);
    expect(requests).toBe(1);
    flush(16);
    expect(a).toHaveBeenCalledWith(16);
    expect(b).toHaveBeenCalledWith(16);
    expect(requests).toBe(2);
    stopA();
    stopB();
  });

  it("stops asking for frames when the last subscriber leaves, and restarts", () => {
    const a = vi.fn();
    const stop = onFrame(a);
    stop();
    expect(queued).toHaveLength(0);
    flush(16);
    expect(a).not.toHaveBeenCalled();
    const again = onFrame(a);
    flush(32);
    expect(a).toHaveBeenCalledWith(32);
    again();
  });

  it("lets a subscriber leave from inside its own frame", () => {
    const calls: number[] = [];
    const stop = onFrame((now) => {
      calls.push(now);
      stop();
    });
    flush(16);
    flush(32);
    expect(calls).toEqual([16]);
  });
});
