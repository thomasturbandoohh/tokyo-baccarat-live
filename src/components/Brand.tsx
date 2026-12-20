import { cn } from "@/lib/utils";

/** O círculo do carregamento: pequeno, discreto, girando parado no centro. */
function Ring() {
  return <span className="load-ring" aria-hidden />;
}

/** Carregamento do app: só o círculo girando no centro da tela. */
export function PageLoader() {
  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center load-screen"
      role="status"
      aria-label="Carregando"
      aria-busy="true"
      data-testid="page-loader"
    >
      <Ring />
    </div>
  );
}

/** Tela cheia de abertura do robô: o mesmo círculo no centro, com o aviso logo abaixo. */
export function BrandLoader() {
  return (
    <div
      className="fixed inset-0 z-[90] grid animate-fade place-items-center load-screen"
      role="status"
      aria-label="Abrindo o robô"
      data-testid="robot-loader"
    >
      <Ring />
      <p className="absolute left-0 right-0 top-[calc(50%+40px)] text-center text-xs tracking-[0.25em] text-muted-foreground">
        CONECTANDO À MESA
        <span className="load-dots" aria-hidden>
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
