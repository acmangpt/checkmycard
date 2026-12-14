import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { clampBox, type Defect } from "@/lib/defects";
import { cn } from "@/lib/cn";

type Box = { x: number; y: number; w: number; h: number };

export function DefectPhoto({
  url,
  width,
  height,
  rotation,
  relief,
  opacity,
  defects,
  selectedId,
  onPlace,
  onChange,
  onSelect,
}: {
  url: string;
  width: number;
  height: number;
  rotation: number;
  relief: string | null;
  opacity: number;
  defects: Defect[];
  selectedId: string | null;
  onPlace: (x: number, y: number) => void;
  onChange: (id: string, box: Box) => void;
  onSelect: (id: string | null) => void;
}) {
  const viewRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [view, setView] = useState({ w: 0, h: 0 });
  const zoomRef = useRef(1);
  const panRef = useRef(pan);
  const drag = useRef<
    | { kind: "none" }
    | { kind: "pinch"; dist: number; zoom: number; pan: { x: number; y: number }; points: Map<number, { x: number; y: number }> }
    | { kind: "move"; id: string; dx: number; dy: number; origin: Box }
    | { kind: "resize"; id: string; origin: Box }
    | { kind: "tap"; x: number; y: number; pointer: number }
  >({ kind: "none" });
  zoomRef.current = zoom;
  panRef.current = pan;

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const measure = () => setView({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const next = Math.min(8, Math.max(0.4, zoomRef.current * Math.exp(-event.deltaY * 0.0016)));
      zoomRef.current = next;
      setZoom(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [url]);

  useEffect(() => {
    const defect = defects.find((item) => item.id === selectedId);
    if (!defect) return;
    focus((defect.x + defect.w / 2), (defect.y + defect.h / 2));
    // Only jump the camera when the selection changes, not while the box is dragged.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  function fit() {
    return imageBox(view.w, view.h, width, height);
  }

  function focus(percentX: number, percentY: number) {
    const frame = fit();
    if (!frame.w || !view.w) return;
    const z = 2.6;
    const px = frame.x + (percentX / 100) * frame.w;
    const py = frame.y + (percentY / 100) * frame.h;
    const next = { x: -(px - view.w / 2) * z, y: -(py - view.h / 2) * z };
    zoomRef.current = z;
    panRef.current = next;
    setZoom(z);
    setPan(next);
  }

  function toPercent(clientX: number, clientY: number) {
    const rect = viewRef.current?.getBoundingClientRect();
    const frame = fit();
    if (!rect || !frame.w || !frame.h) return null;
    const vx = clientX - rect.left;
    const vy = clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const ux = (vx - cx - panRef.current.x) / zoomRef.current + cx;
    const uy = (vy - cy - panRef.current.y) / zoomRef.current + cy;
    const rad = (-rotation * Math.PI) / 180;
    const dx = ux - cx;
    const dy = uy - cy;
    const px = dx * Math.cos(rad) - dy * Math.sin(rad) + cx;
    const py = dx * Math.sin(rad) + dy * Math.cos(rad) + cy;
    return { x: ((px - frame.x) / frame.w) * 100, y: ((py - frame.y) / frame.h) * 100 };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    const mark = target.closest("[data-defect]") as HTMLElement | null;
    const handle = target.closest("[data-resize]") as HTMLElement | null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId) === false) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const live = drag.current;
    if (live.kind === "pinch" || (live.kind === "tap" && live.pointer !== event.pointerId)) {
      const points = live.kind === "pinch" ? live.points : new Map<number, { x: number; y: number }>([[live.pointer, { x: live.x, y: live.y }]]);
      points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const [a, b] = [...points.values()];
      drag.current = {
        kind: "pinch",
        points,
        dist: a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 1,
        zoom: zoomRef.current,
        pan: panRef.current,
      };
      return;
    }
    if (handle && mark) {
      const id = mark.dataset.defect ?? "";
      const defect = defects.find((item) => item.id === id);
      if (!defect) return;
      event.stopPropagation();
      onSelect(id);
      drag.current = { kind: "resize", id, origin: defect };
      return;
    }
    if (mark) {
      const id = mark.dataset.defect ?? "";
      const defect = defects.find((item) => item.id === id);
      const at = toPercent(event.clientX, event.clientY);
      if (!defect || !at) return;
      event.stopPropagation();
      onSelect(id);
      drag.current = { kind: "move", id, dx: at.x - defect.x, dy: at.y - defect.y, origin: defect };
      return;
    }
    drag.current = { kind: "tap", x: event.clientX, y: event.clientY, pointer: event.pointerId };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const live = drag.current;
    if (live.kind === "pinch") {
      live.points.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (live.points.size < 2 || !live.dist) return;
      const [a, b] = [...live.points.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const next = Math.min(8, Math.max(0.4, live.zoom * (dist / live.dist)));
      zoomRef.current = next;
      setZoom(next);
      return;
    }
    if (live.kind === "resize") {
      const at = toPercent(event.clientX, event.clientY);
      if (!at) return;
      onChange(live.id, clampBox(live.origin.x, live.origin.y, at.x - live.origin.x, at.y - live.origin.y));
      return;
    }
    if (live.kind === "move") {
      const at = toPercent(event.clientX, event.clientY);
      if (!at) return;
      onChange(live.id, clampBox(at.x - live.dx, at.y - live.dy, live.origin.w, live.origin.h));
      return;
    }
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const live = drag.current;
    if (live.kind === "pinch") {
      live.points.delete(event.pointerId);
      if (live.points.size < 2) drag.current = { kind: "none" };
      return;
    }
    if (live.kind === "tap") {
      const moved = Math.hypot(event.clientX - live.x, event.clientY - live.y);
      const at = toPercent(event.clientX, event.clientY);
      drag.current = { kind: "none" };
      if (moved < 8 && at && at.x >= 0 && at.y >= 0 && at.x <= 100 && at.y <= 100) onPlace(at.x, at.y);
      return;
    }
    drag.current = { kind: "none" };
  }

  const frame = fit();

  return (
    <div
      ref={viewRef}
      className="relative h-80 overflow-hidden rounded-xl border border-border bg-bg"
      style={{ touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        className="absolute inset-0"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "center center" }}
      >
        <div className="absolute inset-0" style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "center center" }}>
          <img src={url} alt="" draggable={false} className="h-full w-full object-contain" />
          {relief && opacity > 0 ? (
            <img
              src={relief}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              style={{ opacity, mixBlendMode: "overlay" }}
            />
          ) : null}
          <div className="absolute" style={{ left: frame.x, top: frame.y, width: frame.w, height: frame.h }}>
            {defects.map((defect) => (
              <div
                key={defect.id}
                data-defect={defect.id}
                className={cn(
                  "absolute border-2 bg-primary/20",
                  defect.id === selectedId ? "border-primary" : "border-warn",
                )}
                style={{ left: `${defect.x}%`, top: `${defect.y}%`, width: `${defect.w}%`, height: `${defect.h}%` }}
              >
                <span
                  data-resize="true"
                  aria-label="Resize mark"
                  className="absolute -right-2 -bottom-2 size-6 rounded-sm border-2 border-bg bg-primary"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-bg/80 px-2 py-1 text-xs text-muted">
        Tap a flaw. Drag the box, pull the corner to resize.
      </p>
    </div>
  );
}

function imageBox(viewW: number, viewH: number, naturalW: number, naturalH: number) {
  if (!viewW || !viewH || !naturalW || !naturalH) return { x: 0, y: 0, w: 0, h: 0 };
  const scale = Math.min(viewW / naturalW, viewH / naturalH);
  const w = naturalW * scale;
  const h = naturalH * scale;
  return { x: (viewW - w) / 2, y: (viewH - h) / 2, w, h };
}
