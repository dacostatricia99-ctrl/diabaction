"use client";

import { useEffect } from "react";

/** Demande au service worker de garder cette fiche pour une lecture hors ligne. */
export function SaveOffline({ path }: { path: string }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.active?.postMessage({ type: "save-page", path }))
      .catch(() => {});
  }, [path]);
  return null;
}
