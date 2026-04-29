"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function TestPage() {
  const [data, setData] = useState<any[]>([]);

  const handleClick = async () => {
    console.log("Button clicked");

    const supabase = createClient();

    const { error: insertError } = await supabase
      .from("connections")
      .insert([{ name: "Test User" }]);

    if (insertError) {
      console.error("Insert error:", insertError);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("connections")
      .select("*");

    if (fetchError) {
      console.error("Fetch error:", fetchError);
      return;
    }

    setData(data);
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Test Supabase</h1>

      <button onClick={handleClick} style={{ zIndex: 10, position: "relative" }}>
        Click to Test DB
      </button>

      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}
