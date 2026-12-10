import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

// TanStack Start writes the public site to `dist`, while this project's
// Netlify configuration publishes `dist/client`. Copy only the completed
// public output into that publish directory, avoiding a recursive copy.
const outputDir = resolve("dist");
const publishDir = join(outputDir, "client");

mkdirSync(publishDir, { recursive: true });

for (const entry of readdirSync(outputDir)) {
  if (entry === "client") continue;
  cpSync(join(outputDir, entry), join(publishDir, entry), { recursive: true });
}
