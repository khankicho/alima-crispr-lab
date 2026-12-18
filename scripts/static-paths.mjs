// On Windows the Next export may put route segments in nested directories.
// The router requests these same static payloads with dot-separated names.
import { readdirSync, copyFileSync, existsSync } from "node:fs";
import { join, sep } from "node:path";

for (const filename of readdirSync("out", { recursive: true })) {
  if (!filename.endsWith(sep + "__PAGE__.txt")) continue;
  const parts = filename.split(sep);
  const start = parts.findIndex((p) => p.startsWith("__next."));
  if (start < 0) continue;
  const target = join("out", ...parts.slice(0, start), parts.slice(start).join("."));
  if (!existsSync(target)) copyFileSync(join("out", filename), target);
}
