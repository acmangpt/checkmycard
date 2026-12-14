export type Point = { x: number; y: number };

/** 8-parameter homography. Destination pixel maps back to the source photo. */
export function homographyToSource(src: Point[], destW: number, destH: number) {
  const dest = [
    { x: 0, y: 0 },
    { x: destW, y: 0 },
    { x: destW, y: destH },
    { x: 0, y: destH },
  ];
  const rows: number[][] = [];
  const target: number[] = [];
  for (let i = 0; i < 4; i += 1) {
    const { x, y } = dest[i];
    const { x: u, y: v } = src[i];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    target.push(u);
    rows.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    target.push(v);
  }
  return solve(rows, target);
}

export function applyH(h: number[], x: number, y: number) {
  const w = h[6] * x + h[7] * y + 1;
  return { x: (h[0] * x + h[1] * y + h[2]) / w, y: (h[3] * x + h[4] * y + h[5]) / w };
}

export function isConvexQuad(pts: Point[]) {
  const turns: number[] = [];
  for (let i = 0; i < 4; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    const c = pts[(i + 2) % 4];
    turns.push((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x));
  }
  return turns.every((turn) => turn > 1) || turns.every((turn) => turn < -1);
}

export function outputSize(src: Point[]) {
  const edge = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
  let width = Math.round((edge(src[0], src[1]) + edge(src[3], src[2])) / 2);
  let height = Math.round((edge(src[0], src[3]) + edge(src[1], src[2])) / 2);
  const scale = Math.min(1, 1800 / Math.max(width, height, 1));
  width = Math.max(32, Math.round(width * scale));
  height = Math.max(32, Math.round(height * scale));
  return { width, height };
}

function solve(rows: number[][], target: number[]) {
  const n = 8;
  const m = rows.map((row, index) => [...row, target[index]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(m[row][col]) > Math.abs(m[pivot][col])) pivot = row;
    }
    if (Math.abs(m[pivot][col]) < 1e-8) throw new Error("Those corners don't make a card. Spread them onto the four corners.");
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const div = m[col][col];
    for (let c = col; c <= n; c += 1) m[col][c] /= div;
    for (let row = 0; row < n; row += 1) {
      if (row === col) continue;
      const factor = m[row][col];
      for (let c = col; c <= n; c += 1) m[row][c] -= factor * m[col][c];
    }
  }
  return m.map((row) => row[n]);
}

export async function flattenPhoto(url: string, cornersPct: Point[], naturalW: number, naturalH: number) {
  const img = await loadImage(url);
  const scale = Math.min(1, 2200 / Math.max(naturalW, naturalH, 1));
  const srcW = Math.max(1, Math.round(naturalW * scale));
  const srcH = Math.max(1, Math.round(naturalH * scale));
  const source = document.createElement("canvas");
  source.width = srcW;
  source.height = srcH;
  const sourceCtx = source.getContext("2d", { willReadFrequently: true });
  if (!sourceCtx) throw new Error("Couldn't flatten that photo.");
  sourceCtx.drawImage(img, 0, 0, srcW, srcH);
  const src = cornersPct.map((point) => ({ x: (point.x / 100) * srcW, y: (point.y / 100) * srcH }));
  if (!isConvexQuad(src)) throw new Error("Move each handle onto a corner of the card.");
  const { width, height } = outputSize(src);
  const h = homographyToSource(src, width, height);
  const srcData = sourceCtx.getImageData(0, 0, srcW, srcH).data;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const outCtx = out.getContext("2d");
  if (!outCtx) throw new Error("Couldn't flatten that photo.");
  const image = outCtx.createImageData(width, height);
  const data = image.data;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const point = applyH(h, x + 0.5, y + 0.5);
      const index = (y * width + x) * 4;
      sample(srcData, srcW, srcH, point.x, point.y, data, index);
    }
  }
  outCtx.putImageData(image, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("Couldn't flatten that photo.");
  return { url: URL.createObjectURL(blob), width, height };
}

function sample(src: Uint8ClampedArray, srcW: number, srcH: number, x: number, y: number, dest: Uint8ClampedArray, index: number) {
  if (x < 0 || y < 0 || x >= srcW - 1 || y >= srcH - 1) {
    dest[index + 3] = 255;
    dest[index] = 8;
    dest[index + 1] = 11;
    dest[index + 2] = 13;
    return;
  }
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const i00 = (y0 * srcW + x0) * 4;
  const i10 = i00 + 4;
  const i01 = i00 + srcW * 4;
  const i11 = i01 + 4;
  for (let channel = 0; channel < 3; channel += 1) {
    const top = src[i00 + channel] * (1 - tx) + src[i10 + channel] * tx;
    const bottom = src[i01 + channel] * (1 - tx) + src[i11 + channel] * tx;
    dest[index + channel] = top * (1 - ty) + bottom * ty;
  }
  dest[index + 3] = 255;
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't flatten that photo."));
    img.src = url;
  });
}
