import { cn } from "@/lib/utils";
import tokyoLogo from "@/assets/tokyo-logo.webp";

/** Marca oficial da plataforma — só a logo, sem fundo. */
export function Brand({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  // A logo é recortada (proporção ~3:1), então a altura define o tamanho.
  const dimensions = size === "lg" ? "h-12" : size === "md" ? "h-9" : "h-6";
  return (
    <div className={cn("inline-flex items-center justify-center", dimensions, className)}>
      <img
        src={tokyoLogo}
        alt="Tokyo"
        width={640}
        height={206}
        className="h-full w-auto object-contain"
      />
    </div>
  );
}

/** Tela cheia de abertura do robô. */
export function BrandLoader() {
  return (
    <div
      className="fixed inset-0 z-[90] flex animate-fade items-center justify-center bg-background/95 backdrop-blur-xl"
      role="status"
      aria-label="Abrindo o robô"
      data-testid="robot-loader"
    >
      <div className="inline-flex flex-col items-center">
        <Brand size="lg" className="animate-rise" />
        <p
          className="mt-6 animate-rise text-xs tracking-[0.25em] text-muted-foreground"
          style={{ "--i": 1 } as React.CSSProperties}
        >
          CONECTANDO À MESA
        </p>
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
