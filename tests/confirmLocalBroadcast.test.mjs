import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { confirmLocalBroadcast } from "../src/lib/confirmLocalBroadcast.ts";

test("direct signing requires an affirmative desktop response", { skip: process.platform === "win32" }, async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "sourcefolio-dialog-"));
  const originalPath = process.env.PATH;
  t.after(async () => {
    process.env.PATH = originalPath;
    await rm(dir, { recursive: true, force: true });
  });
  process.env.PATH = dir;
  const mac = process.platform === "darwin";
  const dialog = join(dir, mac ? "osascript" : "zenity");
  const message = "Review basket on BSC mainnet";
  for (const approved of [false, true]) {
    const response = mac ? `echo '${approved ? "Confirm and send" : "cancel"}'` : `exit ${approved ? 0 : 1}`;
    await writeFile(dialog, `#!/bin/sh\nfor last do :; done\n[ "$last" = '${mac ? message : "--text=" + message}' ] || exit 2\n${response}\n`, { mode: 0o700 });
    assert.equal(await confirmLocalBroadcast(message), approved);
  }
  await rm(dialog);
  await assert.rejects(confirmLocalBroadcast(message));
});
