import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BroughtBy } from "@/components/brought-by";
import { ConditionScreen } from "@/components/condition-screen";
import { FrameScreen } from "@/components/frame-screen";
import { GradeScreen } from "@/components/grade-screen";
import { ReportScreen } from "@/components/report-screen";
import { UploadScreen } from "@/components/upload-screen";
import { useCardStore } from "@/lib/card-store";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const screen = useCardStore((s) => s.screen);
  const mainRef = useRef<HTMLElement>(null);
  const lastScroll = useRef(0);
  const [footerHidden, setFooterHidden] = useState(false);

  useEffect(() => {
    lastScroll.current = 0;
    setFooterHidden(false);
  }, [screen]);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const onScroll = (event: Event) => {
      const el = event.target;
      if (!(el instanceof HTMLElement) || el === root) return;
      const top = el.scrollTop;
      const delta = top - lastScroll.current;
      if (top < 12) setFooterHidden(false);
      else if (delta > 8) setFooterHidden(true);
      else if (delta < -8) setFooterHidden(false);
      lastScroll.current = top;
    };
    root.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => root.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  return (
    <main ref={mainRef} className="flex h-dvh flex-col overflow-hidden bg-bg text-fg">
      <div className="min-h-0 flex-1">
        {screen === "frame" ? (
          <FrameScreen />
        ) : screen === "condition" ? (
          <ConditionScreen />
        ) : screen === "grade" ? (
          <GradeScreen />
        ) : screen === "report" ? (
          <ReportScreen />
        ) : (
          <UploadScreen />
        )}
      </div>
      {screen === "frame" ? null : <BroughtBy hidden={footerHidden} />}
    </main>
  );
}