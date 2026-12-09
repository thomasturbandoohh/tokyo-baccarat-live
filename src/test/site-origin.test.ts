import { describe, expect, it } from "vitest";

import { publicSiteOrigin } from "@/lib/backend/site-origin";

describe("endereço do site para o agendador", () => {
  it("aceita o endereço publicado", () => {
    expect(publicSiteOrigin("https://bacbotokyo.vercel.app")).toBe("https://bacbotokyo.vercel.app");
    expect(publicSiteOrigin("https://bacbo-tokyo.lovable.app")).toBe("https://bacbo-tokyo.lovable.app");
  });

  it("nunca usa a pré-visualização nem o computador local", () => {
    expect(publicSiteOrigin("https://id-preview--cb133e95.lovable.app")).toBeNull();
    expect(publicSiteOrigin("https://abc.lovableproject.com")).toBeNull();
    expect(publicSiteOrigin("http://localhost:8080")).toBeNull();
  });
});
