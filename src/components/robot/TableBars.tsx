import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Número que desliza suavemente até o novo valor. */
function useSmooth(target: number, ms = 1700): number {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const origin = from.current;
    if (origin === target) return;
    let frame = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      const next = origin + (target - origin) * eased;
      from.current = next;
      setValue(next);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, ms]);
  return Math.round(value);
}

type Tone = "player" | "banker" | "tie";

const TONE: Record<Tone, { water: string; wave: string; glow: string }> = {
  player: { water: "bg-linear-to-t from-player-deep to-player", wave: "text-player", glow: "bg-player/70" },
  banker: { water: "bg-linear-to-t from-banker-deep to-banker", wave: "text-banker", glow: "bg-banker/70" },
  tie: { water: "bg-linear-to-t from-tie-deep to-tie", wave: "text-tie", glow: "bg-tie/70" },
};

const WAVE = "M0 12 Q75 0 150 12 T300 12 T450 12 T600 12 T750 12 T900 12 T1050 12 T1200 12 V24 H0 Z";

/** Água com onda que sobe e desce devagar; `level` é a altura em %. */
function Water({ tone, level, speed }: { tone: Tone; level: number; speed: number }) {
  const t = TONE[tone];
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 bottom-0 transition-[height] duration-[1700ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{ height: `${level}%` }}
    >
      {/* brilho desfocado na superfície */}
      <div className={cn("absolute inset-x-0 -top-5 h-9 blur-lg", t.glow)} />
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className={cn("absolute bottom-[calc(100%-1px)] left-0 h-4 w-[200%] animate-wave-back opacity-45 blur-[2px]", t.wave)}
        style={{ "--wave": `${speed * 1.6}s` } as React.CSSProperties}
      >
        <path d={WAVE} fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className={cn("absolute bottom-[calc(100%-1px)] left-0 h-2.5 w-[200%] animate-wave", t.wave)}
        style={{ "--wave": `${speed}s` } as React.CSSProperties}
      >
        <path d={WAVE} fill="currentColor" />
      </svg>
      <div className={cn("absolute inset-0 opacity-90", t.water)} />
      <div className="absolute inset-x-0 top-0 h-8 bg-linear-to-b from-foreground/25 to-transparent" />
    </div>
  );
}

const IDLE = 15;
/** Os números só entram depois de a água subir. */
const NUMBER =
  "transition-[opacity,filter,transform] duration-700 ease-out will-change-[opacity,filter]";
const NUMBER_ON = "opacity-100 blur-0 translate-y-0 delay-[1000ms]";
const NUMBER_OFF = "opacity-0 blur-md translate-y-2 delay-0";

function Side({
  label,
  pct,
  side,
  reveal,
  picked,
  dimmed,
}: {
  label: string;
  pct: number;
  side: "player" | "banker";
  reveal: boolean;
  picked: boolean;
  dimmed: boolean;
}) {
  const shown = useSmooth(reveal ? pct : 0);
  const player = side === "player";
  const level = reveal ? Math.max(30, Math.min(86, 24 + pct * 0.9)) : IDLE;
  return (
    <div
      data-testid={`mesa-${side}`}
      className={cn(
        "relative h-44 flex-1 overflow-hidden rounded-3xl border border-foreground/12 transition-[opacity,box-shadow,filter] duration-700 sm:h-52",
        player
          ? "bg-linear-to-b from-player-deep/85 to-player-deep/35"
          : "bg-linear-to-b from-banker-deep/85 to-banker-deep/35",
        "shadow-[inset_0_1px_0_0_oklch(1_0_0/22%),inset_0_0_30px_-10px_oklch(1_0_0/18%)]",
        picked &&
          (player
            ? "shadow-[inset_0_1px_0_0_oklch(1_0_0/30%),0_0_46px_-8px_var(--player)]"
            : "shadow-[inset_0_1px_0_0_oklch(1_0_0/30%),0_0_46px_-8px_var(--banker)]"),
        dimmed && "opacity-55 saturate-75",
      )}
    >
      <div className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-foreground/12 to-transparent" aria-hidden />
      <Water tone={side} level={level} speed={player ? 7 : 8.5} />
      <div
        className={cn(
          "absolute inset-y-0 flex w-[calc(100%-3.25rem)] flex-col items-center justify-center text-center sm:w-[calc(100%-3.75rem)]",
          player ? "left-0" : "right-0",
        )}
      >
        <div className={cn("flex flex-col items-center", NUMBER, reveal ? NUMBER_ON : NUMBER_OFF)} aria-hidden={!reveal}>
          <span
            className={cn(
              "mb-1.5 rounded-full border border-foreground/30 bg-foreground/15 px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] backdrop-blur-md",
              !picked && "invisible",
            )}
          >
            APOSTE AQUI
          </span>
          <span className="font-display text-4xl font-extrabold leading-none tabular-nums drop-shadow-lg sm:text-5xl">
            {shown}%
          </span>
        </div>
      </div>
      <span
        className={cn(
          "absolute bottom-3.5 w-[calc(100%-3.25rem)] text-center text-[11px] font-bold tracking-[0.28em] text-foreground/90 drop-shadow sm:w-[calc(100%-3.75rem)]",
          player ? "left-0" : "right-0",
        )}
      >
        {label}
      </span>
    </div>
  );
}

export function TableBars({
  player,
  banker,
  tie,
  reveal = false,
  pick = null,
  muted = false,
}: {
  player: number;
  banker: number;
  tie: number;
  /** Só mostra os números enquanto a entrada está confirmada. */
  reveal?: boolean;
  pick?: "player" | "banker" | null;
  muted?: boolean;
}) {
  const on = reveal && !muted;
  const tieShown = useSmooth(on ? tie : 0);
  const tieLevel = on ? Math.max(26, Math.min(84, 22 + tie * 2.5)) : IDLE + 5;
  return (
    <section
      aria-label="Resultados recentes da mesa"
      data-reveal={on}
      className={cn("relative flex items-center gap-1.5 transition-[opacity,filter] duration-700", muted && "opacity-50 saturate-50")}
    >
      <Side label="JOGADOR" pct={player} side="player" reveal={on} picked={on && pick === "player"} dimmed={on && pick === "banker"} />
      <Side label="CASA" pct={banker} side="banker" reveal={on} picked={on && pick === "banker"} dimmed={on && pick === "player"} />
      <div className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background p-1.5 sm:size-32">
        <div className="relative flex size-full flex-col items-center justify-center overflow-hidden rounded-full border border-tie/60 bg-linear-to-b from-tie-deep to-tie-deep/50 shadow-[inset_0_2px_0_0_oklch(1_0_0/30%),inset_0_0_22px_-6px_oklch(1_0_0/30%)]">
          <Water tone="tie" level={tieLevel} speed={6} />
          <span
            className={cn(
              "relative font-display text-2xl font-extrabold leading-none tabular-nums drop-shadow-md sm:text-3xl",
              NUMBER,
              on ? NUMBER_ON : cn(NUMBER_OFF, "h-0"),
            )}
            aria-hidden={!on}
          >
            {tieShown}%
          </span>
          <span className="relative mt-1 text-[10px] font-bold tracking-[0.24em] drop-shadow">EMPATE</span>
        </div>
      </div>
    </section>
  );
}
