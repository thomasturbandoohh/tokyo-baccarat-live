import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Emoji, EmojiText } from "@/components/Emoji";
import { dismissPopup, getPopup, subscribePopups, type PopupTone } from "@/lib/popups";
import { cn } from "@/lib/utils";

const TONE: Record<PopupTone, { title: string }> = {
  win: { title: "text-success" },
  tie: { title: "text-tie" },
  gale: { title: "text-tie" },
  loss: { title: "text-banker" },
  lock: { title: "text-banker" },
  maintenance: { title: "text-tie" },
};

const ORB = {
  player:
    "bg-[radial-gradient(circle_at_32%_28%,oklch(0.86_0.1_250),var(--player)_45%,var(--player-deep))]",
  banker:
    "bg-[radial-gradient(circle_at_32%_28%,oklch(0.85_0.1_25),var(--banker)_45%,var(--banker-deep))]",
} as const;

const VISIBLE_MS = 3200;
const EXIT_MS = 320;

export function PopupHost() {
  const popup = useSyncExternalStore(subscribePopups, getPopup, () => null);
  const [leaving, setLeaving] = useState(false);
  const startY = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  useEffect(() => {
    if (!popup) return;
    setLeaving(false);
    setDragY(0);
    const out = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    const gone = window.setTimeout(() => dismissPopup(popup.id), VISIBLE_MS + EXIT_MS);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(gone);
    };
  }, [popup]);

  const tone = popup ? TONE[popup.tone] : null;

  const close = () => {
    if (!popup) return;
    setLeaving(true);
    window.setTimeout(() => dismissPopup(popup.id), EXIT_MS);
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))]"
      role="status"
      aria-live="polite"
    >
      {popup && tone && (
        <div
          key={popup.id}
          data-testid="popup"
          className={cn(
            "pointer-events-auto relative w-full max-w-[20rem] touch-none select-none",
            leaving ? "animate-popup-out" : "animate-popup-in",
          )}
          style={
            dragY
              ? { transform: `translateY(${dragY}px)`, opacity: Math.max(0.35, 1 + dragY / 120) }
              : undefined
          }
          onPointerDown={(e) => {
            startY.current = e.clientY;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (startY.current == null) return;
            const dy = e.clientY - startY.current;
            if (dy < 0) setDragY(dy);
          }}
          onPointerUp={() => {
            if (dragY < -40) close();
            else setDragY(0);
            startY.current = null;
          }}
          onPointerCancel={() => {
            setDragY(0);
            startY.current = null;
          }}
        >
          <div
            className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 px-3.5 py-2.5"
            style={{
              background: "oklch(0.16 0.012 265 / 88%)",
              backdropFilter: "blur(20px) saturate(1.3)",
              boxShadow: "0 12px 40px -12px oklch(0 0 0 / 55%), inset 0 1px 0 0 oklch(1 0 0 / 10%)",
            }}
          >
            {!leaving && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-popup-shine bg-linear-to-r from-transparent via-white/12 to-transparent"
              />
            )}
            {/* Emoji solto, sem card em volta: entra quicando e sai girando. */}
            <span
              className={cn(
                "flex shrink-0 items-center justify-center",
                leaving ? "animate-popup-emoji-out" : "animate-popup-emoji-in",
              )}
            >
              <Emoji char={popup.emoji} size={34} float={false} />
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  "font-display text-[13px] font-extrabold uppercase leading-tight tracking-wide",
                  tone.title,
                )}
              >
                {popup.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-foreground/75">
                <EmojiText text={popup.description} size={12} />
              </p>
            </div>
            {popup.side && (
              <span
                aria-hidden
                className={cn(
                  "size-6 shrink-0 rounded-full shadow-[inset_0_-4px_6px_oklch(0_0_0/30%),0_0_14px_-2px_oklch(1_0_0/20%)]",
                  ORB[popup.side],
                )}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
