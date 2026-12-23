import { useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { shouldDismissSwipe } from "@/lib/chat-messages";

/** Drag a row sideways to remove it; short or mostly-vertical drags snap back. */
export function SwipeToDismiss({ children, onDismiss }: { children: ReactNode; onDismiss: () => void }) {
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const start = useRef<{ x: number; y: number; locked: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const release = () => {
    const width = box.current?.offsetWidth ?? 320;
    start.current = null;
    if (shouldDismissSwipe(dx, width)) {
      setLeaving(true);
      setDx(dx > 0 ? width : -width);
      setTimeout(onDismiss, 180);
    } else {
      setDx(0);
    }
  };

  return (
    <div ref={box} className="relative overflow-hidden rounded-2xl touch-pan-y">
      <div
        className={`absolute inset-0 rounded-2xl bg-destructive/20 flex items-center px-5 ${dx > 0 ? "justify-start" : "justify-end"}`}
        style={{ opacity: dx === 0 ? 0 : 1 }}
        aria-hidden
      >
        <Trash2 className="size-5 text-destructive" />
      </div>
      <div
        style={{
          transform: `translateX(${dx}px)`,
          opacity: leaving ? 0 : 1,
          transition: start.current ? "none" : "transform 180ms ease-out, opacity 180ms ease-out",
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (!t || leaving) return;
          start.current = { x: t.clientX, y: t.clientY, locked: false };
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          const s = start.current;
          if (!t || !s) return;
          const moveX = t.clientX - s.x;
          const moveY = t.clientY - s.y;
          if (!s.locked) {
            if (Math.abs(moveX) < 10 || Math.abs(moveX) < Math.abs(moveY)) return;
            s.locked = true;
          }
          setDx(moveX);
        }}
        onTouchEnd={release}
        onTouchCancel={() => {
          start.current = null;
          setDx(0);
        }}
      >
        {children}
      </div>
    </div>
  );
}
