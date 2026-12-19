import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Emoji } from "@/components/Emoji";
import { useLiveTopic } from "@/hooks/use-session";
import { getBackend, type Signal } from "@/lib/backend";
import { getChosenRobot } from "@/lib/chosen-robot";
import { historySince, mapEntries, sinceLogin, startOfToday } from "@/lib/history";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/historico")({
  head: () => pageHead("Histórico", "Sinais enviados e seus resultados.", { noindex: true }),
  component: HistoryPage,
});

const LABEL: Record<Signal["status"], string> = {
  pending: "Em andamento",
  g1: "No G1",
  win: "GREEN",
  win_g1: "GREEN no G1",
  win_tie: "GREEN no Empate",
  loss: "RED",
};

function Bead({ signal }: { signal: Signal }) {
  const tie = signal.status === "win_tie";
  const loss = signal.status === "loss";
  const open = signal.status === "pending" || signal.status === "g1";
  const color = tie ? "tie" : signal.side === "player" ? "player" : "banker";
  return (
    <span
      title={LABEL[signal.status]}
      className={cn(
        "flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-[10px] font-extrabold leading-none",
        loss || open ? "border-2 bg-transparent" : "text-background",
        color === "player" && (loss || open ? "border-player text-player" : "bg-player"),
        color === "banker" && (loss || open ? "border-banker text-banker" : "bg-banker"),
        color === "tie" && "bg-tie",
        open && "animate-blink",
      )}
    >
      {loss ? (
        <X className="size-3.5" strokeWidth={3.5} aria-hidden />
      ) : signal.status === "win_g1" ? (
        "G1"
      ) : open ? null : (
        <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
      )}
      <span className="sr-only">{LABEL[signal.status]}</span>
    </span>
  );
}

function HistoryPage() {
  // Mostra o histórico do robô que o usuário escolheu (antes era sempre o "bacbo").
  const [slug, setSlug] = useState<string | null>(null);
  useEffect(() => setSlug(getChosenRobot() ?? "bacbo"), []);
  // Recomeça todo dia à meia-noite; a chave muda junto com o dia.
  const today = startOfToday();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["signals", slug, today],
    queryFn: () =>
      getBackend().listSignals(slug ?? "bacbo", 1000, new Date(today).toISOString()),
    enabled: slug !== null,
    refetchInterval: 15_000,
  });
  useLiveTopic("signals", ["signals", slug, today], slug !== null);

  // O histórico começa do zero a cada entrada na conta e todo dia à meia-noite.
  const [loginSince, setLoginSince] = useState<number | null>(null);
  useEffect(() => setLoginSince(historySince()), []);
  const since = loginSince === null ? null : Math.max(loginSince, today);
  const signals = since === null ? [] : sinceLogin(data ?? [], since);
  const tally = {
    win: signals.filter((s) => s.status === "win").length,
    g1: signals.filter((s) => s.status === "win_g1").length,
    tie: signals.filter((s) => s.status === "win_tie").length,
    loss: signals.filter((s) => s.status === "loss").length,
  };
  const chronological = mapEntries(signals);

  return (
    <div className="mx-auto max-w-md">
      <header className="animate-rise">
        <h1 className="text-2xl font-bold">Histórico</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Entradas de hoje · zera à meia-noite
        </p>
      </header>

      {isPending || since === null || slug === null ? (
        <div className="mt-6 space-y-4" aria-busy="true">
          <div className="skeleton h-20" />
          <div className="skeleton h-56" />
          <div className="skeleton h-40" />
        </div>
      ) : isError ? (
        <div className="glass mt-6 rounded-2xl p-6 text-center text-sm text-muted-foreground">
          Não foi possível carregar o histórico.{" "}
          <button
            type="button"
            className="text-foreground underline"
            onClick={() => void refetch()}
          >
            Tentar de novo
          </button>
        </div>
      ) : signals.length === 0 ? (
        <div className="glass mt-6 animate-rise rounded-3xl px-6 py-10 text-center">
          <Emoji char="🤖" size={56} />
          <h2 className="mt-4 text-lg font-bold">Nenhum sinal ainda</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Assim que o robô enviar a primeira entrada, ela aparece aqui com o resultado.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div
            className="grid animate-rise grid-cols-4 gap-2.5"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {[
              { n: tally.win, label: "GREEN", cls: "text-success" },
              { n: tally.g1, label: "GREEN G1", cls: "text-success/80" },
              { n: tally.tie, label: "EMPATE", cls: "text-tie" },
              { n: tally.loss, label: "RED", cls: "text-banker" },
            ].map((c) => (
              <div key={c.label} className="glass rounded-2xl px-2 py-3.5 text-center">
                <p className={cn("font-display text-2xl font-extrabold tabular-nums", c.cls)}>
                  {c.n}
                </p>
                <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-muted-foreground">
                  {c.label}
                </p>
              </div>
            ))}
          </div>

          <section
            className="glass animate-rise rounded-3xl p-5"
            style={{ "--i": 2 } as React.CSSProperties}
            aria-label="Últimas entradas"
            data-testid="mapa-sinais"
          >
            <div className="grid grid-cols-5 justify-items-center gap-3">
              {chronological.map((s) => (
                <Bead key={s.id} signal={s} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
