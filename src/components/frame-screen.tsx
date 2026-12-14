import { useEffect, useRef, useState } from "react";
import { ChevronLeft, CircleHelp, Crop, Maximize2, Minus, Plus, RotateCcw, Ruler, ScanLine, ZoomIn } from "lucide-react";
import { FrameStage, RotateNudge, type FrameStageHandle, type StageView } from "@/components/frame-stage";
import { GUIDE_EDGES, GuidedEdge } from "@/components/guided-edge";
import { PerspectiveTool } from "@/components/perspective-tool";
import { SideTabs } from "@/components/side-tabs";
import { centeringSplit, formatPct, linesLookWrong, LINE_WARNING, type Band, type Edge } from "@/lib/centering";
import { useCardStore, type Side } from "@/lib/card-store";
import { renderSurface } from "@/lib/surface";

import { cn } from "@/lib/cn";

type Tool = "rotate" | "zoom" | "guides" | "help" | "surface";

export function FrameScreen() {
  const side = useCardStore((s) => s.side);
  const current = useCardStore((s) => s[side]);
  const front = useCardStore((s) => s.front);
  const inspecting = useCardStore((s) => s.inspecting);
  const chooseSide = useCardStore((s) => s.chooseSide);
  const setScreen = useCardStore((s) => s.setScreen);
  const moveGuide = useCardStore((s) => s.moveGuide);
  const setRotation = useCardStore((s) => s.setRotation);
  const nudgeRotation = useCardStore((s) => s.nudgeRotation);
  const resetGuides = useCardStore((s) => s.resetGuides);
  const replaceImage = useCardStore((s) => s.replaceImage);
  const stageRef = useRef<FrameStageHandle>(null);
  const [perspective, setPerspective] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const [dim, setDim] = useState(false);
  const [view, setView] = useState<StageView>({ zoom: 1, canZoomIn: true, canZoomOut: false, fitted: true });
  const [edge, setEdge] = useState<Edge>("top");
  const [band, setBand] = useState<Band>("outer");
  const [locked, setLocked] = useState<Record<Side, Edge[]>>({ front: [], back: [] });
  const [surfaceOn, setSurfaceOn] = useState(false);
  const [surface, setSurface] = useState(75);
  const [overlay, setOverlay] = useState<string | null>(null);
  const hasFront = Boolean(front.url);
  const sideLocked = locked[side];
  const split = centeringSplit(current.outer, current.inner);

  useEffect(() => {
    if (!surfaceOn || !current.url) return;
    let cancel = false;
    const photo = current.url;
    renderSurface(photo)
      .then((next) => {
        if (cancel) {
          URL.revokeObjectURL(next);
          return;
        }
        setOverlay((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return next;
        });
      })
      .catch(() => {
        if (!cancel) setOverlay(null);
      });
    return () => {
      cancel = true;
    };
  }, [surfaceOn, current.url]);

  useEffect(() => {
    if (surfaceOn) return;
    setOverlay((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [surfaceOn]);

  function toggle(next: Tool) {
    if (next === "surface") {
      if (surfaceOn && tool === "surface") {
        setSurfaceOn(false);
        setTool(null);
        return;
      }
      setSurfaceOn(true);
      setTool("surface");
      return;
    }
    setTool((currentTool) => (currentTool === next ? null : next));
  }

  function reset() {
    resetGuides(side);
    setLocked((currentLocks) => ({ ...currentLocks, [side]: [] }));
    setEdge("top");
    setBand("outer");
  }

  if (!current.url || !current.width || !current.height) {
    return (
      <div className="safe-top flex h-full items-center justify-center">
        <button type="button" className="h-11 px-4 font-semibold text-primary" onClick={() => setScreen("upload")}>
          Add a photo
        </button>
      </div>
    );
  }

  const pair = (a: number | null | undefined, b: number | null | undefined) =>
    a == null || b == null ? "—" : `${formatPct(a)}/${formatPct(b)}`;
  const linesWrong = linesLookWrong(current.outer, current.inner);
  const readout = linesWrong
    ? LINE_WARNING
    : `L/R ${pair(split?.left, split?.right)} · T/B ${pair(split?.top, split?.bottom)}`;

  return (
    <div className="relative h-full min-h-0 bg-bg">
      <h1 className="sr-only">Centering guides</h1>
      <FrameStage
        ref={stageRef}
        url={current.url}
        width={current.width}
        height={current.height}
        outer={current.outer}
        inner={current.inner}
        onMove={(nextBand, nextEdge, value) => moveGuide(side, nextBand, nextEdge, value)}
        rotation={current.rotation}
        initialZoom={inspecting ? 2.5 : 1}
        focus={tool === "guides" ? { band, edge } : null}
        onGesture={setDim}
        onCanvasDown={() => setTool((currentTool) => (currentTool ? null : currentTool))}
        onViewChange={setView}
        reliefUrl={surfaceOn ? overlay : null}
        reliefOpacity={surface / 100}
      />
      <div className={cn("pointer-events-none absolute inset-0 z-20 flex flex-col transition-opacity duration-200", dim && "opacity-[0.15]")}>
        <header className="pointer-events-auto safe-top bg-bg/60 backdrop-blur-md">
          <div className="flex min-h-11 items-center gap-0.5 px-0.5 py-1">
            <button
              type="button"
              aria-label={inspecting ? "Back to condition" : "Back to photos"}
              className="grid size-8 shrink-0 place-items-center rounded-lg text-fg"
              onClick={() => setScreen(inspecting ? "condition" : "upload")}
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="w-[5.25rem] shrink-0">
              <SideTabs side={side} compact onChange={chooseSide} />
            </div>
            <p
              className={cn(
                "min-w-0 flex-1 text-center text-[11px] leading-tight tracking-tight",
                linesWrong ? "font-semibold text-cgc" : "font-mono whitespace-nowrap text-fg tabular-nums",
              )}
              aria-label="Centering split"
              role={linesWrong ? "alert" : undefined}
            >
              {readout}
            </p>
            <button
              type="button"
              aria-label="How to frame"
              aria-pressed={tool === "help"}
              className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tool === "help" ? "bg-primary text-bg" : "text-fg")}
              onClick={() => toggle("help")}
            >
              <CircleHelp className="size-5" />
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1" />
        {tool ? (
          <div className="pointer-events-auto px-3 pb-2">
            <div className="mx-auto max-h-[min(24rem,52dvh)] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface/95 p-3 shadow-xl backdrop-blur-md">
              {tool === "rotate" ? (
                <div className="flex items-center gap-2">
                  <RotateNudge dir={-1} onNudge={(delta) => nudgeRotation(side, delta)} />
                  <input
                    className="grade-slider min-w-0 flex-1"
                    type="range"
                    min={-8}
                    max={8}
                    step={0.001}
                    value={current.rotation}
                    aria-label="Rotate photo"
                    aria-valuemin={-8}
                    aria-valuemax={8}
                    aria-valuenow={current.rotation}
                    aria-valuetext={`${current.rotation.toFixed(3)} degrees`}
                    onChange={(event) => setRotation(side, Number(event.target.value))}
                  />
                  <RotateNudge dir={1} onNudge={(delta) => nudgeRotation(side, delta)} />
                  <p className="w-16 shrink-0 text-right font-mono text-xs text-muted tabular-nums">
                    {current.rotation > 0 ? "+" : ""}
                    {current.rotation.toFixed(3)}°
                  </p>
                </div>
              ) : null}
              {tool === "zoom" ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SheetIcon label="Zoom out" disabled={!view.canZoomOut} onClick={() => stageRef.current?.zoomOut()}>
                      <Minus className="size-5" />
                    </SheetIcon>
                    <SheetIcon label="Zoom in" disabled={!view.canZoomIn} onClick={() => stageRef.current?.zoomIn()}>
                      <Plus className="size-5" />
                    </SheetIcon>
                    <SheetIcon label="Fit card" disabled={view.fitted} onClick={() => stageRef.current?.fit()}>
                      <Maximize2 className="size-5" />
                    </SheetIcon>
                  </div>
                  <p className="font-mono text-sm text-muted tabular-nums">{view.zoom.toFixed(1)}×</p>
                </div>
              ) : null}
              {tool === "guides" ? (
                <GuidedEdge
                  edge={edge}
                  band={band}
                  locked={sideLocked}
                  outer={current.outer}
                  inner={current.inner}
                  onEdge={(next) => {
                    setEdge(next);
                    setBand("outer");
                  }}
                  onBand={setBand}
                  onMove={(nextBand, nextEdge, value) => moveGuide(side, nextBand, nextEdge, value)}
                  onLockNext={() => {
                    setLocked((currentLocks) => {
                      const list = currentLocks[side];
                      return list.includes(edge) ? currentLocks : { ...currentLocks, [side]: [...list, edge] };
                    });
                    const index = GUIDE_EDGES.indexOf(edge);
                    if (index < GUIDE_EDGES.length - 1) {
                      setEdge(GUIDE_EDGES[index + 1]);
                      setBand("outer");
                    }
                  }}
                  onFree={() => setTool(null)}
                />
              ) : null}
              {tool === "surface" ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Surface overlay</p>
                    <p className="font-mono text-xs text-muted tabular-nums">{surfaceOn && !overlay ? "Reading…" : `${surface}%`}</p>
                  </div>
                  <input
                    className="grade-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={surface}
                    aria-label="Surface overlay"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={surface}
                    aria-valuetext={`${surface} percent`}
                    onChange={(event) => setSurface(Number(event.target.value))}
                  />
                  <p className="text-xs text-muted">Fades the relief over the color photo. It stays on while you zoom.</p>
                </div>
              ) : null}
              {tool === "help" ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-muted">
                    Straighten the photo, then drag solid lines to the card edge and dashed lines to the print.
                  </p>
                  <button type="button" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border text-sm font-semibold" onClick={reset}>
                    <RotateCcw className="size-4" aria-hidden />
                    Reset guides and rotation
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
        <div className="pointer-events-auto safe-bottom bg-bg/60 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-lg items-center gap-1 px-2">
            <ToolButton label="Rotate" pressed={tool === "rotate"} onClick={() => toggle("rotate")}>
              <RotateCcw className="size-5" />
            </ToolButton>
            <ToolButton label="Zoom" pressed={tool === "zoom"} onClick={() => toggle("zoom")}>
              <ZoomIn className="size-5" />
            </ToolButton>
            <ToolButton
              label="Perspective"
              pressed={false}
              onClick={() => {
                setTool(null);
                setPerspective(true);
              }}
            >
              <Crop className="size-5" />
            </ToolButton>
            <ToolButton label="Surface" pressed={surfaceOn} onClick={() => toggle("surface")}>
              <ScanLine className="size-5" />
            </ToolButton>
            <ToolButton label="Guide edges" pressed={tool === "guides"} onClick={() => toggle("guides")}>
              <Ruler className="size-5" />
            </ToolButton>
            <button
              type="button"
              className="ml-1 h-11 min-w-0 flex-1 rounded-xl bg-primary px-3 text-sm font-semibold text-bg disabled:opacity-40"
              disabled={!hasFront}
              aria-label={inspecting ? "Done inspecting" : hasFront ? "Rate condition" : "Add a front photo first"}
              onClick={() => setScreen("condition")}
            >
              {inspecting ? "Done" : "Rate condition"}
            </button>
          </div>
        </div>
      </div>
      {perspective && current.url ? (
        <PerspectiveTool
          url={current.url}
          width={current.width}
          height={current.height}
          initial={current.outer}
          onCancel={() => setPerspective(false)}
          onApply={(image) => {
            replaceImage(side, image);
            setLocked((currentLocks) => ({ ...currentLocks, [side]: [] }));
            setEdge("top");
            setBand("outer");
            setPerspective(false);
          }}
        />
      ) : null}
    </div>
  );
}

function ToolButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn("grid size-10 shrink-0 place-items-center rounded-xl", pressed ? "bg-primary text-bg" : "text-fg")}
    >
      {children}
    </button>
  );
}

function SheetIcon({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-lg border border-border bg-surface-2 text-fg disabled:opacity-40"
    >
      {children}
    </button>
  );
}
