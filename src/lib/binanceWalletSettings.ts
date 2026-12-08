import { z } from "zod";

// The API documents Unix seconds. The paired CLI also emits ISO dates with a timezone.
const expiryMilliseconds = z.union([
  z.number().int().nonnegative().transform(seconds => seconds * 1000),
  z.iso.datetime({ offset: true }).transform(value => Date.parse(value)),
]);

export const walletSettingsSchema = z.object({
  devMode: z.object({ enabled: z.boolean(), expiresAt: expiryMilliseconds.nullish() }).nullish(),
});
