import { describe, expect, it } from "vitest";

import { MAP_SIZE, mapEntries, sinceLogin } from "@/lib/history";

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

  it("depois de entrar de novo na conta, o histórico começa do zero", () => {
    const login = Date.parse("2026-12-09T20:00:00Z");
    const signals = [
      { id: "novo", createdAt: "2026-12-09T20:05:00Z" },
      { id: "antigo", createdAt: "2026-12-09T19:59:00Z" },
    ];
    expect(sinceLogin(signals, login).map((s) => s.id)).toEqual(["novo"]);
    expect(sinceLogin(signals, Date.parse("2026-12-09T21:00:00Z"))).toEqual([]);
  });
});

import { startOfToday } from "@/lib/history";

describe("startOfToday", () => {
  it("volta para a meia-noite do mesmo dia", () => {
    const noon = new Date(2026, 11, 19, 15, 30).getTime();
    expect(startOfToday(noon)).toBe(new Date(2026, 11, 19, 0, 0, 0, 0).getTime());
  });
});
