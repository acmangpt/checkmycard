import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clampGuide, DEFAULT_INNER, DEFAULT_OUTER, linesLookWrong } from "./centering.ts";

describe("guide safety", () => {
  it("accepts the default borders", () => {
    assert.equal(linesLookWrong(DEFAULT_OUTER, DEFAULT_INNER), false);
  });

  it("lets an inner line pass the outer line, then clear when it moves back", () => {
    const crossed = clampGuide("inner", "left", 1, DEFAULT_OUTER, DEFAULT_INNER);
    assert.equal(crossed, 1);
    assert.equal(linesLookWrong(DEFAULT_OUTER, { ...DEFAULT_INNER, left: crossed }), true);
    const restored = clampGuide("inner", "left", 8, DEFAULT_OUTER, { ...DEFAULT_INNER, left: crossed });
    assert.equal(restored, 8);
    assert.equal(linesLookWrong(DEFAULT_OUTER, { ...DEFAULT_INNER, left: restored }), false);
  });

  it("rejects crossed lines, a zero border, and a guide outside 0-100", () => {
    assert.equal(linesLookWrong({ ...DEFAULT_OUTER, left: 20 }, { ...DEFAULT_INNER, left: 10 }), true);
    assert.equal(linesLookWrong(DEFAULT_OUTER, { ...DEFAULT_INNER, left: DEFAULT_OUTER.left }), true);
    assert.equal(linesLookWrong({ ...DEFAULT_OUTER, right: 12 }, DEFAULT_INNER), true);
    assert.equal(linesLookWrong({ ...DEFAULT_OUTER, left: -1 }, DEFAULT_INNER), true);
  });
});
