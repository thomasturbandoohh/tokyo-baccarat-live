/** O mapa do histórico guarda só as últimas entradas: a mais nova empurra a mais antiga para fora. */
export const MAP_SIZE = 20;

/** Recebe os sinais do mais novo para o mais antigo e devolve os do mapa, do mais antigo para o mais novo. */
export function mapEntries<T>(newestFirst: readonly T[], size = MAP_SIZE): T[] {
  return newestFirst.slice(0, size).reverse();
}
