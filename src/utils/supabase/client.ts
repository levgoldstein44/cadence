import { createClient as createSupabaseClient } from "@supabase/supabase-js";

declare global {
  // eslint-disable-next-line no-var
  var __cadence_supabase_browser_client__:
    | ReturnType<typeof createSupabaseClient>
    | undefined;
}

function getRequiredEnv(name: string): string {
  const env = import.meta.env as ImportMetaEnv &
    Record<string, string | undefined>;
  const value = env[name];
  if (!value) throw new Error(`${name} is required but was not provided.`);
  return value;
}

export function createClient() {
  if (globalThis.__cadence_supabase_browser_client__) {
    return globalThis.__cadence_supabase_browser_client__;
  }

  globalThis.__cadence_supabase_browser_client__ = createSupabaseClient(
    getRequiredEnv("VITE_SUPABASE_URL"),
    getRequiredEnv("VITE_SUPABASE_ANON_KEY"),
  );

  return globalThis.__cadence_supabase_browser_client__;
}
