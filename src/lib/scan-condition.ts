import type { Guides } from "./centering.ts";

export type MarkKind = "corner" | "edge" | "flaw";

export type Mark = {
  kind: MarkKind;
  label: string;
  reason: string;
  grade: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type SideScan = {
  corners: number;
  edges: number;
  flaws: 10 | 8 | 5;
  marks: Mark[];
};

const DISCLAIMER =
  "Reflections, dust, and holofoil can look like damage. Change a score if the mark isn't real.";

export function scanNote(marks: { label: string; reason: string }[]) {
  if (marks.length === 0) {
    return ["Nothing obvious on the photo. Fine scratches still won't show.", DISCLAIMER];
  }
  return [...marks.map((mark) => `${mark.label}: ${mark.reason}`), DISCLAIMER];
}

/** Drop a mark the user says is fine, then rescore from whatever is left. */
export function scoresFromMarks(marks: { kind: MarkKind; grade: number }[]) {
  const worst = (kind: MarkKind) => {
    const grades = marks.filter((mark) => mark.kind === kind).map((mark) => mark.grade);
    return grades.length > 0 ? Math.min(...grades) : 10;
  };
  const flaw = worst("flaw");
  const flaws: 10 | 8 | 5 = flaw <= 5 ? 5 : flaw <= 8 ? 8 : 10;
  return { corners: worst("corner"), edges: worst("edge"), flaws };
}

export function analyzeRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  outer: Guides,
  inner: Guides,
): SideScan {
  const L = clampPx((outer.left / 100) * width, 0, width - 1);
  const R = clampPx((outer.right / 100) * width, L + 2, width);
  const T = clampPx((outer.top / 100) * height, 0, height - 1);
  const B = clampPx((outer.bottom / 100) * height, T + 2, height);
  const iL = clampPx((inner.left / 100) * width, L + 1, R - 1);
  const iR = clampPx((inner.right / 100) * width, iL + 1, R);
  const iT = clampPx((inner.top / 100) * height, T + 1, B - 1);
  const iB = clampPx((inner.bottom / 100) * height, iT + 1, B);
  const cardW = R - L;
  const cardH = B - T;
  const corner = Math.max(6, Math.round(Math.min(cardW, cardH) * 0.09));
  const median = medianOf(borderReference(data, width, L, R, T, B, iL, iR, iT, iB, corner));

  const corners = [
    inspectPatch(data, width, height, L, T, L + corner, T + corner, median, "Top-left corner", "corner"),
    inspectPatch(data, width, height, R - corner, T, R, T + corner, median, "Top-right corner", "corner"),
    inspectPatch(data, width, height, L, B - corner, L + corner, B, median, "Bottom-left corner", "corner"),
    inspectPatch(data, width, height, R - corner, B - corner, R, B, median, "Bottom-right corner", "corner"),
  ];
  const edges = [
    inspectPatch(data, width, height, L, T + corner, iL, B - corner, median, "Left edge", "edge"),
    inspectPatch(data, width, height, iR, T + corner, R, B - corner, median, "Right edge", "edge"),
    inspectPatch(data, width, height, L + corner, T, R - corner, iT, median, "Top edge", "edge"),
    inspectPatch(data, width, height, L + corner, iB, R - corner, B, median, "Bottom edge", "edge"),
  ];
  const flaw = inspectInterior(data, width, height, iL, iT, iR, iB, cardW);
  return {
    corners: Math.min(...corners.map((patch) => patch.grade)),
    edges: Math.min(...edges.map((patch) => patch.grade)),
    flaws: flaw.grade,
    marks: [...corners, ...edges, flaw].flatMap((patch) => (patch.mark ? [patch.mark] : [])),
  };
}

type Patch = { grade: number; mark: Mark | null };

