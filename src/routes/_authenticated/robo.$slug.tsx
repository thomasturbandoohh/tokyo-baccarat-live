import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { ResponsibleFooter } from "@/components/Brand";
import { RobotCard } from "@/components/robot/RobotCard";
import { SessionStats } from "@/components/robot/SessionStats";
import { TableBars } from "@/components/robot/TableBars";
import { useServerNow } from "@/hooks/use-clock";
import { useLiveTopic, useSession } from "@/hooks/use-session";
import { getBackend, type Signal } from "@/lib/backend";
import { clearChosenRobot, setChosenRobot } from "@/lib/chosen-robot";
import { startOfToday } from "@/lib/history";
import { isWin } from "@/lib/robot/engine";
import { pageHead } from "@/lib/head";
import { showPopup } from "@/lib/popups";
import { phaseOf } from "@/lib/robot/phase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/robo/$slug")({
  head: () => pageHead("Robô", "Sinais ao vivo do robô.", { noindex: true }),
  component: Dashboard,
});

const SIDE_TEXT = { player: "PLAYER", banker: "BANKER" } as const;

/** Popup do resultado quando o sinal aberto muda de estado. */
function announce(signal: Signal): void {
  const side = SIDE_TEXT[signal.side];
  const base = { side: signal.side } as const;
  switch (signal.status) {
    case "win":
      return showPopup({
        ...base,
        emoji: "✅",
        title: "GREEN DE PRIMEIRA",
        description: `Entrada no ${side} bateu`,
        tone: "win",
      });
    case "win_g1":
      return showPopup({
        ...base,
        emoji: "🔥",
        title: "GREEN NO GALE",
        description: `O gale no ${side} bateu`,
        tone: "win",
      });
    case "win_tie":
      return showPopup({
        emoji: "🟡",
        title: "GREEN NO EMPATE",
        description: "A proteção do empate pagou",
        tone: "tie",
      });
    case "g1":
      return showPopup({
        ...base,
        emoji: "⚠️",
        title: "FAÇA O GALE",
        description: `Não bateu de primeira. Entre de novo no ${side}`,
        tone: "gale",
      });
    case "loss":
      return showPopup({
        ...base,
        emoji: "❌",
        title: "RED",
        description: "A entrada não bateu",
        tone: "loss",
      });
    default:
      return;
  }
}

function sessionStats(signals: Signal[]) {
  const closed = signals.filter((s) => s.status !== "pending" && s.status !== "g1");
  let greens = 0;
  let reds = 0;
  for (const s of closed) {
    if (isWin(s.status)) greens += 1;
    else if (s.status === "loss") reds += 1;
  }
  let streak = 0;
  for (const s of closed) {
    if (isWin(s.status)) streak += 1;
    else break;
  }
  return { greens, reds, streak };
}

function Dashboard() {
  const { slug } = Route.useParams();
  const now = useServerNow(1000);
  const { settings } = useSession();

  const robots = useQuery({
    queryKey: ["robots"],
    queryFn: () => getBackend().listRobots(),
    refetchInterval: 30_000,
  });
  const table = useQuery({
    queryKey: ["table", slug],
    queryFn: () => getBackend().getTableState(slug),
    refetchInterval: 4000,
  });
  const signal = useQuery({
    queryKey: ["signal", slug],
    queryFn: () => getBackend().getLatestSignal(slug),
    refetchInterval: 1500,
  });
  // Placar do dia: recomeça sozinho à meia-noite (a chave muda com o dia).
  const today = startOfToday(now);
  const history = useQuery({
    queryKey: ["signals-history", slug, today],
    queryFn: () => getBackend().listSignals(slug, 1000, new Date(today).toISOString()),
    refetchInterval: 8000,
  });
  useLiveTopic("robots", ["robots"]);
  useLiveTopic("table", ["table", slug]);
  useLiveTopic("signals", ["signal", slug]);
  useLiveTopic("signals", ["signals-history", slug, today]);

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
    if (loadedOnce.current && current && current.status === "pending" && prev?.id !== current.id) {
      setArrival({ id: current.id, at: nowRef.current });
    }
    loadedOnce.current = true;
    if (prev && current && prev.id === current.id && prev.status !== current.status)
      announce(current);
  }, [current, signal.isSuccess]);

  const robot = robots.data?.find((r) => r.slug === slug);
  const known = robots.isSuccess ? !!robot : null;
  useEffect(() => {
    if (known === true) setChosenRobot(slug);
    if (known === false) clearChosenRobot();
  }, [known, slug]);
  const loading = robots.isPending || table.isPending || signal.isPending;

  const stats = useMemo(() => sessionStats(history.data ?? []), [history.data]);

  if (robots.isSuccess && !robot) {
    return (
      <div className="glass mt-10 rounded-3xl p-8 text-center">
        <h1 className="text-xl font-bold">Robô não encontrado</h1>
        <Link
          to="/robos"
          className="mt-4 inline-block text-sm text-player underline underline-offset-4"
        >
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
  const online = phase !== "off" && phase !== "disconnected" && !settings?.maintenance;
  const t = table.data;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col">
      <header className="flex animate-rise flex-col items-center gap-3">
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

      <div className="flex flex-col pb-6 pt-5">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="skeleton h-16" />
            <div className="skeleton h-40" />
            <div className="skeleton h-72" />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Placar da sessão no topo, logo abaixo do nome do robô. */}
            <div className="animate-rise" style={{ "--i": 0 } as React.CSSProperties}>
              <SessionStats greens={stats.greens} reds={stats.reds} streak={stats.streak} />
            </div>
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
              <RobotCard
                phase={phase}
                signal={current}
                now={now}
                maintenance={!!settings?.maintenance}
              />
            </div>
          </div>
        )}
      </div>
      <ResponsibleFooter />
    </div>
  );
}
