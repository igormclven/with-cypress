"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

let cachedSecond = -1;
let cachedDate: Date | null = null;

function getBrowserNow(): Date {
  const timestamp = Date.now();
  const second = Math.floor(timestamp / 1000);
  if (cachedDate === null || second !== cachedSecond) {
    cachedSecond = second;
    cachedDate = new Date(timestamp);
  }
  return cachedDate;
}

function getServerNow(): Date | null {
  return null;
}

/**
 * Devuelve la fecha del navegador tras la hidratación y usa `fallback`
 * (calculado en el servidor) durante el render inicial.
 */
export function useClientNow(fallback: Date): Date {
  const clientNow = useSyncExternalStore(emptySubscribe, getBrowserNow, getServerNow);
  return clientNow ?? fallback;
}
