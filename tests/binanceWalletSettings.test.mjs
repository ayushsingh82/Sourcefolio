import assert from "node:assert/strict";
import test from "node:test";
import { walletSettingsSchema } from "../src/lib/binanceWalletSettings.ts";

test("accepts the CLI timestamp and the documented Unix seconds as the same expiry", () => {
  const iso = "2026-12-15T21:48:40+05:30";
  for (const expiresAt of [iso, Date.parse(iso) / 1000]) {
    const settings = walletSettingsSchema.parse({ devMode: { enabled: true, expiresAt } });
    assert.equal(settings.devMode.expiresAt, Date.parse(iso));
  }
});

test("accepts disabled sessions and rejects malformed expiry dates", () => {
  assert.equal(walletSettingsSchema.parse({ devMode: { enabled: false, expiresAt: null } }).devMode.expiresAt, null);
  assert.equal(walletSettingsSchema.safeParse({ devMode: { enabled: true, expiresAt: "tomorrow" } }).success, false);
});
