import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { boxAt, clampBox, flawsFromImpacts } from "./defects.ts";

describe("defect score", () => {
  it("starts at 10 and subtracts each impact, stopping at 1", () => {
    assert.equal(flawsFromImpacts([]), 10);
    assert.equal(flawsFromImpacts([0.5]), 9.5);
    assert.equal(flawsFromImpacts([0.5, 1, 2]), 6.5);
    assert.equal(flawsFromImpacts([3, 3, 3, 3]), 1);
  });

  it("keeps a new box on the card", () => {
    assert.deepEqual(boxAt(2, 2), { x: 0, y: 0, w: 16, h: 12 });
    assert.deepEqual(clampBox(90, 90, 20, 20), { x: 80, y: 80, w: 20, h: 20 });
  });
});
