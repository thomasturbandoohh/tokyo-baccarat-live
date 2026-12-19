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
        <div className="mt-4 h-1 w-32 overflow-hidden rounded-full bg-foreground/10">
          <div className="h-full w-1/3 animate-glide rounded-full bg-foreground/60" />
        </div>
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
