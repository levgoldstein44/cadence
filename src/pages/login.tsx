import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { session, isLoading } = useAuth();

  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const title = useMemo(() => (mode === "sign-in" ? "Welcome back" : "Create your account"), [mode]);

  useEffect(() => {
    if (isLoading) return;
    if (session) setLocation("/");
  }, [isLoading, session, setLocation]);

  if (!isLoading && session) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const supabase = createClient();

    try {
      if (mode === "sign-in") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.session) throw new Error("Signed in but no session returned.");
        toast({ title: "Signed in", description: "Welcome back." });
        setLocation("/");
        return;
      }

      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;

      toast({
        title: "Account created",
        description: data.session
          ? "You’re signed in."
          : "Check your email to confirm your account, then sign in.",
      });

      if (data.session) setLocation("/");
      else setMode("sign-in");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Auth error:", err);
      toast({ title: "Auth error", description: message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader>
            <CardTitle className="text-2xl font-serif">{title}</CardTitle>
            <CardDescription>
              {mode === "sign-in"
                ? "Sign in to access your connections."
                : "Sign up to start tracking your networking cadence."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-border/50"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  data-testid="login-email"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-background border-border/50"
                  placeholder="••••••••"
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                  data-testid="login-password"
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting || isLoading}>
                {submitting ? "Please wait..." : mode === "sign-in" ? "Sign in" : "Sign up"}
              </Button>

              <div className="text-sm text-card-foreground/60">
                {mode === "sign-in" ? (
                  <button
                    type="button"
                    className="text-primary hover:text-primary/80 font-medium"
                    onClick={() => setMode("sign-up")}
                    data-testid="go-sign-up"
                  >
                    Need an account? Sign up
                  </button>
                ) : (
                  <button
                    type="button"
                    className="text-primary hover:text-primary/80 font-medium"
                    onClick={() => setMode("sign-in")}
                    data-testid="go-sign-in"
                  >
                    Already have an account? Sign in
                  </button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

