import { cn } from "@/lib/utils";
import tokyoLogo from "@/assets/tokyo-logo.png";

/** Marca oficial da plataforma. */
export function Brand({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const dimensions =
    size === "lg" ? "h-16 w-52" : size === "md" ? "h-12 w-40" : "h-8 w-28";
  return (
    <div className={cn("inline-flex items-center justify-center overflow-hidden rounded-sm bg-black", dimensions, className)}>
      <img
        src={tokyoLogo}
        alt="Tokyo"
        className="h-full w-full scale-[1.02] object-cover object-[center_52%]"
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
    <p className={cn("text-center text-[11px] leading-relaxed text-muted-foreground/80", className)}>
      Jogue com responsabilidade · Proibido para menores de 18 anos
    </p>
  );
}
