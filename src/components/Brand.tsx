import { useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

/**
 * O dado do carregamento. Todo dado da tela gira no mesmo compasso: ao trocar de tela
 * ele continua de onde estava, sem recomeçar nem pular.
 */
function Dice() {
  const [delay] = useState(() =>
    typeof performance === "undefined"
      ? undefined
      : `-${Math.round(performance.now() % DICE_TURN_MS)}ms`,
  );
  return (
    <span
      className="dice-stage"
      style={{ "--dice-delay": delay } as CSSProperties}
      suppressHydrationWarning
    >
      <span className="dice-halo" aria-hidden />
      <img
        src="/emoji/1f3b2.webp"
        alt=""
        aria-hidden
        width={72}
        height={72}
        draggable={false}
        className="dice-spin"
      />
    </span>
  );
}
const DICE_TURN_MS = 1800;

/** Carregamento do app: só o dado, parado bem no centro da tela, girando no lugar. */
export function DiceLoader() {
  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center dice-screen"
      role="status"
      aria-label="Carregando"
      aria-busy="true"
      data-testid="dice-loader"
    >
      <Dice />
    </div>
  );
}

/** Tela cheia de abertura do robô: o mesmo dado no centro, com o aviso logo abaixo. */
export function BrandLoader() {
  return (
    <div
      className="fixed inset-0 z-[90] grid animate-fade place-items-center dice-screen"
      role="status"
      aria-label="Abrindo o robô"
      data-testid="robot-loader"
    >
      <Dice />
      <p className="absolute left-0 right-0 top-[calc(50%+68px)] text-center text-xs tracking-[0.25em] text-muted-foreground">
        CONECTANDO À MESA
        <span className="dice-dots" aria-hidden>
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </p>
    </div>
  );
}

/** Barra de carregamento única do app: cores correndo sem parar, num movimento só. */
export function LoadingBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative h-1.5 overflow-hidden rounded-full bg-foreground/[0.07] shadow-[inset_0_1px_1px_oklch(0_0_0/40%)]",
        className,
      )}
      aria-hidden
    >
      <div className="absolute inset-0 animate-flow rounded-full opacity-90 shadow-[0_0_12px_oklch(0.75_0.12_250/45%)]" />
    </div>
  );
}

export function ResponsibleFooter({ className }: { className?: string }) {
  return (
    <p className={cn("text-center text-xs leading-relaxed text-muted-foreground", className)}>
      Jogue com responsabilidade · Proibido para menores de 18 anos
    </p>
  );
}
