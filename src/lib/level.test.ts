import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bubbleOffset, readLevel } from "./level.ts";

describe("camera level", () => {
  it("calls the phone straight only when it is nearly flat", () => {
    const flat = readLevel(0.8, -0.4);
    assert.equal(flat?.straight, true);
    assert.equal(flat?.tilt, 0.9);

    const tipped = readLevel(8, -2);
    assert.equal(tipped?.straight, false);
    assert.ok((tipped?.tilt ?? 0) > 8);
  });

  it("ignores a missing sensor", () => {
    assert.equal(readLevel(null, 0), null);
    assert.equal(readLevel(Number.NaN, 1), null);
  });

  it("keeps the bubble inside the dial", () => {
    const edge = bubbleOffset(40, -40);
    assert.ok(edge.x >= 14 && edge.x <= 86);
    assert.ok(edge.y >= 14 && edge.y <= 86);
    const center = bubbleOffset(0, 0);
    assert.equal(center.x, 50);
    assert.equal(center.y, 50);
  });
});
