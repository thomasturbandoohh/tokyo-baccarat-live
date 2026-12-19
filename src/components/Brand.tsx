import { Emoji } from "@/components/Emoji";
import { cn } from "@/lib/utils";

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

/** Barra de carregamento única do app: trilho de vidro e brilho colorido deslizando. */
export function LoadingBar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative h-1.5 overflow-hidden rounded-full bg-foreground/[0.07] shadow-[inset_0_1px_1px_oklch(0_0_0/40%)]",
        className,
      )}
      aria-hidden
    >
      <div className="absolute inset-y-0 left-0 w-1/2 animate-glide rounded-full bg-linear-to-r from-transparent via-player to-banker shadow-[0_0_12px_oklch(0.75_0.12_250/55%)]">
        <div className="absolute inset-y-0 right-0 w-3 rounded-full bg-foreground/90 blur-[2px]" />
      </div>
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
