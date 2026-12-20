import { Emoji } from "@/components/Emoji";
import { cn } from "@/lib/utils";

/** Carregamento do app: só o dado girando, no centro da tela. */
export function DiceLoader({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex min-h-dvh items-center justify-center", className)}
      role="status"
      aria-label="Carregando"
      aria-busy="true"
      data-testid="dice-loader"
    >
      <span className="dice-stage">
        <img
          src="/emoji/1f3b2.webp"
          alt=""
          aria-hidden
          width={72}
          height={72}
          draggable={false}
          className="dice-spin"
        />
        <span className="dice-shadow" aria-hidden />
      </span>
    </div>
  );
}

/** Tela cheia de abertura do robô. */
export function BrandLoader() {
  return (
    <div
      className="fixed inset-0 z-[90] flex animate-fade items-center justify-center bg-background/95"
      role="status"
      aria-label="Abrindo o robô"
      data-testid="robot-loader"
    >
      <div className="inline-flex flex-col items-center">
        <Emoji char="🤖" size={72} />
        <p
          className="mt-7 animate-rise text-xs tracking-[0.25em] text-muted-foreground"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          CONECTANDO À MESA
        </p>
        <LoadingBar className="mt-4 w-40" />
      </div>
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
