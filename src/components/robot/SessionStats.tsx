import { Emoji } from "@/components/Emoji";
import { cn } from "@/lib/utils";

export function SessionStats({
  greens,
  reds,
  streak,
}: {
  greens: number;
  reds: number;
  streak: number;
}) {
  const total = greens + reds;
  const rate = total === 0 ? null : Math.round((greens / total) * 100);

  const cells = [
    { label: "GREENS", value: String(greens), color: "text-success", icon: "✅" },
    { label: "REDS", value: String(reds), color: "text-banker", icon: "❌" },
    { label: "ACERTO", value: rate == null ? "—" : `${rate}%`, color: "text-tie", icon: "💰" },
    { label: "SEQUÊNCIA", value: String(streak), color: "text-streak", icon: "🔥" },
  ] as const;

  return (
    <section className="glass grid grid-cols-4 gap-1 rounded-[1.25rem] px-2 py-3">
      {cells.map((c) => (
        <div key={c.label} className="flex flex-col items-center text-center">
          <Emoji char={c.icon} size={16} />
          <span
            className={cn(
              "mt-1 font-display text-lg font-extrabold tabular-nums leading-none",
              c.color,
            )}
          >
            {c.value}
          </span>
          <span className="mt-1 text-[10px] font-semibold tracking-[0.1em] text-muted-foreground">
            {c.label}
          </span>
        </div>
      ))}
    </section>
  );
}
