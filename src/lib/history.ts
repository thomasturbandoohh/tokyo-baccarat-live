/** O mapa do histórico guarda só as últimas entradas: a mais nova empurra a mais antiga para fora. */
export const MAP_SIZE = 20;

/** Recebe os sinais do mais novo para o mais antigo e devolve os do mapa, do mais antigo para o mais novo. */
export function mapEntries<T>(newestFirst: readonly T[], size = MAP_SIZE): T[] {
  return newestFirst.slice(0, size).reverse();
}

const SINCE_KEY = "bbt-historico-desde";

/** Momento em que o histórico deste aparelho começou: o primeiro acesso depois de entrar na conta. */
export function historySince(now = Date.now()): number {
  try {
    const saved = Number(window.localStorage.getItem(SINCE_KEY));
    if (Number.isFinite(saved) && saved > 0) return saved;
    window.localStorage.setItem(SINCE_KEY, String(now));
  } catch {
    // armazenamento bloqueado: o histórico vale só até recarregar
  }
  return now;
}

/** Ao sair da conta o histórico zera; as estatísticas do painel não dependem disto. */
export function clearHistorySince(): void {
  try {
    window.localStorage.removeItem(SINCE_KEY);
  } catch {
    // nada a limpar
  }
}

/** Só entram no histórico os sinais criados depois de `since`. */
export function sinceLogin<T extends { createdAt: string }>(signals: readonly T[], since: number): T[] {
  return signals.filter((s) => Date.parse(s.createdAt) >= since);
}

/** Meia-noite de hoje no horário do aparelho: o placar e o histórico recomeçam todo dia. */
export function startOfToday(now = Date.now()): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
