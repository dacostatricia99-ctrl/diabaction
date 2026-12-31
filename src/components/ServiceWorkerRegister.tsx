"use client";

import { useEffect } from "react";

/** Enregistre le service worker pour le fonctionnement PWA / offline partiel. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) {
      const onLoad = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
      // La page est souvent déjà chargée quand React s'exécute : « load » ne viendrait plus.
      if (document.readyState === "complete") {
        onLoad();
        return;
      }
      window.addEventListener("load", onLoad);
      return () => window.removeEventListener("load", onLoad);
    }
  }, []);
  return null;
}
