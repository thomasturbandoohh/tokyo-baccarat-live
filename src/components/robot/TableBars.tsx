import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Número que desliza suavemente até o novo valor. */
function useSmooth(target: number, ms = 1400): number {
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
  // Mesmas cores do tema (--player, --banker, --tie) em vez de hex soltos.
  player: {
    water: "bg-linear-to-t from-player-deep to-player",
    wave: "text-[color-mix(in_oklab,var(--player)_55%,white)]",
    glow: "bg-player/40",
  },
  banker: {
    water: "bg-linear-to-t from-banker-deep to-banker",
    wave: "text-[color-mix(in_oklab,var(--banker)_55%,white)]",
    glow: "bg-banker/35",
  },
  tie: {
    water: "bg-linear-to-t from-tie-deep to-tie",
    wave: "text-[color-mix(in_oklab,var(--tie)_60%,white)]",
    glow: "bg-tie/35",
  },
};

const WAVE =
  "M0 12 Q75 0 150 12 T300 12 T450 12 T600 12 T750 12 T900 12 T1050 12 T1200 12 V24 H0 Z";

/** Onda com blur suave (efeito cloudy) na superfície. */
function Water({ tone, level, speed }: { tone: Tone; level: number; speed: number }) {
  const t = TONE[tone];
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 bottom-0 transition-[height] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{ height: `${level}%` }}
    >
      <div className={cn("absolute inset-x-0 -top-6 h-10 blur-xl opacity-70", t.glow)} />
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className={cn(
          "absolute bottom-[calc(100%-1px)] left-0 h-5 w-[200%] animate-wave-back opacity-35",
          t.wave,
        )}
        style={{ "--wave": `${speed * 1.55}s` } as React.CSSProperties}
      >
        <path d={WAVE} fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className={cn(
          "absolute bottom-[calc(100%-1px)] left-0 h-3 w-[200%] animate-wave opacity-70",
          t.wave,
        )}
        style={{ "--wave": `${speed}s` } as React.CSSProperties}
      >
        <path d={WAVE} fill="currentColor" />
      </svg>
      <div className={cn("absolute inset-0", t.water)} />
      <div className="absolute inset-x-0 top-0 h-8 bg-linear-to-b from-white/10 to-transparent" />
    </div>
  );
}

const IDLE = 22;
const NUMBER =
  "transition-[opacity,filter,transform] duration-600 ease-out will-change-[opacity,filter]";
const NUMBER_ON = "opacity-100 blur-0 translate-y-0 delay-[700ms]";
const NUMBER_OFF = "opacity-0 blur-md translate-y-2 delay-0";

function Side({
  label,
  pct,
  side,
  reveal,
  dimmed,
}: {
  label: string;
  pct: number;
  side: "player" | "banker";
  reveal: boolean;
  dimmed: boolean;
}) {
  const shown = useSmooth(reveal ? pct : 0);
  const player = side === "player";
  const level = reveal ? Math.max(28, Math.min(82, 22 + pct * 0.85)) : IDLE;
  return (
    <div
      data-testid={`mesa-${side}`}
      className={cn(
        "relative h-40 flex-1 overflow-hidden rounded-[1.35rem] transition-[opacity,filter] duration-500 sm:h-48",
        player
          ? "bg-[color-mix(in_oklab,var(--player-deep)_70%,black)]"
          : "bg-[color-mix(in_oklab,var(--banker-deep)_70%,black)]",
        "shadow-[inset_0_1px_0_0_oklch(1_0_0/14%),0_8px_24px_oklch(0_0_0/35%)]",
        dimmed && "opacity-50 saturate-60",
      )}
    >
      <div
        className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-white/8 to-transparent"
        aria-hidden
      />
      <Water tone={side} level={level} speed={player ? 8 : 9.5} />
      <div
        className={cn(
          "absolute inset-y-0 flex w-[calc(100%-2.75rem)] flex-col items-center justify-center text-center sm:w-[calc(100%-4rem)]",
          player ? "left-0" : "right-0",
        )}
      >
        <div
          className={cn("flex flex-col items-center", NUMBER, reveal ? NUMBER_ON : NUMBER_OFF)}
          aria-hidden={!reveal}
        >
          <span className="font-display text-3xl font-extrabold leading-none tabular-nums text-white drop-shadow-lg min-[380px]:text-4xl sm:text-5xl">
            {shown}%
          </span>
        </div>
      </div>
      <span
        className={cn(
          "absolute bottom-3.5 w-[calc(100%-2.75rem)] text-center text-[11px] font-bold tracking-[0.2em] text-white/95 drop-shadow sm:w-[calc(100%-4rem)]",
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
  reveal?: boolean;
  pick?: "player" | "banker" | null;
  muted?: boolean;
}) {
  const on = reveal && !muted;
  const tieShown = useSmooth(on ? tie : 0);
  const tieLevel = on ? Math.max(26, Math.min(80, 20 + tie * 2.4)) : IDLE + 4;
  return (
    <section
      aria-label="Resultados recentes da mesa"
      data-reveal={on}
      className={cn(
        "relative flex items-center gap-2 transition-[opacity,filter] duration-500",
        muted && "opacity-50 saturate-50",
      )}
    >
      <Side
        label="PLAYER"
        pct={player}
        side="player"
        reveal={on}
        dimmed={on && pick === "banker"}
      />
      <Side
        label="BANKER"
        pct={banker}
        side="banker"
        reveal={on}
        dimmed={on && pick === "player"}
      />
      <div className="absolute left-1/2 top-1/2 z-10 size-[5.25rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-background p-[4px] min-[380px]:size-[6.25rem] sm:size-32 shadow-[0_6px_28px_oklch(0_0_0/45%)]">
        <div className="relative flex size-full flex-col items-center justify-center overflow-hidden rounded-full border-[3px] border-[color-mix(in_oklab,var(--tie-deep)_30%,black)] bg-linear-to-b from-tie-deep to-[color-mix(in_oklab,var(--tie-deep)_70%,black)]">
          <Water tone="tie" level={tieLevel} speed={7} />
          <span
            className={cn(
              "relative font-display text-xl font-extrabold leading-none tabular-nums text-white drop-shadow-md min-[380px]:text-2xl sm:text-3xl",
              NUMBER,
              on ? NUMBER_ON : cn(NUMBER_OFF, "h-0"),
            )}
            aria-hidden={!on}
          >
            {tieShown}%
          </span>
          <span className="relative mt-0.5 text-[10px] font-bold tracking-[0.22em] text-white drop-shadow">
            EMPATE
          </span>
        </div>
      </div>
    </section>
  );
}
