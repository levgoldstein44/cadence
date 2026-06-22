import React, { useEffect, useMemo, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon, Coffee } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { normalizeLinkedInProfileUrl } from "@/lib/linkedinUrl";
import { LogMeetingEntryModes } from "@/components/log-meeting/LogMeetingEntryModes";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

function mergeInsightsAfterChatLog(prev: unknown, bond: number | undefined): Record<string, unknown> {
  const base =
    prev && typeof prev === "object" && !Array.isArray(prev)
      ? { ...(prev as Record<string, unknown>) }
      : {};
  const prevCount =
    typeof base.chat_log_count === "number" && base.chat_log_count >= 1
      ? Math.floor(Number(base.chat_log_count))
      : 1;
  base.chat_log_count = Math.min(500, prevCount + 1);
  if (bond !== undefined && bond >= 1 && bond <= 10) {
    base.user_bond_rating = bond;
  } else {
    delete base.user_bond_rating;
  }
  return base;
}

const logMeetingExistingSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  notes: z.string().min(5, { message: "Notes must be at least 5 characters." }),
  bondRating: z
    .string()
    .optional()
    .transform((s) => {
      if (s === undefined || s === "" || s === "skip") return undefined;
      const n = Number(s);
      return n >= 1 && n <= 10 ? n : undefined;
    }),
});

const newConnectionSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  company: z.string().trim().max(100).optional(),
  linkedinUrl: z
    .string()
    .trim()
    .optional()
    .transform((s) => (s === "" ? undefined : s))
    .refine((s) => s === undefined || normalizeLinkedInProfileUrl(s) !== null, {
      message: "Use a LinkedIn profile URL (e.g. https://www.linkedin.com/in/username).",
    }),
  education: z.string().trim().max(500).optional(),
  date: z.date({ required_error: "A date is required." }),
  type: z.enum(["in-person", "virtual"], { required_error: "Please select a meeting type." }),
  notes: z.string().min(5, { message: "Notes must be at least 5 characters." }),
  relationshipType: z.enum(["mentor", "peer", "advisee", "advisor", "colleague", "collaborator"], {
    required_error: "Please select a relationship type.",
  }),
  cadence: z.enum(["monthly", "quarterly", "bi-annual"], {
    required_error: "Please select a follow-up cadence.",
  }),
});

type LogMeetingExistingValues = z.infer<typeof logMeetingExistingSchema>;
type NewConnectionValues = z.infer<typeof newConnectionSchema>;

