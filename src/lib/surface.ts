/** Gray relief pixel. Flat areas stay at 128 so an overlay blend leaves the color photo alone. */
export function reliefValue(luma: number, blurred: number, strength: number) {
  const t = Math.min(1, Math.max(0, strength));
  const gain = 1 + t * 7;
  const lifted = 128 + (luma - blurred) * gain;
  const clamped = Math.min(255, Math.max(0, lifted));
  const mixed = luma * (1 - t) + clamped * t;
  return Math.min(255, Math.max(0, mixed));
}

/** Full-strength emboss. Fade it with CSS opacity; do not bake the slider into the pixels. */
export async function renderSurface(url: string) {
  const img = await loadImage(url);
  const long = Math.max(img.naturalWidth, img.naturalHeight);
  const scale = Math.min(1, 1400 / long);
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Couldn't read the surface.");
  ctx.drawImage(img, 0, 0, width, height);
  const image = ctx.getImageData(0, 0, width, height);
  const luma = new Float32Array(width * height);
  const { data } = image;
  for (let i = 0; i < luma.length; i += 1) {
    const offset = i * 4;
    luma[i] = data[offset] * 0.299 + data[offset + 1] * 0.587 + data[offset + 2] * 0.114;
  }
  const radius = Math.max(2, Math.round(Math.min(width, height) / 160));
  const blurred = boxBlur(boxBlur(luma, width, height, radius), width, height, radius);
  for (let i = 0; i < luma.length; i += 1) {
    const value = reliefValue(luma[i], blurred[i], 1);
    const offset = i * 4;
    data[offset] = value;
    data[offset + 1] = value;
    data[offset + 2] = value;
    data[offset + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Couldn't read the surface.");
  return URL.createObjectURL(blob);
}

function boxBlur(src: Float32Array, width: number, height: number, radius: number) {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const window = radius * 2 + 1;
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    const row = y * width;
    for (let x = -radius; x <= radius; x += 1) sum += src[row + clampIndex(x, width)];
    for (let x = 0; x < width; x += 1) {
      tmp[row + x] = sum / window;
      sum += src[row + clampIndex(x + radius + 1, width)];
      sum -= src[row + clampIndex(x - radius, width)];
    }
  }
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let y = -radius; y <= radius; y += 1) sum += tmp[clampIndex(y, height) * width + x];
    for (let y = 0; y < height; y += 1) {
      out[y * width + x] = sum / window;
      sum += tmp[clampIndex(y + radius + 1, height) * width + x];
      sum -= tmp[clampIndex(y - radius, height) * width + x];
    }
  }
  return out;
}

function clampIndex(value: number, size: number) {
  return Math.min(size - 1, Math.max(0, value));
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't read the surface."));
    img.src = url;
  });
}
