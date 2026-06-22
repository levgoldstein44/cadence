import { createClient } from "@supabase/supabase-js";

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

  const subscription = req.body?.subscription;
  const endpoint = subscription?.endpoint as string | undefined;
  if (!endpoint) {
    res.status(400).json({ error: "Missing subscription.endpoint" });
    return;
  }

  const supabase = createClient(
    requiredEnv("SUPABASE_URL"),
    requiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
  );

  const { error } = await supabase
    .from("push_subscriptions")
    .upsert(
      { endpoint, subscription },
      {
        onConflict: "endpoint",
      },
    );

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(200).json({ ok: true });
}

