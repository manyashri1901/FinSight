// Runs Vitest from the folder's true path. On Windows, starting it from a path
// whose drive letter is in a different case ("e:\" for "E:\") loads Vitest
// twice, and every test file fails before running.

import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = realpathSync.native(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
);

const result = spawnSync(
  process.execPath,
  [path.join(root, "node_modules", "vitest", "vitest.mjs"), "run", ...process.argv.slice(2)],
  { cwd: root, stdio: "inherit" }
);

process.exit(result.status ?? 1);
