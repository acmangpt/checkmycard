import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyH, homographyToSource, isConvexQuad, outputSize } from "./perspective.ts";

describe("perspective", () => {
  it("maps a rectangle back onto itself", () => {
    const src = [
      { x: 0, y: 0 },
      { x: 120, y: 0 },
      { x: 120, y: 80 },
      { x: 0, y: 80 },
    ];
    const h = homographyToSource(src, 120, 80);
    const mid = applyH(h, 60, 40);
    assert.ok(Math.abs(mid.x - 60) < 1e-4);
    assert.ok(Math.abs(mid.y - 40) < 1e-4);
    const corner = applyH(h, 120, 80);
    assert.ok(Math.abs(corner.x - 120) < 1e-3);
    assert.ok(Math.abs(corner.y - 80) < 1e-3);
  });

  it("sends each output corner to the skewed source corner", () => {
    const src = [
      { x: 20, y: 10 },
      { x: 180, y: 16 },
      { x: 190, y: 240 },
      { x: 16, y: 230 },
    ];
    const size = outputSize(src);
    const h = homographyToSource(src, size.width, size.height);
    const expected = [
      [0, 0, src[0]],
      [size.width, 0, src[1]],
      [size.width, size.height, src[2]],
      [0, size.height, src[3]],
    ] as const;
    for (const [x, y, point] of expected) {
      const got = applyH(h, x, y);
      assert.ok(Math.abs(got.x - point.x) < 0.05, `${got.x} ~= ${point.x}`);
      assert.ok(Math.abs(got.y - point.y) < 0.05, `${got.y} ~= ${point.y}`);
    }
    assert.equal(isConvexQuad(src), true);
    assert.equal(isConvexQuad([src[0], src[2], src[1], src[3]]), false);
  });
});
