"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during SSR and hydration, true in the browser after. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}
