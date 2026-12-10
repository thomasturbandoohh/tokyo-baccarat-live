import { cn } from "@/lib/utils";

const DICE = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"] as const;

function DiceFace({ n }: { n: number }) {
  const face = n >= 1 && n <= 6 ? DICE[n] : "🎲";
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-md bg-black/25 text-base leading-none" aria-hidden>
      {face}
    </span>
  );
}

export function LiveRound({
  online,
  playerScore,
  bankerScore,
  playerDice,
  bankerDice,
}: {
  online: boolean;
  playerScore?: number | null;
  bankerScore?: number | null;
  playerDice?: number[] | null;
  bankerDice?: number[] | null;
}) {
  const hasScores =
    typeof playerScore === "number" &&
    typeof bankerScore === "number" &&
    (playerScore > 0 || bankerScore > 0);

  const pDice = playerDice?.length ? playerDice : null;
  const bDice = bankerDice?.length ? bankerDice : null;

  return (
    <section className="glass rounded-[1.35rem] p-3.5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm opacity-80" aria-hidden>
            📡
          </span>
          <h2 className="text-[11px] font-extrabold tracking-[0.18em] text-foreground">MESA AO VIVO</h2>
        </div>
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
            online ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
          )}
        >
          <span className={cn("size-1.5 rounded-full", online ? "animate-blink bg-success" : "bg-muted-foreground")} />
          {online ? "Ao vivo" : "Offline"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-player/25 bg-player-deep/40 px-3 py-3 text-center">
          <p className="text-[10px] font-bold tracking-[0.2em] text-player">PLAYER</p>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {pDice ? (
              pDice.slice(0, 2).map((d, i) => <DiceFace key={i} n={d} />)
            ) : (
              <>
                <DiceFace n={0} />
                <DiceFace n={0} />
              </>
            )}
            <span className="ml-1 font-display text-2xl font-extrabold tabular-nums text-white">
              {hasScores ? playerScore : "—"}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-banker/25 bg-banker-deep/40 px-3 py-3 text-center">
          <p className="text-[10px] font-bold tracking-[0.2em] text-banker">BANKER</p>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <span className="mr-1 font-display text-2xl font-extrabold tabular-nums text-white">
              {hasScores ? bankerScore : "—"}
            </span>
            {bDice ? (
              bDice.slice(0, 2).map((d, i) => <DiceFace key={i} n={d} />)
            ) : (
              <>
                <DiceFace n={0} />
                <DiceFace n={0} />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
