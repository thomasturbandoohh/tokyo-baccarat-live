import { describe, expect, it } from "vitest";

import { MAP_SIZE, mapEntries } from "@/lib/history";

describe("mapa do histórico", () => {
  it("mostra no máximo 20 entradas", () => {
    expect(MAP_SIZE).toBe(20);
    const newestFirst = Array.from({ length: 35 }, (_, i) => 35 - i);
    expect(mapEntries(newestFirst)).toHaveLength(20);
  });

  it("com 20 no mapa, uma entrada nova tira a mais antiga e entra no fim", () => {
    const before = mapEntries(Array.from({ length: 20 }, (_, i) => 20 - i));
    expect(before[0]).toBe(1);
    const after = mapEntries(Array.from({ length: 21 }, (_, i) => 21 - i));
    expect(after).toHaveLength(20);
    expect(after[0]).toBe(2);
    expect(after.at(-1)).toBe(21);
  });
});
