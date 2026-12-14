export type CameraOption = {
  deviceId: string;
  label: string;
  maxWidth: number;
  maxHeight: number;
  facing?: string;
};

/** Prefer the rear camera with the most pixels, and skip ultra-wide, depth, and tele lenses when a main one exists. */
export function rankCamera(option: CameraOption) {
  const label = option.label.toLowerCase();
  const facing = (option.facing ?? "").toLowerCase();
  const rear = facing === "environment" || /back|rear|environment|world/.test(label);
  const front = facing === "user" || /front|user|face/.test(label);
  const secondary = /ultra|wide angle|depth|infrared|\bir\b|telephoto|\btele\b/.test(label);
  let score = Math.max(0, option.maxWidth) * Math.max(0, option.maxHeight);
  if (rear) score += 1_000_000_000;
  if (front && !rear) score -= 500_000_000;
  if (secondary) score -= 200_000_000;
  return score;
}

/** Center-crop a photo to the on-screen aspect. Sides are trimmed equally so the framed subject stays centered. */
export function coverCrop(imgW: number, imgH: number, viewAspect: number) {
  if (!imgW || !imgH || !viewAspect) return { sx: 0, sy: 0, sw: imgW, sh: imgH };
  const aspect = imgW / imgH;
  if (aspect > viewAspect) {
    const sw = imgH * viewAspect;
    return { sx: (imgW - sw) / 2, sy: 0, sw, sh: imgH };
  }
  const sh = imgW / viewAspect;
  return { sx: 0, sy: (imgH - sh) / 2, sw: imgW, sh };
}

type TrackCaps = MediaTrackCapabilities & {
  focusMode?: string[];
  exposureMode?: string[];
  whiteBalanceMode?: string[];
};

export type PhonePlatform = "ios" | "android" | "other";

export function cameraPlatform(ua: string, touchMac = false): PhonePlatform {
  if (/iPad|iPhone|iPod/.test(ua) || touchMac) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "other";
}

/**
 * Android stills are often a wider sensor crop than the preview, and the preview
 * is the left side of that still — using it shoves the card left. iPhone stills
 * are a centered, sharper photo of the same view, so they are safe to keep.
 */
export function stillStrategy(platform: PhonePlatform, videoAspect: number, stillAspect: number) {
  if (!videoAspect || !stillAspect) return "skip" as const;
  const close = Math.abs(stillAspect - videoAspect) / videoAspect <= 0.08;
  if (close) return "match" as const;
  if (platform === "android") return "skip" as const;
  return "center" as const;
}
export function rankMode(width: number, height: number) {
  if (width <= 0 || height <= 0) return -1;
  const aspect = width / height;
  const portrait = height >= width ? 2_000_000_000 : 0;
  const penalty = Math.abs(aspect - 2.5 / 3.5) * 1_000_000_000;
  return portrait + width * height - penalty;
}

const MAX_PIXELS = 24_000_000;

type StillCapture = {
  takePhoto: () => Promise<Blob>;
};

const PORTRAIT: Array<[number, number]> = [
  [3024, 4032],
  [3000, 4000],
  [2448, 3264],
  [2160, 3840],
  [1944, 2592],
  [1440, 1920],
  [1080, 1920],
  [1080, 1440],
  [4032, 3024],
  [3840, 2160],
  [1920, 1440],
  [1920, 1080],
];

const ATTEMPTS: MediaTrackConstraints[] = [
  { facingMode: { exact: "environment" }, width: { ideal: 3024 }, height: { ideal: 4032 } },
  { facingMode: { exact: "environment" }, width: { ideal: 2160 }, height: { ideal: 3840 } },
  { facingMode: { ideal: "environment" }, width: { ideal: 3024 }, height: { ideal: 4032 } },
  { facingMode: { ideal: "environment" }, width: { ideal: 4032 }, height: { ideal: 3024 } },
  {},
];

export async function openBestCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Couldn't open the camera. Use the photo library instead.");
  }
  const stream = await promoteToBestDevice(await requestRearStream());
  await applySharpest(stream);
  return stream;
}

