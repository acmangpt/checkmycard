/** Phone is "straight" when it is this close to flat, in degrees. */
export const STRAIGHT_LIMIT = 3;

export type LevelReading = {
  pitch: number;
  roll: number;
  tilt: number;
  straight: boolean;
};

export function readLevel(beta: number | null, gamma: number | null): LevelReading | null {
  if (beta == null || gamma == null || !Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
  const pitch = round1(wrap180(beta));
  const roll = round1(wrap180(gamma));
  const tilt = round1(Math.hypot(pitch, roll));
  return { pitch, roll, tilt, straight: tilt <= STRAIGHT_LIMIT };
}

/** Bubble position as percentages inside the level dial. */
export function bubbleOffset(pitch: number, roll: number) {
  const range = 18;
  return {
    x: clamp(50 + (roll / range) * 38, 14, 86),
    y: clamp(50 + (pitch / range) * 38, 14, 86),
  };
}

export async function requestLevelPermission() {
  const orientation = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
    requestPermission?: () => Promise<"granted" | "denied">;
  };
  if (typeof orientation.requestPermission !== "function") return true;
  try {
    return (await orientation.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

function wrap180(degrees: number) {
  return ((degrees + 180) % 360 + 360) % 360 - 180;
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
