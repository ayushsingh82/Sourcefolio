import { spawnSync } from "node:child_process";
import { BSC_CATALOG } from "../../src/lib/constant.ts";

const result = spawnSync(
  "forge",
  ["test", "--root", "contracts", "--match-contract", "BscForkTest", ...process.argv.slice(2)],
  { stdio: "inherit", env: { ...process.env, BSC_FORK_CATALOG: JSON.stringify(BSC_CATALOG) } },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
