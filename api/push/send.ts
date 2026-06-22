import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";

type VercelRequest = {
  method?: string;
  body?: any;
};

type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: any) => void;
  setHeader: (name: string, value: string) => void;
};

function requiredEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required`);
  return v;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("content-type", "application/json");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const title = (req.body?.title as string | undefined) ?? "Cadence";
  const body = (req.body?.body as string | undefined) ?? "Test notification";
  const url = (req.body?.url as string | undefined) ?? "/";

  const supabase = createClient(
    requiredEnv("SUPABASE_URL"),
    requiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
  );

  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:admin@example.com",
    requiredEnv("VAPID_PUBLIC_KEY"),
    requiredEnv("VAPID_PRIVATE_KEY"),
  );

  const { data: rows, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, subscription");

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  const payload = JSON.stringify({ title, body, url });

  const results = await Promise.allSettled(
    (rows ?? []).map((row: any) =>
      webpush.sendNotification(row.subscription, payload).catch((err) => {
        // 410/404 indicates the subscription is gone
        const statusCode = err?.statusCode ?? err?.status ?? null;
        if (statusCode === 410 || statusCode === 404) {
          return supabase.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
        }
        throw err;
      }),
    ),
  );

  const ok = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.length - ok;

  res.status(200).json({ ok: true, sent: ok, failed });
}

