import React, { useState } from "react";
import { motion } from "framer-motion";
import { TestTube } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { mockInsertConnection, mockSelectConnections, type Connection } from "@/mocks/connectionsTest";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function MockTestPage() {
  const [rows, setRows] = useState<Connection[]>([]);
  const [busy, setBusy] = useState(false);

  async function runMockDbCycle() {
    setBusy(true);
    try {
      await mockInsertConnection("Test User");
      const { data } = await mockSelectConnections();
      setRows(data);
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="visible">
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-serif font-semibold text-white tracking-tight flex items-center gap-3">
          <TestTube className="w-8 h-8 text-primary shrink-0" />
          DB test (mock)
        </h1>
        <p className="text-white/60 mt-1">
          In-memory connections — no Supabase. Same module as <code className="text-white/80">/test</code> when{" "}
          <code className="text-white/80">VITE_USE_MOCK=1</code>.
        </p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader>
            <CardTitle className="text-base text-card-foreground">Connections mock</CardTitle>
            <CardDescription className="text-card-foreground/50 text-sm">
              Insert a row and read back the list (browser-only).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button type="button" onClick={runMockDbCycle} disabled={busy} data-testid="mock-test-db-button">
              {busy ? "Working…" : "Insert + fetch mock rows"}
            </Button>
            <pre className="text-xs text-card-foreground/80 bg-muted/40 border border-border/40 rounded-lg p-4 overflow-x-auto">
              {rows.length === 0 ? "// Tap the button to load data" : JSON.stringify(rows, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
