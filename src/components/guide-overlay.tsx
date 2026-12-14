import type { Guides } from "@/lib/centering";

export function GuideOverlay({ outer, inner }: { outer: Guides; inner: Guides }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <path
        fill="var(--color-primary)"
        fillOpacity={0.14}
        fillRule="evenodd"
        d={`M ${outer.left} ${outer.top} H ${outer.right} V ${outer.bottom} H ${outer.left} Z M ${inner.left} ${inner.top} H ${inner.right} V ${inner.bottom} H ${inner.left} Z`}
      />
      <rect
        x={outer.left}
        y={outer.top}
        width={outer.right - outer.left}
        height={outer.bottom - outer.top}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={1.4}
        vectorEffect="non-scaling-stroke"
      />
      <rect
        x={inner.left}
        y={inner.top}
        width={inner.right - inner.left}
        height={inner.bottom - inner.top}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={1.4}
        strokeDasharray="5 4"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
