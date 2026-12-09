import { Link, useRouterState } from "@tanstack/react-router";
import { Bot, History, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { Brand, ResponsibleFooter } from "@/components/Brand";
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
      <div className="glass grid w-full max-w-md grid-cols-3 rounded-2xl p-1.5">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={cn(
              "press flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold text-muted-foreground transition-colors",
              to === "/robos" && inRobot && "bg-foreground/8 text-foreground",
            )}
            activeProps={{ className: "bg-foreground/8 text-foreground" }}
          >
            <Icon className="size-5" aria-hidden />
            {label}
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
      <Brand size="sm" className="animate-rise" />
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
    <div className="mx-auto w-full max-w-md space-y-4 px-5 pt-10" aria-busy="true" aria-label="Carregando">
      <div className="skeleton h-7 w-40" />
      <div className="skeleton h-44 w-full" />
      <div className="skeleton h-60 w-full" />
    </div>
  );
}
