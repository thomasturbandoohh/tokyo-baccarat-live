import { useEffect, useState } from "react";

import { LoadingBar } from "@/components/Brand";
import { Emoji } from "@/components/Emoji";
import { useServerNow } from "@/hooks/use-clock";
import type { Signal } from "@/lib/backend";
import { TIMING } from "@/lib/robot/engine";
import type { Phase } from "@/lib/robot/phase";
import { cn } from "@/lib/utils";

const ANALYZING = ["Analisando a mesa…", "Analisando padrões…", "Analisando possível entrada…"];

const SIDE = {
  player: {
    color: "PLAYER",
    bet: "Aposte no Player",
    text: "text-player",
    bar: "bg-linear-to-r from-player-deep via-player to-foreground/60",
    orb: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.86_0.1_250),var(--player)_45%,var(--player-deep))]",
    glow: "var(--player)",
  },
  banker: {
    color: "BANKER",
    bet: "Aposte no Banker",
    text: "text-banker",
    bar: "bg-linear-to-r from-banker-deep via-banker to-foreground/60",
    orb: "bg-[radial-gradient(circle_at_32%_28%,oklch(0.85_0.1_25),var(--banker)_45%,var(--banker-deep))]",
    glow: "var(--banker)",
  },
} as const;

/** Barra de carregamento infinito: a mesma do app inteiro. */
function GlideBar({ className }: { className?: string }) {
  return <LoadingBar className={cn("w-full", className)} />;
}

function RotatingLine() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % ANALYZING.length), 2800);
    return () => window.clearInterval(id);
  }, []);
  return (
    <p key={i} className="animate-blur-in text-sm text-muted-foreground" aria-live="off">
      {ANALYZING[i]}
    </p>
  );
}

function Idle({
  emoji,
  title,
  children,
}: {
  emoji: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex animate-swap flex-col items-center px-6 py-9 text-center">
      <Emoji char={emoji} size={64} float />
      <h2 className="mt-5 text-balance text-[1.35rem] font-extrabold leading-tight tracking-tight">
        {title}
      </h2>
      <div className="mt-2 flex min-h-5 w-full flex-col items-center">{children}</div>
    </div>
  );
}

/** Bolinha do lado da entrada: só a bolinha com um brilho suave. */
function Orb({ side }: { side: (typeof SIDE)[keyof typeof SIDE] }) {
  return (
    <div className="relative mx-auto flex size-20 animate-orb-pop items-center justify-center">
      <span
        aria-hidden
        className="absolute inset-2 rounded-full opacity-30 blur-xl"
        style={{ background: side.glow }}
      />
      <span
        className={cn(
          "relative size-14 rounded-full shadow-[inset_0_-6px_10px_oklch(0_0_0/35%)]",
          side.orb,
        )}
      />
    </div>
  );
}

const CHIP =
  "rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap backdrop-blur-md";

/**
 * Barra de tempo local, no relógio do servidor. A escala é sempre a janela máxima de aposta,
 * então quem abre a tela no meio da janela vê o tempo que realmente sobra (antes a barra começava cheia).
 */
function BetTimer({ betUntil, barClass }: { betUntil: string; barClass: string }) {
  const now = useServerNow(200);
  const left = Date.parse(betUntil) - now;
  const fraction = Math.max(0, Math.min(1, left / TIMING.maxBet));
  const seconds = Math.max(0, Math.ceil(left / 1000));

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className={cn(CHIP, "border-foreground/15 bg-foreground/8 tabular-nums")}>
          Aposte em até {seconds}s
        </span>
        <span className={cn(CHIP, "flex items-center gap-1.5 border-tie/35 bg-tie/12 text-tie")}>
          Proteção no empate <Emoji char="🟡" size={15} />
        </span>
      </div>

      <div
        className="relative mx-auto mt-6 h-1.5 w-full max-w-36"
        role="progressbar"
        aria-label="Tempo para apostar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fraction * 100)}
      >
        <div className="absolute inset-0 overflow-hidden rounded-full bg-foreground/10">
          <div
            className={cn(
              "h-full origin-left rounded-full transition-transform duration-200 ease-linear",
              barClass,
            )}
            style={{ transform: `scaleX(${fraction})` }}
          />
        </div>
      </div>
    </>
  );
}

export function RobotCard({
  phase,
  signal,
  now,
  maintenance = false,
}: {
  phase: Phase;
  signal: Signal | null;
  now: number;
  /** Modo manutenção ligado no painel: o card avisa no lugar do sinal. */
  maintenance?: boolean;
}) {
  const side = signal ? SIDE[signal.side] : null;
  const isEntry = !maintenance && phase === "entry" && !!signal && !!side;
  const show = (p: Phase) => !maintenance && phase === p;

  // now só usado fora da entrada (phaseOf já rodou no pai); evita dependência contínua aqui
  void now;

  return (
    <section
      aria-live="polite"
      data-testid="robot-card"
      data-phase={maintenance ? "maintenance" : phase}
      className="glass relative flex min-h-[19rem] flex-col justify-center overflow-hidden rounded-[2rem]"
    >
      {maintenance && (
        <Idle emoji="🛠️" title="Em manutenção">
          <p className="text-sm text-muted-foreground">Os sinais voltam em breve.</p>
        </Idle>
      )}

      {show("off") && (
        <Idle emoji="😴" title="Robô desligado">
          {null}
        </Idle>
      )}

      {show("disconnected") && (
        <Idle emoji="📡" title="Mesa desconectada">
          {null}
        </Idle>
      )}

      {show("analyzing") && (
        <Idle emoji="🤖" title="Aguarde">
          <RotatingLine />
          <GlideBar className="mt-6 max-w-44" />
        </Idle>
      )}

      {show("entering") && (
        <Idle emoji="🎯" title="Entrando…">
          <GlideBar className="mt-6 max-w-44" />
        </Idle>
      )}

      {isEntry && signal && side && (
        <div key={`${signal.id}:${signal.gale}`} className="relative px-5 pb-7 pt-8 text-center">
          <Orb side={side} />
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.34em] text-muted-foreground">
            {signal.gale === 1 ? "G1 · Repita a entrada" : "Entrada confirmada"}
          </p>
          <p
            className={cn(
              "mt-2 font-display text-[2.9rem] font-extrabold leading-none tracking-tight",
              side.text,
            )}
            style={{ textShadow: `0 0 34px color-mix(in oklab, ${side.glow} 28%, transparent)` }}
          >
            {side.color}
          </p>

          <div className="mt-4 flex justify-center gap-2" aria-hidden>
            {[0, 1].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1 w-9 rounded-full",
                  step <= signal.gale ? "bg-foreground/80" : "bg-foreground/15",
                )}
              />
            ))}
          </div>

          <BetTimer betUntil={signal.betUntil} barClass={side.bar} />
        </div>
      )}

      {show("waiting") && (
        <Idle emoji="⏳" title="Aguardando o resultado">
          <GlideBar className="mt-6 max-w-44" />
        </Idle>
      )}
    </section>
  );
}
