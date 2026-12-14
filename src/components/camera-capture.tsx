import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { captureStill } from "@/lib/best-camera";
import { bubbleOffset, readLevel, type LevelReading } from "@/lib/level";
import { cn } from "@/lib/cn";

type CameraCaptureProps = {
  stream: MediaStream | null;
  demo?: LevelReading | null;
  onClose: () => void;
  onCapture: (file: File) => void;
};

export function CameraCapture({ stream, demo = null, onClose, onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [level, setLevel] = useState<LevelReading | null>(demo);
  const [sensor, setSensor] = useState(demo != null);
  const [message, setMessage] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => {});
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  useEffect(() => {
    if (demo) return;
    const onOrientation = (event: DeviceOrientationEvent) => {
      const next = readLevel(event.beta, event.gamma);
      if (!next) return;
      setSensor(true);
      setLevel(next);
      if (next.straight) setMessage(null);
    };
    window.addEventListener("deviceorientation", onOrientation);
    return () => window.removeEventListener("deviceorientation", onOrientation);
  }, [demo]);

  const straight = level?.straight === true;
  const bubble = level ? bubbleOffset(level.pitch, level.roll) : { x: 50, y: 50 };
  const status = !sensor
    ? "No level sensor. Line the card up with the frame."
    : straight
      ? `Straight · ${level.tilt.toFixed(1)}°`
      : `Tilted · ${level?.tilt.toFixed(1)}°`;

  async function capture() {
    if (capturing) return;
    if (sensor && level && !level.straight) {
      setMessage("Not straight. Hold the phone flat above the card.");
      return;
    }
    const video = videoRef.current;
    if (!video) {
      setMessage("Camera isn't ready yet.");
      return;
    }
    setCapturing(true);
    setMessage(null);
    try {
      onCapture(await captureStill(video));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Couldn't take that photo.");
      setCapturing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black text-white">
      {stream ? (
        <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover object-center" playsInline muted autoPlay />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1c252b,#080b0d)]" />
      )}

      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[40%] left-1/2 w-[70%] max-w-sm -translate-x-1/2 -translate-y-1/2" style={{ aspectRatio: "5 / 7" }}>
          <span className="guide-line absolute top-0 left-0 h-1 w-[46%]" />
          <span className="guide-line absolute top-0 left-0 h-[28%] w-1" />
          <span className="guide-line absolute top-0 right-0 h-1 w-[46%]" />
          <span className="guide-line absolute top-0 right-0 h-[28%] w-1" />
          <span className="guide-line absolute bottom-0 left-0 h-1 w-[46%]" />
          <span className="guide-line absolute bottom-0 left-0 h-[28%] w-1" />
          <span className="guide-line absolute right-0 bottom-0 h-1 w-[46%]" />
          <span className="guide-line absolute right-0 bottom-0 h-[28%] w-1" />
          <span
            className={cn("absolute top-1/2 left-[-12%] h-px w-[124%] origin-center", straight ? "bg-primary" : "bg-white/80")}
            style={{ transform: `rotate(${-(level?.roll ?? 0)}deg)` }}
          />
          <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" />
        </div>
      </div>

      <div className="safe-top absolute inset-x-0 top-0 flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          aria-label="Close camera"
          className="grid size-11 place-items-center rounded-full bg-black/70"
          onClick={onClose}
        >
          <X className="size-6" />
        </button>
        <p
          aria-live="polite"
          className={cn(
            "rounded-full bg-black/70 px-3 py-2 text-sm font-semibold",
            straight ? "text-primary" : sensor ? "text-warn" : "text-white",
          )}
        >
          {status}
        </p>
      </div>

      <div className="safe-bottom absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-5 pt-3 pb-4">
        <div className="flex items-center gap-4 rounded-full bg-black/70 px-4 py-3">
          <div
            className={cn("relative size-20 rounded-full border-2", straight ? "border-primary" : "border-white/50")}
            aria-hidden
          >
            <span className="absolute inset-5 rounded-full border border-white/40" />
            <span className="absolute top-1/2 left-0 h-px w-full bg-white/30" />
            <span className="absolute top-0 left-1/2 h-full w-px bg-white/30" />
            <span
              className={cn("absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full", straight ? "bg-primary" : "bg-warn")}
              style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}
            />
          </div>
          <p className="max-w-44 text-sm leading-snug">
            {sensor && level
              ? `Pitch ${level.pitch.toFixed(1)}° · Roll ${level.roll.toFixed(1)}°`
              : "Line the card edges up with the frame."}
          </p>
        </div>
        {message ? <p className="rounded-full bg-black/70 px-3 py-1 text-sm text-warn">{message}</p> : null}
        <button
          type="button"
          aria-label={capturing ? "Saving photo" : sensor && !straight ? "Phone is not straight" : "Take photo"}
          className={cn(
            "grid size-16 place-items-center rounded-full border-4 border-white",
            capturing || (sensor && !straight) ? "bg-white/30" : "bg-white",
          )}
          disabled={capturing}
          onClick={() => void capture()}
        >
          <span className={cn("size-12 rounded-full", straight || !sensor ? "bg-primary" : "bg-warn")} />
        </button>
      </div>
    </div>
  );
}