function inspectPatch(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  median: number,
  label: string,
  kind: "corner" | "edge",
): Patch {
  let hits = 0;
  let total = 0;
  const xStart = Math.max(0, x0);
  const yStart = Math.max(0, y0);
  const xEnd = Math.min(width, x1);
  const yEnd = Math.min(height, y1);
  for (let y = yStart; y < yEnd; y += 1) {
    for (let x = xStart; x < xEnd; x += 1) {
      total += 1;
      if (isDamage(at(data, width, x, y), median)) hits += 1;
    }
  }
  const ratio = total > 0 && hits >= 6 ? hits / total : 0;
  const grade = gradeFromRatio(ratio);
  if (grade >= 10) return { grade, mark: null };
  return {
    grade,
    mark: {
      kind,
      label,
      grade,
      reason: grade <= 7 ? "looks chipped or soft" : "possible whitening or a soft spot",
      ...percentBox(xStart, yStart, xEnd, yEnd, width, height),
    },
  };
}

function inspectInterior(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cardW: number,
): { grade: 10 | 8 | 5; mark: Mark | null } {
  const left = x0 + Math.max(2, Math.round((x1 - x0) * 0.04));
  const top = y0 + Math.max(2, Math.round((y1 - y0) * 0.04));
  const right = x1 - Math.max(2, Math.round((x1 - x0) * 0.04));
  const bottom = y1 - Math.max(2, Math.round((y1 - y0) * 0.04));
  if (right - left < 8 || bottom - top < 8) return { grade: 10, mark: null };

  const mags: number[] = [];
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) mags.push(gradient(data, width, height, x, y));
  }
  const gate = Math.max(28, medianOf(mags) * 2.4);
  const strong: { x: number; y: number }[] = [];
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      if (gradient(data, width, height, x, y) >= gate) strong.push({ x, y });
    }
  }
  const interior = Math.max(1, (right - left) * (bottom - top));
  const textured = strong.length > interior * 0.08;
  const line = longestThinRun(strong);
  const tear = whiteBlob(data, width, left, top, right, bottom);

  if (tear && tear.area >= Math.max(40, interior * 0.012)) {
    return { grade: 5, mark: flawMark("Possible tear or paper showing", 5, tear, width, height) };
  }
  if (line && line.length >= cardW * 0.12 && (!textured || line.share >= 0.4)) {
    const major = line.length >= cardW * 0.32;
    return {
      grade: major ? 5 : 8,
      mark: flawMark(major ? "Possible crease or tear" : "Possible light crease", major ? 5 : 8, line, width, height),
    };
  }
  if (tear && tear.area >= Math.max(24, interior * 0.004)) {
    return { grade: 8, mark: flawMark("Possible mark or stain", 8, tear, width, height) };
  }
  return { grade: 10, mark: null };
}

function flawMark(
  reason: string,
  grade: number,
  box: { x0: number; y0: number; x1: number; y1: number },
  width: number,
  height: number,
): Mark {
  return { kind: "flaw", label: "Print area", reason, grade, ...percentBox(box.x0, box.y0, box.x1, box.y1, width, height) };
}

function longestThinRun(pixels: { x: number; y: number }[]) {
  if (pixels.length < 8) return null;
  const set = new Set(pixels.map((pixel) => `${pixel.x},${pixel.y}`));
  const seen = new Set<string>();
  let best: { length: number; share: number; x0: number; y0: number; x1: number; y1: number } | null = null;
  for (const pixel of pixels) {
    const start = `${pixel.x},${pixel.y}`;
    if (seen.has(start)) continue;
    const stack = [pixel];
    seen.add(start);
    let count = 0;
    let minX = pixel.x;
    let maxX = pixel.x;
    let minY = pixel.y;
    let maxY = pixel.y;
    while (stack.length > 0) {
      const current = stack.pop()!;
      count += 1;
      minX = Math.min(minX, current.x);
      maxX = Math.max(maxX, current.x);
      minY = Math.min(minY, current.y);
      maxY = Math.max(maxY, current.y);
      for (const next of neighbors(current.x, current.y)) {
        const id = `${next.x},${next.y}`;
        if (!set.has(id) || seen.has(id)) continue;
        seen.add(id);
        stack.push(next);
      }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const length = Math.max(bw, bh);
    if (Math.min(bw, bh) > 5 || length < 8) continue;
    if (!best || length > best.length) {
      best = { length, share: count / pixels.length, x0: minX, y0: minY, x1: maxX + 1, y1: maxY + 1 };
    }
  }
  return best;
}

function whiteBlob(data: Uint8ClampedArray, width: number, left: number, top: number, right: number, bottom: number) {
  const pixels: { x: number; y: number }[] = [];
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const [r, g, b] = at(data, width, x, y);
      if (luminance(r, g, b) > 225 && saturation(r, g, b) < 0.18) pixels.push({ x, y });
    }
  }
  if (pixels.length < 24) return null;
  const set = new Set(pixels.map((pixel) => `${pixel.x},${pixel.y}`));
  const seen = new Set<string>();
  let best: { area: number; x0: number; y0: number; x1: number; y1: number } | null = null;
  for (const pixel of pixels) {
    const start = `${pixel.x},${pixel.y}`;
    if (seen.has(start)) continue;
    const stack = [pixel];
    seen.add(start);
    let count = 0;
    let minX = pixel.x;
    let maxX = pixel.x;
    let minY = pixel.y;
    let maxY = pixel.y;
    while (stack.length > 0) {
      const current = stack.pop()!;
      count += 1;
      minX = Math.min(minX, current.x);
      maxX = Math.max(maxX, current.x);
      minY = Math.min(minY, current.y);
      maxY = Math.max(maxY, current.y);
      for (const next of neighbors(current.x, current.y)) {
        const id = `${next.x},${next.y}`;
        if (!set.has(id) || seen.has(id)) continue;
        seen.add(id);
        stack.push(next);
      }
    }
    if (!best || count > best.area) best = { area: count, x0: minX, y0: minY, x1: maxX + 1, y1: maxY + 1 };
  }
  return best;
}

