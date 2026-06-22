import { registerSW } from "virtual:pwa-register";

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  registerSW({
    immediate: true,
    onNeedRefresh() {
      // Simple, deterministic behavior: reload to get the newest assets.
      // If you want a nicer UX later, we can show a toast + "Refresh" button.
      window.location.reload();
    },
  });
}

