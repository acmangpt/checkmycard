import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { analyzeRgba, scanNote, scoresFromMarks } from "./scan-condition.ts";

const outer = { left: 8, right: 92, top: 8, bottom: 92 };
const inner = { left: 18, right: 82, top: 16, bottom: 84 };

function paint(width: number, height: number, draw: (set: (x: number, y: number, rgb: number[]) => void) => void) {
  const data = new Uint8ClampedArray(width * height * 4);
  const set = (x: number, y: number, rgb: number[]) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    data[i] = rgb[0];
    data[i + 1] = rgb[1];
    data[i + 2] = rgb[2];
    data[i + 3] = 255;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) set(x, y, [120, 120, 120]);
  }
  const L = Math.round((outer.left / 100) * width);
  const R = Math.round((outer.right / 100) * width);
  const T = Math.round((outer.top / 100) * height);
  const B = Math.round((outer.bottom / 100) * height);
  const iL = Math.round((inner.left / 100) * width);
  const iR = Math.round((inner.right / 100) * width);
  const iT = Math.round((inner.top / 100) * height);
  const iB = Math.round((inner.bottom / 100) * height);
  for (let y = T; y < B; y += 1) {
    for (let x = L; x < R; x += 1) {
      const inside = x >= iL && x < iR && y >= iT && y < iB;
      set(x, y, inside ? [70, 110, 90] : [18, 48, 140]);
    }
  }
  draw(set);
  return data;
}

describe("photo condition scan", () => {
  it("leaves a clean card at 10 with no marks", () => {
    const scan = analyzeRgba(paint(160, 224, () => {}), 160, 224, outer, inner);
    assert.equal(scan.corners, 10);
    assert.equal(scan.edges, 10);
    assert.equal(scan.flaws, 10);
    assert.equal(scan.marks.length, 0);
    assert.match(scanNote(scan.marks)[1], /dust/);
  });

  it("drops the corner score and highlights a white corner", () => {
    const data = paint(160, 224, (set) => {
      for (let y = 20; y < 30; y += 1) {
        for (let x = 14; x < 24; x += 1) set(x, y, [245, 245, 245]);
      }
    });
    const scan = analyzeRgba(data, 160, 224, outer, inner);
    assert.ok(scan.corners <= 8);
    assert.equal(scan.edges, 10);
    assert.equal(scan.marks.some((mark) => mark.label === "Top-left corner"), true);
  });

  it("ignores a dust speck but flags a crease", () => {
    const dust = paint(160, 224, (set) => set(80, 110, [250, 250, 250]));
    assert.equal(analyzeRgba(dust, 160, 224, outer, inner).flaws, 10);

    const crease = paint(160, 224, (set) => {
      for (let x = 40; x < 120; x += 1) {
        set(x, 112, [250, 250, 250]);
        set(x, 113, [250, 250, 250]);
      }
    });
    const scan = analyzeRgba(crease, 160, 224, outer, inner);
    assert.equal(scan.flaws, 5);
    assert.equal(scan.marks.some((mark) => mark.kind === "flaw"), true);
  });

  it("does not call holofoil texture a crease", () => {
    let n = 0;
    const rand = () => {
      n = (n * 1664525 + 1013904223) % 4294967296;
      return (n >>> 0) / 4294967296;
    };
    const noisy = paint(120, 168, (set) => {
      const iL = Math.round(0.18 * 120);
      const iR = Math.round(0.82 * 120);
      const iT = Math.round(0.16 * 168);
      const iB = Math.round(0.84 * 168);
      for (let y = iT; y < iB; y += 1) {
        for (let x = iL; x < iR; x += 1) {
          const v = 70 + Math.floor(rand() * 90);
          set(x, y, [v, 40 + Math.floor(rand() * 80), 80 + Math.floor(rand() * 70)]);
        }
      }
    });
    const scan = analyzeRgba(noisy, 120, 168, outer, inner);
    assert.equal(scan.flaws, 10);
    assert.equal(scan.marks.some((mark) => mark.kind === "flaw"), false);
  });

  it("drops a dismissed flaw and keeps the worst mark that is left", () => {
    assert.deepEqual(scoresFromMarks([]), { corners: 10, edges: 10, flaws: 10 });
    assert.equal(scoresFromMarks([{ kind: "corner", grade: 8 }, { kind: "corner", grade: 9.5 }, { kind: "flaw", grade: 5 }]).corners, 8);
    const kept = scoresFromMarks([{ kind: "corner", grade: 9.5 }]);
    assert.equal(kept.corners, 9.5);
    assert.equal(kept.flaws, 10);
    assert.equal(kept.edges, 10);
  });
});
