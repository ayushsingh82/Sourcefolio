const messages: Record<number, string> = {
  401: "X rejected the app’s bearer token. Check the server credential.",
  402: "Live X search is paused. The project needs API credits in the X Developer Console.",
  403: "This X project does not have access to recent search.",
  429: "X’s search rate limit has been reached. Retry after the limit resets.",
};

export function xSearchError(status: number): string {
  return messages[status] ?? "X search is temporarily unavailable.";
}