export async function captureStill(video: HTMLVideoElement) {
  const visible = visibleSource(video);
  const track = videoStream(video)?.getVideoTracks()[0];
  if (track && visible) {
    const photo = await takePhoto(track);
    if (photo) {
      const matched = await cropStillToPreview(photo, video, visible);
      if (matched) return matched;
    }
  }
  if (!visible) return Promise.reject(new Error("Camera isn't ready yet."));
  return frameGrab(video, visible);
}

async function requestRearStream() {
  let last: unknown;
  for (const video of ATTEMPTS) {
    try {
      return await navigator.mediaDevices.getUserMedia({ audio: false, video });
    } catch (err) {
      last = err;
    }
  }
  throw last instanceof Error ? last : new Error("Couldn't open the camera.");
}

async function promoteToBestDevice(stream: MediaStream) {
  const devices = await navigator.mediaDevices.enumerateDevices().catch(() => [] as MediaDeviceInfo[]);
  const inputs = devices.filter((device) => device.kind === "videoinput");
  if (inputs.length < 2) return stream;

  const currentId = stream.getVideoTracks()[0]?.getSettings().deviceId ?? "";
  let best = stream;
  let bestScore = scoreStream(stream);

  for (const device of inputs) {
    if (!device.deviceId || device.deviceId === currentId) continue;
    let probe: MediaStream | null = null;
    try {
      probe = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { deviceId: { exact: device.deviceId }, width: { ideal: 3024 }, height: { ideal: 4032 } },
      });
      const score = scoreStream(probe, device.label);
      if (score > bestScore) {
        best.getTracks().forEach((track) => track.stop());
        best = probe;
        bestScore = score;
        probe = null;
      }
    } catch {
      /* Some lenses refuse a still-sized stream. */
    } finally {
      probe?.getTracks().forEach((track) => track.stop());
    }
  }
  return best;
}

function scoreStream(stream: MediaStream, label = "") {
  const track = stream.getVideoTracks()[0];
  const caps = (track?.getCapabilities?.() ?? {}) as TrackCaps;
  const settings = track?.getSettings?.() ?? {};
  return rankCamera({
    deviceId: settings.deviceId ?? "",
    label: label || track?.label || "",
    maxWidth: caps.width?.max ?? settings.width ?? 0,
    maxHeight: caps.height?.max ?? settings.height ?? 0,
    facing: settings.facingMode,
  });
}

async function applySharpest(stream: MediaStream) {
  const track = stream.getVideoTracks()[0];
  if (!track?.applyConstraints) return;
  const caps = (track.getCapabilities?.() ?? {}) as TrackCaps;
  const focus = focusConstraints(caps);
  if (thisPlatform() === "ios") {
    const maxW = caps.width?.max ?? 1920;
    const maxH = caps.height?.max ?? 1080;
    try {
      // Safari rejects exact sizes. ideal asks for the largest frame it will actually run.
      await track.applyConstraints({ width: { ideal: maxW }, height: { ideal: maxH }, ...focus });
    } catch {
      /* The stream Safari already opened is as sharp as this iPhone allows. */
    }
    return;
  }
  const modes = PORTRAIT.filter(([w, h]) => fits(caps, w, h)).sort((a, b) => rankMode(b[0], b[1]) - rankMode(a[0], a[1]));
  for (const [w, h] of modes) {
    try {
      await track.applyConstraints({ width: { exact: w }, height: { exact: h }, ...focus });
      const settings = track.getSettings();
      const rw = settings.width ?? 0;
      const rh = settings.height ?? 0;
      if (Math.abs(rw - w) <= 80 && Math.abs(rh - h) <= 80) return;
    } catch {
      /* Not a real sensor mode. */
    }
  }
  try {
    await track.applyConstraints({
      width: { ideal: caps.width?.max ?? 3024 },
      height: { ideal: caps.height?.max ?? 4032 },
      ...focus,
    });
  } catch {
    /* Keep the stream that already opened. */
  }
}

function fits(caps: TrackCaps, width: number, height: number) {
  if (caps.width?.max && width > caps.width.max) return false;
  if (caps.width?.min && width < caps.width.min) return false;
  if (caps.height?.max && height > caps.height.max) return false;
  if (caps.height?.min && height < caps.height.min) return false;
  return true;
}

