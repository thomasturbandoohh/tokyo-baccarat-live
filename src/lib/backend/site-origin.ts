/**
 * Endereço que o agendador do banco consegue chamar. A pré-visualização e o computador local
 * exigem login ou não existem lá fora, então não servem: nesses casos devolve null e o banco
 * mantém o endereço público que já tinha.
 */
export function publicSiteOrigin(origin: string): string | null {
  let host: string;
  try {
    host = new URL(origin).hostname;
  } catch {
    return null;
  }
  const blocked =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.startsWith("id-preview--") ||
    host.startsWith("preview--") ||
    host.endsWith(".lovableproject.com") ||
    host.endsWith(".lovable.dev");
  return blocked ? null : origin;
}