function neighbors(x: number, y: number) {
  return [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 },
  ];
}

function borderReference(
  data: Uint8ClampedArray,
  width: number,
  L: number,
  R: number,
  T: number,
  B: number,
  iL: number,
  iR: number,
  iT: number,
  iB: number,
  corner: number,
) {
  const values: number[] = [];
  const push = (x: number, y: number) => values.push(luminance(...at(data, width, x, y)));
  for (let y = T + corner; y < B - corner; y += 2) {
    for (let x = L; x < iL; x += 1) push(x, y);
    for (let x = iR; x < R; x += 1) push(x, y);
  }
  for (let x = L + corner; x < R - corner; x += 2) {
    for (let y = T; y < iT; y += 1) push(x, y);
    for (let y = iB; y < B; y += 1) push(x, y);
  }
  return values.length > 0 ? values : [128];
}

function isDamage(rgb: [number, number, number], median: number) {
  const L = luminance(rgb[0], rgb[1], rgb[2]);
  const whiteChip = L > 185 && saturation(rgb[0], rgb[1], rgb[2]) < 0.22 && L > median + 28;
  const darkDing = median > 70 && L < median - 55 && L < 80;
  return whiteChip || darkDing;
}

function gradeFromRatio(ratio: number) {
  const cuts = [0.02, 0.05, 0.09, 0.14, 0.2, 0.28, 0.38, 0.5, 0.62, 0.75];
  const grades = [10, 9.5, 9, 8.5, 8, 7.5, 7, 6, 5, 4, 3];
  for (let i = 0; i < cuts.length; i += 1) {
    if (ratio < cuts[i]) return grades[i];
  }
  return 3;
}

function gradient(data: Uint8ClampedArray, width: number, height: number, x: number, y: number) {
  const l = (px: number, py: number) => luminance(...at(data, width, clampPx(px, 0, width - 1), clampPx(py, 0, height - 1)));
  return Math.hypot(l(x + 1, y) - l(x - 1, y), l(x, y + 1) - l(x, y - 1));
}

function percentBox(x0: number, y0: number, x1: number, y1: number, width: number, height: number) {
  const x = (x0 / width) * 100;
  const y = (y0 / height) * 100;
  return {
    x: Math.max(0, x),
    y: Math.max(0, y),
    w: Math.max(0, Math.min(100 - x, ((x1 - x0) / width) * 100)),
    h: Math.max(0, Math.min(100 - y, ((y1 - y0) / height) * 100)),
  };
}

function at(data: Uint8ClampedArray, width: number, x: number, y: number): [number, number, number] {
  const i = (y * width + x) * 4;
  return [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0];
}

function luminance(r: number, g: number, b: number) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function saturation(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  if (max === 0) return 0;
  return (max - Math.min(r, g, b)) / max;
}

function medianOf(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function clampPx(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.round(n)));
}
