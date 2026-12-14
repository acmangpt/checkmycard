import { useEffect, useState } from "react";
import { Camera, ChevronDown, Images, ScanLine } from "lucide-react";
import { CameraCapture } from "@/components/camera-capture";
import { CenteringReadout } from "@/components/centering-readout";
import { GuideOverlay } from "@/components/guide-overlay";
import { SideTabs } from "@/components/side-tabs";
import { openBestCamera } from "@/lib/best-camera";
import { useCardStore } from "@/lib/card-store";
import { requestLevelPermission, type LevelReading } from "@/lib/level";
import { cn } from "@/lib/cn";

export function UploadScreen() {
  const side = useCardStore((s) => s.side);
  const current = useCardStore((s) => s[side]);
  const chooseSide = useCardStore((s) => s.chooseSide);
  const setScreen = useCardStore((s) => s.setScreen);
  const setImage = useCardStore((s) => s.setImage);
  const loadSample = useCardStore((s) => s.loadSample);
  const clearSide = useCardStore((s) => s.clearSide);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [demo, setDemo] = useState<LevelReading | null | undefined>(undefined);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const mode = new URLSearchParams(window.location.search).get("camera");
    if (mode === "straight") setDemo({ pitch: 0.4, roll: -0.2, tilt: 0.4, straight: true });
    else if (mode === "tilted") setDemo({ pitch: 6.2, roll: -3.4, tilt: 7.1, straight: false });
  }, []);

  useEffect(() => {
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [stream]);

  function closeCamera() {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setDemo(undefined);
  }

  async function openCamera() {
    setError(null);
    try {
      await requestLevelPermission();
      const next = await openBestCamera();
      setStream(next);
    } catch {
      setError("Couldn't open the camera. Use the photo library instead.");
    }
  }

  function openPicker() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      void onFile(file);
    });
    input.click();
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      await setImage(side, file);
      setScreen("frame");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't read that photo.");
    } finally {
      setBusy(false);
    }
  }

  async function onSample() {
    setError(null);
    setBusy(true);
    try {
      await loadSample(side);
      setScreen("frame");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load the sample.");
    } finally {
      setBusy(false);
    }
  }

  const hasPhoto = Boolean(current.url);
  const copy =
    side === "front"
      ? "Bare card, whole card in frame, camera straight overhead."
      : "Back is optional. Same rules: bare, flat, and shot from above.";

  return (
    <div className="safe-top safe-bottom h-full overflow-y-auto">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5 px-5 py-6">
        <header className="flex items-start gap-3">
          <span className="relative mt-1 inline-block h-9 w-6 shrink-0 rounded-sm border-2 border-primary" aria-hidden>
            <span className="absolute inset-x-0.5 top-1.5 bottom-1.5 border border-dashed border-primary" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary">POKÉMON · SPORTS</p>
            <h1 className="mt-1 text-4xl font-semibold leading-none">Card Centering</h1>
            <p className="mt-1 text-lg font-medium text-muted">Grade estimator</p>
          </div>
        </header>

        <p className="text-base text-muted">
          Line up the card edge and the print border. Photos stay on this device.
        </p>

        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-sm font-semibold">How to photo the card</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm text-muted">
            <li>The camera level turns teal when the phone is flat and straight.</li>
            <li>Flatten the card. No sleeve, no toploader, and no glare.</li>
            <li>Shoot straight down from above, so the card isn't skewed.</li>
          </ul>
        </div>

        <SideTabs
          side={side}
          onChange={(next) => {
            setError(null);
            chooseSide(next);
          }}
        />

        <div
          className={cn(
            "relative mx-auto w-full max-w-xs overflow-hidden rounded-2xl border border-border bg-surface",
            !hasPhoto && "card-ratio",
          )}
          style={hasPhoto ? { aspectRatio: `${current.width} / ${current.height}` } : undefined}
        >
          {hasPhoto && current.url ? (
            <>
              <img
                src={current.url}
                alt={side === "front" ? "Card front" : "Card back"}
                className="absolute inset-0 h-full w-full object-fill"
                draggable={false}
              />
              <GuideOverlay outer={current.outer} inner={current.inner} />
            </>
          ) : (
            <>
              <span className="absolute top-3 left-3 size-5 border-t-2 border-l-2 border-primary" />
              <span className="absolute top-3 right-3 size-5 border-t-2 border-r-2 border-primary" />
              <span className="absolute bottom-3 left-3 size-5 border-b-2 border-l-2 border-primary" />
              <span className="absolute right-3 bottom-3 size-5 border-r-2 border-b-2 border-primary" />
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                <ScanLine className="size-8 text-primary" aria-hidden />
                <p className="text-sm text-muted">{copy}</p>
              </div>
            </>
          )}
        </div>

        {hasPhoto ? <CenteringReadout outer={current.outer} inner={current.inner} /> : null}

        {error ? (
          <p role="alert" className="text-sm text-warn">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-3">
          {hasPhoto ? (
            <button
              type="button"
              className="h-12 rounded-xl bg-primary text-base font-semibold text-bg disabled:opacity-40"
              onClick={() => setScreen("frame")}
              disabled={busy}
            >
              Adjust guides
            </button>
          ) : null}
          <button
            type="button"
            className={cn(
              "flex h-12 items-center justify-center gap-2 rounded-xl text-base font-semibold disabled:opacity-40",
              hasPhoto ? "border border-border bg-surface-2 text-fg" : "bg-primary text-bg",
            )}
            onClick={() => void openCamera()}
            disabled={busy}
          >
            <Camera className="size-5" aria-hidden />
            {busy ? "Reading photo…" : "Take photo"}
          </button>
          <button
            type="button"
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 text-base font-semibold text-fg disabled:opacity-40"
            onClick={openPicker}
            disabled={busy}
          >
            <Images className="size-5" aria-hidden />
            Photo library
          </button>
          <details className="group rounded-xl border border-border bg-surface">
            <summary className="flex h-12 cursor-pointer list-none items-center justify-between px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              Photo tips
              <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="flex flex-col gap-1.5 px-4 pb-3 text-sm text-muted">
              <li>Dark, plain background.</li>
              <li>Card fills 70% or more of the frame.</li>
              <li>Even light, no glare.</li>
              <li>Hold the camera parallel to the card.</li>
              <li>Take the sleeve off if you can.</li>
            </ul>
          </details>
          <button
            type="button"
            className="h-11 text-sm font-semibold text-primary disabled:opacity-40"
            onClick={() => void onSample()}
            disabled={busy}
          >
            Use a sample card
          </button>
          {hasPhoto ? (
            <button
              type="button"
              className="h-11 text-sm font-semibold text-muted"
              onClick={() => clearSide(side)}
            >
              Remove this photo
            </button>
          ) : null}
        </div>

        <p className="text-center text-xs text-muted">Front and back are measured separately.</p>
      </div>
      {stream || demo ? (
        <CameraCapture
          stream={stream}
          demo={demo ?? null}
          onClose={closeCamera}
          onCapture={(file) => {
            closeCamera();
            void onFile(file);
          }}
        />
      ) : null}
    </div>
  );
}
