import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  mockInsertConnection,
  mockSelectConnections,
  USE_MOCK,
  type Connection,
} from "@/mocks/connectionsTest";

export default function TestPage() {
  const [data, setData] = useState<Connection[]>([]);

  const handleClick = async () => {
    console.log("Button clicked");

    if (USE_MOCK) {
      const { error: insertError } = await mockInsertConnection("Test User");
      if (insertError) {
        console.error("Insert error:", insertError);
        return;
      }

      const { data, error: fetchError } = await mockSelectConnections();
      if (fetchError) {
        console.error("Fetch error:", fetchError);
        return;
      }

      setData(data);
      return;
    }

    const supabase = createClient();

    const { error: insertError } = await (supabase.from("connections") as any).insert([
      { name: "Test User" },
    ]);
    if (insertError) {
      console.error("Insert error:", insertError);
      return;
    }

    const { data, error: fetchError } = await (supabase.from("connections") as any).select("*");
    if (fetchError) {
      console.error("Fetch error:", fetchError);
      return;
    }

    setData((data ?? []) as Connection[]);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Test Supabase</h1>

      <button onClick={handleClick} style={{ zIndex: 10, position: "relative" }}>
        Click to Test {USE_MOCK ? "Mock DB" : "DB"}
      </button>

      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
