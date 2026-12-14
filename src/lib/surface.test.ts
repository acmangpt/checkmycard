import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reliefValue } from "./surface.ts";

describe("surface relief", () => {
  it("lifts a bright speck above the gray field and keeps a flat area near mid-gray", () => {
    const speck = reliefValue(210, 140, 0.8);
    const flat = reliefValue(140, 140, 0.8);
    assert.ok(speck > flat);
    assert.ok(flat > 110 && flat < 160);
  });

  it("stays mid-gray on a flat area so overlay blend does not recolor the photo", () => {
    assert.equal(reliefValue(140, 140, 1), 128);
  });
});
