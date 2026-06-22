/* eslint-disable no-restricted-globals */
/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

const PRECACHE = "cadence-precache-v1";

type WBManifestEntry = { url: string; revision?: string } | string;

function manifestUrls(entries: WBManifestEntry[]): string[] {
  return entries
    .map((e) => (typeof e === "string" ? e : e.url))
    .filter(Boolean)
    .map((u) => (u.startsWith("/") ? u : `/${u}`));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  const entries = ((self as any).__WB_MANIFEST ?? []) as WBManifestEntry[];
  const urls = manifestUrls(entries);
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      await cache.addAll(urls);
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
    })(),
  );
});

// Basic navigation fallback: prefer network, fallback to cached index.html.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Don’t interfere with API calls.
  if (url.pathname.startsWith("/api/")) return;

  // SPA navigation requests
  const isNavigation =
    req.mode === "navigate" ||
    (req.headers.get("accept")?.includes("text/html") ?? false);

  if (!isNavigation) return;

  event.respondWith(
    (async () => {
      try {
        return await fetch(req);
      } catch {
        const cache = await caches.open(PRECACHE);
        const cached = await cache.match("/index.html");
        if (cached) return cached;
        throw new Error("No cached index.html");
      }
    })(),
  );
});

// Push notifications (Web Push)
self.addEventListener("push", (event) => {
  const data = event.data?.json?.() as
    | { title?: string; body?: string; url?: string }
    | undefined;

  const title = data?.title ?? "Cadence";
  const body = data?.body ?? "You have a new notification.";
  const url = data?.url ?? "/";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data as any)?.url ?? "/";

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of allClients) {
        if ("focus" in client) {
          await client.focus();
          client.navigate(url);
          return;
        }
      }

      await self.clients.openWindow(url);
    })(),
  );
});

// Background Sync (best-effort)
// Note: iOS Safari does not support Background Sync.
self.addEventListener("sync", (event) => {
  const syncEvent = event as unknown as { tag?: string; waitUntil?: (p: Promise<any>) => void };
  if (syncEvent.tag === "cadence-sync") {
    // Placeholder hook: implement an offline queue if/when needed.
    syncEvent.waitUntil?.(Promise.resolve());
  }
});

