import { useEffect, useState, useSyncExternalStore } from "react";

import { Emoji, EmojiText } from "@/components/Emoji";
import { dismissPopup, getPopup, subscribePopups, type PopupTone } from "@/lib/popups";
import { cn } from "@/lib/utils";

const TONE: Record<PopupTone, { line: string; title: string; aura: string; ring: string }> = {
  win: {
    line: "bg-success",
    title: "text-success",
    aura: "var(--success)",
    ring: "border-success/25",
  },
  tie: {
    line: "bg-tie",
    title: "text-tie",
    aura: "var(--tie)",
    ring: "border-tie/30",
  },
  gale: {
    line: "bg-tie",
    title: "text-tie",
    aura: "var(--tie)",
    ring: "border-tie/30",
  },
  loss: {
    line: "bg-banker",
    title: "text-banker",
    aura: "var(--banker)",
    ring: "border-banker/25",
  },
  lock: {
    line: "bg-banker",
    title: "text-banker",
    aura: "var(--banker)",
    ring: "border-banker/25",
  },
  maintenance: {
    line: "bg-tie",
    title: "text-tie",
    aura: "var(--tie)",
    ring: "border-tie/30",
  },
};

const ORB = {
  player: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.86_0.1_250),var(--player)_45%,var(--player-deep))]",
  banker: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.85_0.1_25),var(--banker)_45%,var(--banker-deep))]",
} as const;

const VISIBLE_MS = 4200;
const EXIT_MS = 420;

export function PopupHost() {
  const popup = useSyncExternalStore(subscribePopups, getPopup, () => null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!popup) return;
    setLeaving(false);
    const out = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    const gone = window.setTimeout(() => dismissPopup(popup.id), VISIBLE_MS + EXIT_MS);
    return () => {
      window.clearTimeout(out);
      window.clearTimeout(gone);
    };
  }, [popup]);

  const tone = popup ? TONE[popup.tone] : null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex justify-center px-4 pt-[max(0.85rem,env(safe-area-inset-top))]"
      role="status"
      aria-live="assertive"
    >
      {popup && tone && (
        <div
          key={popup.id}
          data-testid="popup"
          className={cn(
            "pointer-events-auto relative w-full max-w-[19rem] overflow-hidden rounded-[1.35rem] border",
            tone.ring,
            leaving ? "animate-popup-out" : "animate-popup-in",
          )}
          style={{
            background:
              "linear-gradient(165deg, oklch(1 0 0 / 8%) 0%, oklch(1 0 0 / 0%) 42%), oklch(0.16 0.014 265 / 78%)",
            backdropFilter: "blur(22px) saturate(1.45)",
            boxShadow: `0 18px 50px -16px color-mix(in oklab, ${tone.aura} 42%, transparent), inset 0 1px 0 0 oklch(1 0 0 / 14%), inset 0 -1px 0 0 oklch(0 0 0 / 30%)`,
          }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -left-10 -top-10 size-32 rounded-full opacity-30 blur-3xl"
            style={{ background: tone.aura }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-8 top-0 size-24 rounded-full opacity-15 blur-2xl"
            style={{ background: tone.aura }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-2/5 animate-shine bg-linear-to-r from-transparent via-foreground/12 to-transparent blur-md"
          />
          <div className={cn("absolute inset-x-0 top-0 h-[2px] opacity-90", tone.line)} />
          <div className="relative flex items-center gap-3 px-3.5 py-3">
            <div
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/10"
              style={{
                background: `linear-gradient(145deg, color-mix(in oklab, ${tone.aura} 22%, transparent), oklch(0.2 0.02 265 / 55%))`,
                boxShadow: `0 0 22px -6px color-mix(in oklab, ${tone.aura} 55%, transparent)`,
              }}
            >
              <Emoji char={popup.emoji} size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn("font-display text-[0.95rem] font-extrabold uppercase leading-tight tracking-wide", tone.title)}>
                {popup.title}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-foreground/85">
                <EmojiText text={popup.description} size={13} />
              </p>
            </div>
            {popup.side && (
              <span
                aria-hidden
                className={cn(
                  "size-7 shrink-0 animate-orb-pop rounded-full shadow-[inset_0_-5px_8px_oklch(0_0_0/35%),0_0_20px_-2px_oklch(1_0_0/28%)]",
                  ORB[popup.side],
                )}
              />
            )}
          </div>
          <div
            className={cn("h-[2.5px] origin-left animate-drain", tone.line)}
            style={{ "--drain": `${VISIBLE_MS}ms` } as React.CSSProperties}
            aria-hidden
          />
        </div>
      )}
    </div>
  );
}
