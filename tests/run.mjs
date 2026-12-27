// Windows terminals sometimes start in "c:\" instead of "C:\", which makes
// Vitest load itself twice and fail. Start it from the folder's real path.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const real = realpathSync.native(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const root = real.replace(/^[a-z]:/, (d) => d.toUpperCase());
const cli = path.join(root, "node_modules", "vitest", "vitest.mjs");
process.exit(spawnSync(process.execPath, [cli, "run", ...process.argv.slice(2)], { cwd: root, stdio: "inherit" }).status ?? 1);
