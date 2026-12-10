import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { Brand, ResponsibleFooter } from "@/components/Brand";
import { RobotCard } from "@/components/robot/RobotCard";
import { TableBars } from "@/components/robot/TableBars";
import { useServerNow } from "@/hooks/use-clock";
import { useLiveTopic } from "@/hooks/use-session";
import { getBackend, type Signal } from "@/lib/backend";
import { clearChosenRobot, setChosenRobot } from "@/lib/chosen-robot";
import { pageHead } from "@/lib/head";
import { showPopup } from "@/lib/popups";
import { phaseOf } from "@/lib/robot/phase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/robo/$slug")({
  head: () => pageHead("Robô", "Sinais ao vivo do robô.", { noindex: true }),
  component: Dashboard,
});

const SIDE_TEXT = { player: "AZUL", banker: "VERMELHO" } as const;

/** Popup do resultado quando o sinal aberto muda de estado. */
function announce(signal: Signal): void {
  const side = SIDE_TEXT[signal.side];
  const base = { side: signal.side } as const;
  switch (signal.status) {
    case "win":
      return showPopup({ ...base, emoji: "✅", title: "GREEN", description: `A entrada bateu no ${side}`, tone: "win" });
    case "win_g1":
      return showPopup({ ...base, emoji: "✅", title: "GREEN no G1", description: `A entrada bateu no ${side}`, tone: "win" });
    case "win_tie":
      return showPopup({ emoji: "🟡", title: "GREEN no Empate", description: "A proteção do empate pagou", tone: "tie" });
    case "g1":
      return showPopup({
        ...base,
        emoji: "⚠️",
        title: "Faça o G1",
        description: `Não bateu de primeira. Entre de novo no ${side}`,
        tone: "gale",
      });
    case "loss":
      return showPopup({ ...base, emoji: "❌", title: "RED", description: "A entrada não bateu", tone: "loss" });
    default:
      return;
  }
}

function Dashboard() {
  const { slug } = Route.useParams();
  const now = useServerNow();

  const robots = useQuery({ queryKey: ["robots"], queryFn: () => getBackend().listRobots(), refetchInterval: 30_000 });
  const table = useQuery({
    queryKey: ["table", slug],
    queryFn: () => getBackend().getTableState(slug),
    refetchInterval: 8000,
  });
  const signal = useQuery({
    queryKey: ["signal", slug],
    queryFn: () => getBackend().getLatestSignal(slug),
    refetchInterval: 2500,
  });
  useLiveTopic("robots", ["robots"]);
  useLiveTopic("table", ["table", slug]);
  useLiveTopic("signals", ["signal", slug]);

  const current = signal.data ?? null;
  const seen = useRef<{ id: string; status: Signal["status"] } | null>(null);
  const loadedOnce = useRef(false);
  const [arrival, setArrival] = useState<{ id: string; at: number } | null>(null);
  const nowRef = useRef(now);
  nowRef.current = now;
  useEffect(() => {
    if (!signal.isSuccess) return;
    const prev = seen.current;
    seen.current = current ? { id: current.id, status: current.status } : null;
    // Sinal novo que chegou com a tela aberta: marca a hora em que apareceu aqui.
    if (loadedOnce.current && current && current.status === "pending" && prev?.id !== current.id) {
      setArrival({ id: current.id, at: nowRef.current });
    }
    loadedOnce.current = true;
    // Só avisa mudanças vistas ao vivo, nunca o que já estava fechado ao abrir a tela.
    if (prev && current && prev.id === current.id && prev.status !== current.status) announce(current);
  }, [current, signal.isSuccess]);

  const robot = robots.data?.find((r) => r.slug === slug);
  // Quem está no dashboard já escolheu: a escolha fica guardada até sair da conta.
  const known = robots.isSuccess ? !!robot : null;
  useEffect(() => {
    if (known === true) setChosenRobot(slug);
    if (known === false) clearChosenRobot();
  }, [known, slug]);
  const loading = robots.isPending || table.isPending || signal.isPending;

  if (robots.isSuccess && !robot) {
    return (
      <div className="glass mt-10 rounded-3xl p-8 text-center">
        <h1 className="text-xl font-bold">Robô não encontrado</h1>
        <Link to="/robos" className="mt-4 inline-block text-sm text-player underline underline-offset-4">
          Voltar para os robôs
        </Link>
      </div>
    );
  }

  const phase = phaseOf({
    robotEnabled: !!robot?.enabled,
    table: table.data,
    signal: current,
    now,
    seenAt: arrival && arrival.id === current?.id ? arrival.at : undefined,
  });
  const online = phase !== "off" && phase !== "disconnected";
  const t = table.data;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] w-full max-w-md flex-col">
      {/* Logo centralizada + nome do robô e status */}
      <header className="flex animate-rise flex-col items-center gap-4 pt-1">
        <Brand size="md" className="rounded-xl shadow-[0_0_28px_oklch(0.75_0.12_85/18%)]" />

        <div className="flex w-full items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold leading-tight tracking-tight">
              {robot?.name ?? "Robô"}
            </h1>
            <p className="mt-0.5 text-[11px] font-semibold tracking-[0.26em] text-muted-foreground">
              {robot?.provider.toUpperCase()}
            </p>
          </div>
          {!loading && (
            <span
              className={cn(
                "glass flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold",
                online ? "text-success" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  online ? "animate-blink bg-success" : "bg-muted-foreground",
                )}
              />
              {online ? "Ao vivo" : "Offline"}
            </span>
          )}
        </div>
      </header>

      {/* Cards um pouco mais abaixo para a logo respirar e ficar centralizada */}
      <div className="flex flex-1 flex-col justify-center pb-2 pt-10">
        {loading ? (
          <div className="space-y-4" aria-busy="true">
            <div className="skeleton h-44 sm:h-52" />
            <div className="skeleton h-64" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="animate-rise" style={{ "--i": 1 } as React.CSSProperties}>
              <TableBars
                player={t?.playerPct ?? 0}
                banker={t?.bankerPct ?? 0}
                tie={t?.tiePct ?? 0}
                reveal={phase === "entry"}
                pick={current?.side ?? null}
                muted={!online}
              />
            </div>
            <div className="animate-rise" style={{ "--i": 2 } as React.CSSProperties}>
              <RobotCard phase={phase} signal={current} now={now} />
            </div>
          </div>
        )}
      </div>
      <ResponsibleFooter />
    </div>
  );
}
