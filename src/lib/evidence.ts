export const TITLE_MAX_BYTES = 64;
export const NOTE_MAX_BYTES = 280;
export const REASON_MAX_BYTES = 120;

export type Evidence = { reason: string; sourcePostId: string };
export const emptyEvidence: Evidence = { reason: "", sourcePostId: "" };
export const byteLength = (text: string) => new TextEncoder().encode(text).length;

export function parseSourceId(id: string): bigint | null {
  if (!/^[1-9][0-9]{0,19}$/.test(id)) return null;
  const number = BigInt(id);
  return number <= (1n << 64n) - 1n ? number : null;
}

export function sourceLink(id: string): string | null {
  return parseSourceId(id) === null ? null : `https://x.com/i/web/status/${id}`;
}