export default function AddCoffeeChat() {
  const [matchLog, paramsLog] = useRoute("/connections/:id/log");
  const existingConnectionId = matchLog ? paramsLog?.id : undefined;
  const isExistingLog = Boolean(existingConnectionId);

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  const [previewLoading, setPreviewLoading] = useState(isExistingLog);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [connectionPreview, setConnectionPreview] = useState<{ name: string; company: string } | null>(
    null,
  );

  const resolver = useMemo(
    () => zodResolver(isExistingLog ? logMeetingExistingSchema : newConnectionSchema),
    [isExistingLog],
  );

  const form = useForm<LogMeetingExistingValues | NewConnectionValues>({
    resolver,
    defaultValues: isExistingLog
      ? { notes: "", bondRating: "skip" }
      : {
          name: "",
          company: "",
          linkedinUrl: "",
          education: "",
          notes: "",
          type: "virtual",
          relationshipType: "peer",
          cadence: "quarterly",
        },
  });

  useEffect(() => {
    if (!isExistingLog || !existingConnectionId || !user) {
      setPreviewLoading(false);
      return;
    }

    const uid = user.id;
    let cancelled = false;
    const supabase = createClient();

    async function loadPreview() {
      setPreviewLoading(true);
      setPreviewError(null);
      const { data, error } = await supabase
        .from("connections")
        .select("name,company")
        .eq("id", existingConnectionId)
        .eq("user_id", uid)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error("Load connection preview:", error);
        setPreviewError(error.message);
        setConnectionPreview(null);
        setPreviewLoading(false);
        return;
      }

      if (!data) {
        setPreviewError("Connection not found.");
        setConnectionPreview(null);
        setPreviewLoading(false);
        return;
      }

      const row = data as { name?: string | null; company?: string | null };
      setConnectionPreview({
        name: String(row.name ?? ""),
        company: String(row.company ?? ""),
      });
      setPreviewLoading(false);
    }

    loadPreview();
    return () => {
      cancelled = true;
    };
  }, [isExistingLog, existingConnectionId, user]);

  async function onSubmit(values: LogMeetingExistingValues | NewConnectionValues) {
    if (!user) {
      toast({
        title: "You’re signed out",
        description: "Please sign in again.",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }

    const supabase = createClient();

    if (isExistingLog && existingConnectionId) {
      const v = values as LogMeetingExistingValues;
      const uid = user.id;

      const { data: prevRow, error: fetchErr } = await supabase
        .from("connections")
        .select("insights")
        .eq("id", existingConnectionId)
        .eq("user_id", uid)
        .maybeSingle();

      if (fetchErr) {
        console.error("Load insights:", fetchErr);
        toast({
          title: "Couldn’t save chat",
          description: fetchErr.message,
          variant: "destructive",
        });
        return;
      }

      const nextInsights = mergeInsightsAfterChatLog(prevRow?.insights, v.bondRating);

      const { error } = await supabase
        .from("connections")
        .update({
          last_meeting_date: v.date.toISOString(),
          notes: v.notes,
          insights: nextInsights,
        })
        .eq("id", existingConnectionId)
        .eq("user_id", uid);

      if (error) {
        console.error("Update error:", error);
        toast({
          title: "Couldn’t save chat",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Chat logged",
        description: connectionPreview?.name
          ? `Updated ${connectionPreview.name}’s last chat and notes.`
          : "Saved your chat notes.",
      });

      form.reset();
      setLocation(`/connections/${existingConnectionId}`);
      return;
    }

    const v = values as NewConnectionValues;
    const { error } = await supabase.from("connections").insert([
      {
        user_id: user.id,
        name: v.name,
        company: v.company?.trim() || null,
        linkedin_url: normalizeLinkedInProfileUrl(v.linkedinUrl) ?? null,
        education: v.education?.trim() || null,
        relationship_type: v.relationshipType,
        last_meeting_date: v.date.toISOString(),
        cadence: v.cadence,
        notes: v.notes,
        insights: { chat_log_count: 1 },
      },
    ]);

    if (error) {
      console.error("Insert error:", error);
      toast({
        title: "Couldn’t save record",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Connection logged",
      description: `Successfully recorded a chat with ${v.name}.`,
    });

    form.reset();
    setLocation("/connections");
  }

  const cancelHref = isExistingLog && existingConnectionId ? `/connections/${existingConnectionId}` : "/connections";

  if (isExistingLog && previewLoading) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center text-white/60">Loading…</div>
    );
  }

  if (isExistingLog && previewError) {
    return (
      <div className="max-w-2xl mx-auto py-12 space-y-4 text-center">
        <p className="text-destructive">{previewError}</p>
        <Button type="button" variant="outline" onClick={() => setLocation("/connections")}>
          Back to connections
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      key={isExistingLog ? `log-${existingConnectionId}` : "new"}
      className="max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div>
        <h1
          className={cn(
            "font-serif font-semibold text-white tracking-tight flex items-center gap-2 sm:gap-3",
            isExistingLog ? "text-2xl sm:text-3xl" : "text-3xl",
          )}
        >
          <Coffee
            className={cn("text-primary shrink-0", isExistingLog ? "w-7 h-7 sm:w-8 sm:h-8" : "w-8 h-8")}
            aria-hidden
          />
          Log Chat
        </h1>
        {!isExistingLog ? (
          <p className="text-white/60 mt-1">Record a coffee chat to maintain your cadence.</p>
        ) : connectionPreview ? (
          <p className="text-white/70 mt-1 text-sm sm:text-base">
            <span className="text-white/90 font-medium">{connectionPreview.name}</span>
            {connectionPreview.company ? (
              <>
                <span className="text-white/40 mx-1.5">·</span>
                <span className="text-white/75">{connectionPreview.company}</span>
              </>
            ) : null}
          </p>
        ) : null}
      </div>

      <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
        <div className={cn("bg-primary w-full", isExistingLog ? "h-1" : "h-2")} />
        {!isExistingLog ? (
          <CardHeader>
            <CardTitle className="text-xl font-serif">Log your chat</CardTitle>
            <CardDescription>Choose how you want to capture this conversation.</CardDescription>
          </CardHeader>
        ) : null}
        <CardContent className={isExistingLog ? "pt-5 pb-6 sm:pt-6" : undefined}>
          <LogMeetingEntryModes
            compact={isExistingLog}
            manualContent={
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className={cn(isExistingLog ? "space-y-4" : "space-y-6")}
            >
              {!isExistingLog && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Connection Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. Jane Doe"
                              className="bg-background border-border/50"
                              {...field}
                              data-testid="input-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Company</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. Google"
                              className="bg-background border-border/50"
                              {...field}
                              value={field.value ?? ""}
                              data-testid="input-company"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4 rounded-xl border border-border/40 bg-muted/10 p-4 sm:p-5">
                    <p className="text-sm font-medium text-card-foreground">Education & LinkedIn</p>
                    <FormField
                      control={form.control}
                      name="linkedinUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">LinkedIn profile (optional)</FormLabel>
                          <FormControl>
                            <Input
                              type="url"
                              inputMode="url"
                              placeholder="https://www.linkedin.com/in/…"
                              className="bg-background border-border/50"
                              {...field}
                              value={field.value ?? ""}
                              data-testid="input-linkedin"
                            />
                          </FormControl>
                          <FormDescription className="text-card-foreground/60">
                            We can’t pull LinkedIn data in the browser yet. Add their profile link, then paste school and
                            work history below (or leave blank and fill in later from their profile).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="education"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Education (optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. MBA, Stanford GSB · BS Computer Science, UCLA"
                              className="bg-background border-border/50"
                              {...field}
                              value={field.value ?? ""}
                              data-testid="input-education"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </>
              )}

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className={cn("flex flex-col", !isExistingLog ? "pt-1.5 md:col-span-1" : "")}>
                    <FormLabel className="text-card-foreground mb-1">
                      {isExistingLog ? "Date" : "Date you met"}
                    </FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full max-w-md pl-3 text-left font-normal bg-background border-border/50 text-foreground",
                              !field.value && "text-muted-foreground",
                            )}
                            data-testid="btn-date-picker"
                          >
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background text-foreground border-border/50" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          startMonth={new Date(1900, 0)}
                          endMonth={new Date()}
                          disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {isExistingLog ? (
                <FormField
                  control={form.control}
                  name="bondRating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Bond (optional)</FormLabel>
                      <Select value={field.value ?? "skip"} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger
                            className="bg-background border-border/50 text-foreground max-w-md"
                            data-testid="select-bond-rating"
                          >
                            <SelectValue placeholder="Skip" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background text-foreground border-border/50">
                          <SelectItem value="skip">Skip</SelectItem>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <SelectItem key={n} value={String(n)}>
                              {n}/10
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              {!isExistingLog && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Meeting Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger
                                className="bg-background border-border/50 text-foreground"
                                data-testid="select-type"
                              >
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-background text-foreground border-border/50">
                              <SelectItem value="in-person">In Person</SelectItem>
                              <SelectItem value="virtual">Virtual</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="relationshipType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-card-foreground">Relationship</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger
                                className="bg-background border-border/50 text-foreground"
                                data-testid="select-relationship"
                              >
                                <SelectValue placeholder="Select relationship" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-background text-foreground border-border/50">
                              <SelectItem value="mentor">Mentor</SelectItem>
                              <SelectItem value="advisee">Advisee</SelectItem>
                              <SelectItem value="peer">Peer</SelectItem>
                              <SelectItem value="advisor">Advisor</SelectItem>
                              <SelectItem value="colleague">Colleague</SelectItem>
                              <SelectItem value="collaborator">Collaborator</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="cadence"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Desired Follow-up Cadence</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger
                              className="bg-background border-border/50 text-foreground md:w-1/2"
                              data-testid="select-cadence"
                            >
                              <SelectValue placeholder="Select cadence" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-background text-foreground border-border/50">
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="bi-annual">Bi-Annually</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>How often do you want to stay in touch?</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-card-foreground">{isExistingLog ? "Notes" : "Notes & Insights"}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={
                          isExistingLog ? "What did you cover?" : "What did you discuss? Any action items?"
                        }
                        className="min-h-[120px] bg-background border-border/50 resize-y"
                        {...field}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4 pt-4 border-t border-border/30">
                <Button type="button" variant="ghost" onClick={() => setLocation(cancelHref)} data-testid="btn-cancel">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="px-8"
                  disabled={form.formState.isSubmitting}
                  data-testid="btn-submit"
                >
                  {form.formState.isSubmitting ? "Saving..." : isExistingLog ? "Save chat" : "Save Record"}
                </Button>
              </div>
            </form>
          </Form>
            }
          />
        </CardContent>
      </Card>
    </motion.div>
  );
}