function focusConstraints(caps: TrackCaps): MediaTrackConstraints {
  const advanced: Record<string, string> = {};
  if (caps.focusMode?.includes("continuous")) advanced.focusMode = "continuous";
  if (caps.exposureMode?.includes("continuous")) advanced.exposureMode = "continuous";
  if (caps.whiteBalanceMode?.includes("continuous")) advanced.whiteBalanceMode = "continuous";
  return Object.keys(advanced).length ? { advanced: [advanced as MediaTrackConstraintSet] } : {};
}

async function takePhoto(track: MediaStreamTrack) {
  const Ctor = (window as unknown as { ImageCapture?: new (track: MediaStreamTrack) => StillCapture }).ImageCapture;
  if (!Ctor) return null;
  try {
    // No width/height. Asking for max width and max height together makes the
    // browser crop from the left and often falls back to the 1080p video frame.
    const blob = await new Ctor(track).takePhoto();
    const type = blob.type || "image/jpeg";
    return new File([blob], type === "image/png" ? "card.png" : "card.jpg", { type });
  } catch {
    return null;
  }
}

async function cropStillToPreview(
  file: File,
  video: HTMLVideoElement,
  visible: { sx: number; sy: number; sw: number; sh: number },
) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bitmap) return null;
  try {
    const videoAspect = video.videoWidth / video.videoHeight;
    const strategy = stillStrategy(thisPlatform(), videoAspect, bitmap.width / bitmap.height);
    if (strategy === "skip") return null;
    if (strategy === "center") return await paintCrop(bitmap, coverCrop(bitmap.width, bitmap.height, elementAspect(video)));
    return await paintCrop(bitmap, {
      sx: (visible.sx / video.videoWidth) * bitmap.width,
      sy: (visible.sy / video.videoHeight) * bitmap.height,
      sw: (visible.sw / video.videoWidth) * bitmap.width,
      sh: (visible.sh / video.videoHeight) * bitmap.height,
    });
  } finally {
    bitmap.close();
  }
}

function frameGrab(video: HTMLVideoElement, visible: { sx: number; sy: number; sw: number; sh: number }) {
  const scratch = document.createElement("canvas");
  scratch.width = video.videoWidth;
  scratch.height = video.videoHeight;
  const ctx = scratch.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Couldn't take that photo."));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(video, 0, 0, scratch.width, scratch.height);
  return paintCrop(scratch, visible);
}

function visibleSource(video: HTMLVideoElement) {
  if (!video.videoWidth || !video.videoHeight) return null;
  return coverCrop(video.videoWidth, video.videoHeight, elementAspect(video));
}

function elementAspect(video: HTMLVideoElement) {
  const rect = video.getBoundingClientRect();
  if (rect.width >= 2 && rect.height >= 2) return rect.width / rect.height;
  return video.videoWidth / video.videoHeight;
}

function thisPlatform(): PhonePlatform {
  const nav = navigator as Navigator & { platform?: string; maxTouchPoints?: number };
  const touchMac = nav.platform === "MacIntel" && (nav.maxTouchPoints ?? 0) > 1;
  return cameraPlatform(nav.userAgent || "", touchMac);
}

function paintCrop(source: CanvasImageSource, crop: { sx: number; sy: number; sw: number; sh: number }) {
  const fitted = fitPixels(crop.sw, crop.sh);
  const canvas = document.createElement("canvas");
  canvas.width = fitted.w;
  canvas.height = fitted.h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Couldn't take that photo."));
  const scaled = fitted.w !== Math.round(crop.sw) || fitted.h !== Math.round(crop.sh);
  ctx.imageSmoothingEnabled = scaled;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, fitted.w, fitted.h);
  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Couldn't take that photo."));
          return;
        }
        resolve(new File([blob], "card.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.95,
    );
  });
}

function fitPixels(sw: number, sh: number) {
  let w = Math.max(1, Math.round(sw));
  let h = Math.max(1, Math.round(sh));
  if (w * h <= MAX_PIXELS) return { w, h };
  const scale = Math.sqrt(MAX_PIXELS / (w * h));
  return { w: Math.max(1, Math.round(w * scale)), h: Math.max(1, Math.round(h * scale)) };
}

function videoStream(video: HTMLVideoElement) {
  return video.srcObject instanceof MediaStream ? video.srcObject : null;
}
