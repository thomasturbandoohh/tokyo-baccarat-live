import { Link, useRouterState } from "@tanstack/react-router";
import { Bot, History, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { LoadingBar, ResponsibleFooter } from "@/components/Brand";
import { Emoji } from "@/components/Emoji";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/robos", label: "Robôs", icon: Bot },
  { to: "/historico", label: "Histórico", icon: History },
  { to: "/perfil", label: "Perfil", icon: UserRound },
] as const;

export function BottomNav() {
  // "Robôs" continua aceso dentro do dashboard do robô escolhido.
  const inRobot = useRouterState({ select: (st) => st.location.pathname.startsWith("/robo/") });
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {/* Barra compacta: só o ícone; o item ativo cresce e mostra o nome. */}
      <div className="glass flex items-center gap-1 rounded-full p-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} aria-label={label} className="press rounded-full">
            {({ isActive }) => {
              const on = isActive || (to === "/robos" && inRobot);
              return (
                <span
                  className={cn(
                    "flex h-10 items-center rounded-full px-3 text-[12px] font-semibold transition-[background-color,color,padding] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                    on
                      ? "bg-foreground/10 pr-4 text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  <span
                    className={cn(
                      "overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                      on ? "ml-1.5 max-w-24 opacity-100" : "ml-0 max-w-0 opacity-0",
                    )}
                  >
                    {label}
                  </span>
                </span>
              );
            }}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Tela inteira com um card central: pendente, manutenção, acesso encerrado. */
export function StatusScreen({
  emoji,
  title,
  children,
  action,
}: {
  emoji: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-5 py-10">
      <section
        className="glass w-full max-w-sm animate-rise rounded-3xl px-6 py-8 text-center"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        <Emoji char={emoji} size={64} />
        <h1 className="mt-5 text-xl font-bold">{title}</h1>
        <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
        {action && <div className="mt-6">{action}</div>}
      </section>
      <ResponsibleFooter />
    </div>
  );
}

export function SignOutButton() {
  const { signOut } = useSession();
  return (
    <Button variant="glass" size="xl" className="w-full" onClick={() => void signOut()}>
      Sair
    </Button>
  );
}

export function AppSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-md space-y-4 px-5 pt-10"
      aria-busy="true"
      aria-label="Carregando"
    >
      <LoadingBar className="mx-auto w-28" />
      <div className="skeleton h-7 w-40" />
      <div className="skeleton h-44 w-full" />
      <div className="skeleton h-60 w-full" />
    </div>
  );
}
