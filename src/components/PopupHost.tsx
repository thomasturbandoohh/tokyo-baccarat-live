import { useEffect, useState, useSyncExternalStore } from "react";

import { Emoji, EmojiText } from "@/components/Emoji";
import { dismissPopup, getPopup, subscribePopups, type PopupTone } from "@/lib/popups";
import { cn } from "@/lib/utils";

const TONE: Record<PopupTone, { line: string; title: string; aura: string }> = {
  win: { line: "bg-success", title: "text-success", aura: "var(--success)" },
  tie: { line: "bg-tie", title: "text-tie", aura: "var(--tie)" },
  gale: { line: "bg-tie", title: "text-tie", aura: "var(--tie)" },
  loss: { line: "bg-banker", title: "text-banker", aura: "var(--banker)" },
  lock: { line: "bg-banker", title: "text-banker", aura: "var(--banker)" },
  maintenance: { line: "bg-tie", title: "text-tie", aura: "var(--tie)" },
};

const ORB = {
  player: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.86_0.1_250),var(--player)_45%,var(--player-deep))]",
  banker: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.85_0.1_25),var(--banker)_45%,var(--banker-deep))]",
} as const;

const VISIBLE_MS = 4000;
const EXIT_MS = 380;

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
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))]"
      role="status"
      aria-live="assertive"
    >
      {popup && tone && (
        <div
          key={popup.id}
          data-testid="popup"
          className={cn(
            "glass pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-[1.6rem]",
            leaving ? "animate-popup-out" : "animate-popup-in",
          )}
          style={{
            boxShadow: `var(--shadow-glass), 0 14px 50px -14px color-mix(in oklab, ${tone.aura} 30%, transparent)`,
          }}
        >
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-background/30" />
          <span
            aria-hidden
            className="pointer-events-none absolute -left-10 -top-10 size-32 rounded-full opacity-20 blur-2xl"
            style={{ background: tone.aura }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shine bg-linear-to-r from-transparent via-foreground/8 to-transparent blur-md"
          />
          <div className="relative flex items-center gap-3.5 px-4 py-4">
            <div className="glass flex size-14 shrink-0 items-center justify-center rounded-2xl">
              <Emoji char={popup.emoji} size={32} />
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn("font-display text-lg font-extrabold uppercase leading-tight tracking-wide", tone.title)}>
                {popup.title}
              </p>
              <p className="mt-1 text-[13.5px] leading-snug text-foreground/80">
                <EmojiText text={popup.description} size={14} />
              </p>
            </div>
            {popup.side && (
              <span
                aria-hidden
                className={cn(
                  "size-9 shrink-0 animate-orb-pop rounded-full shadow-[inset_0_-5px_8px_oklch(0_0_0/35%),0_0_18px_-2px_oklch(1_0_0/25%)]",
                  ORB[popup.side],
                )}
              />
            )}
          </div>
          <div className="relative h-[3px] w-full bg-foreground/6">
            <div
              className={cn("h-full animate-drain rounded-full", tone.line)}
              style={{ "--drain": `${VISIBLE_MS}ms` } as React.CSSProperties}
            />
            <div
              aria-hidden
              className={cn("absolute inset-0 animate-drain opacity-50 blur-[4px]", tone.line)}
              style={{ "--drain": `${VISIBLE_MS}ms` } as React.CSSProperties}
            />
          </div>
        </div>
      )}
    </div>
  );
}
