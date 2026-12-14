export type Band = "outer" | "inner";
export type Edge = "left" | "right" | "top" | "bottom";

/** Positions are percentages of the photo, from the left / top. */
export type Guides = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export const DEFAULT_OUTER: Guides = { left: 3, right: 97, top: 3, bottom: 97 };
export const DEFAULT_INNER: Guides = { left: 8, right: 92, top: 8, bottom: 92 };

export type Split = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export function clamp(n: number, min: number, max: number) {
  if (max < min) return (min + max) / 2;
  return Math.min(max, Math.max(min, n));
}

/** Each line can travel the whole photo, including past the other band. */
export function guideBounds(_band: Band, _edge: Edge, _outer: Guides, _inner: Guides) {
  return { min: 0, max: 100 };
}

export function clampGuide(band: Band, edge: Edge, value: number, outer: Guides, inner: Guides): number {
  const { min, max } = guideBounds(band, edge, outer, inner);
  return clamp(value, min, max);
}

function pair(a: number, b: number) {
  const first = Math.round((a / (a + b)) * 1000) / 10;
  const second = Math.round((100 - first) * 10) / 10;
  return { a: first, b: second };
}

/**
 * Left share is the left border divided by the left and right borders.
 * Top share is the top border divided by the top and bottom borders.
 * Each pair is shown to one decimal and sums to 100.
 */
export function centeringSplit(outer: Guides, inner: Guides): Split | null {
  const left = inner.left - outer.left;
  const right = outer.right - inner.right;
  const top = inner.top - outer.top;
  const bottom = outer.bottom - inner.bottom;
  if (left <= 0 || right <= 0 || top <= 0 || bottom <= 0) return null;
  const lr = pair(left, right);
  const tb = pair(top, bottom);
  return { left: lr.a, right: lr.b, top: tb.a, bottom: tb.b };
}

export function formatPct(n: number) {
  return n.toFixed(1);
}

export const LINE_WARNING = "Lines look wrong — check the edges";

/** True when guides cross, a border has no width, or a ratio is outside 0–100%. */
export function linesLookWrong(outer: Guides, inner: Guides) {
  const placed = [outer.left, outer.right, outer.top, outer.bottom, inner.left, inner.right, inner.top, inner.bottom];
  if (placed.some((value) => !Number.isFinite(value) || value < 0 || value > 100)) return true;
  if (outer.left >= outer.right || outer.top >= outer.bottom) return true;
  if (inner.left >= inner.right || inner.top >= inner.bottom) return true;
  const left = inner.left - outer.left;
  const right = outer.right - inner.right;
  const top = inner.top - outer.top;
  const bottom = outer.bottom - inner.bottom;
  if (left <= 0 || right <= 0 || top <= 0 || bottom <= 0) return true;
  const ratios = [left / (left + right), right / (left + right), top / (top + bottom), bottom / (top + bottom)];
  return ratios.some((ratio) => ratio < 0 || ratio > 1);
}

export function edgeLabel(band: Band, edge: Edge) {
  const side =
    edge === "left" ? "Left" : edge === "right" ? "Right" : edge === "top" ? "Top" : "Bottom";
  return `${side} ${band === "outer" ? "card edge" : "print border"}`;
}

export type Tone = "good" | "ok" | "off";

export function splitTone(a: number, b: number): Tone {
  const delta = Math.max(Math.abs(a - 50), Math.abs(b - 50));
  if (delta <= 2) return "good";
  if (delta <= 5) return "ok";
  return "off";
}
