import React, { useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { ArrowLeft, CalendarIcon, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { normalizeLinkedInProfileUrl } from "@/lib/linkedinUrl";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const optionalEmail = z
  .string()
  .max(200)
  .optional()
  .transform((s) => (s == null || s.trim() === "" ? undefined : s.trim()))
  .refine((s) => s === undefined || z.string().email().safeParse(s).success, {
    message: "Enter a valid email or leave blank.",
  });

const editSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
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
  workEmail: optionalEmail,
  personalEmail: optionalEmail,
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((s) => (s === "" ? undefined : s)),
  relationshipType: z.enum(["mentor", "peer", "advisee", "advisor", "colleague", "collaborator"]),
  cadence: z.enum(["weekly", "monthly", "quarterly", "bi-annual"]),
  type: z.enum(["in-person", "virtual"]),
  date: z.date({ required_error: "Pick last meeting date." }),
  notes: z.string().max(100000).optional(),
});

type EditValues = z.infer<typeof editSchema>;

export default function ConnectionEdit() {
  const [, paramsLive] = useRoute("/connections/:id/edit");
  const [, paramsMock] = useRoute("/mock/connections/:id/edit");
  const personId = paramsLive?.id ?? paramsMock?.id;

  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const isMockRoute = location.startsWith("/mock");
  const { user } = useAuth();
  const { toast } = useToast();

  const profileHref = personId
    ? isMockRoute
      ? `/mock/connections/${personId}`
      : `/connections/${personId}`
    : "/connections";

  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [foundName, setFoundName] = React.useState("");

  const form = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      name: "",
      company: "",
      linkedinUrl: "",
      education: "",
      workEmail: "",
      personalEmail: "",
      phone: "",
      relationshipType: "colleague",
      cadence: "quarterly",
      type: "virtual",
      date: new Date(),
      notes: "",
    },
  });

  useEffect(() => {
    if (!user || !personId || isMockRoute) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const uid = user.id;
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("connections")
        .select("*")
        .eq("id", personId)
        .eq("user_id", uid)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        setLoadError(error.message);
        setLoading(false);
        return;
      }
      if (!data) {
        setLoadError("not-found");
        setLoading(false);
        return;
      }

      const row = data as Record<string, unknown>;
      const rawLast = row.last_meeting_date ?? row.created_at;
      let lastMeeting =
        rawLast !== undefined && rawLast !== null ? new Date(String(rawLast)) : new Date();
      if (Number.isNaN(lastMeeting.getTime())) lastMeeting = new Date();

      const cadenceStr = String(row.cadence ?? "quarterly");
      const cadenceSafe = ["weekly", "monthly", "quarterly", "bi-annual"].includes(cadenceStr)
        ? cadenceStr
        : "quarterly";

      const relRaw = String(row.relationship_type ?? "colleague");
      const relSafe = [
        "mentor",
        "peer",
        "advisee",
        "advisor",
        "colleague",
        "collaborator",
      ].includes(relRaw)
        ? relRaw
        : "colleague";

      const mt = row.type === "in-person" ? "in-person" : "virtual";
      const nm = String(row.name ?? "");

      setFoundName(nm);
      form.reset({
        name: nm,
        company: String(row.company ?? ""),
        linkedinUrl: row.linkedin_url != null ? String(row.linkedin_url) : "",
        education: row.education != null ? String(row.education) : "",
        workEmail: row.work_email != null ? String(row.work_email) : "",
        personalEmail: row.personal_email != null ? String(row.personal_email) : "",
        phone: row.phone != null ? String(row.phone) : "",
        relationshipType: relSafe as EditValues["relationshipType"],
        cadence: cadenceSafe as EditValues["cadence"],
        type: mt,
        date: lastMeeting,
        notes: String(row.notes ?? ""),
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, personId, isMockRoute, form]);

  async function onSave(values: EditValues) {
    if (!user || !personId || isMockRoute) return;

    const supabase = createClient();
    const { error } = await supabase
      .from("connections")
      .update({
        name: values.name.trim(),
        company: values.company?.trim() || null,
        linkedin_url: normalizeLinkedInProfileUrl(values.linkedinUrl) ?? null,
        education: values.education?.trim() || null,
        work_email: values.workEmail?.trim() || null,
        personal_email: values.personalEmail?.trim() || null,
        phone: values.phone?.trim() || null,
        relationship_type: values.relationshipType,
        cadence: values.cadence,
        last_meeting_date: values.date.toISOString(),
        notes: values.notes ?? "",
        type: values.type,
      })
      .eq("id", personId)
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Couldn’t save", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Saved", description: "Connection updated." });
    setLocation(profileHref);
  }

  if (isMockRoute) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <p className="text-white/70">Editing isn’t available in the demo.</p>
        <Link href={profileHref}>
          <Button variant="secondary">Back to profile</Button>
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="py-12 text-center text-white/60">Loading…</div>;
  }

  if (loadError) {
    return (
      <div className="py-12 text-center text-white/60 space-y-4">
        <p className="text-destructive">{loadError === "not-found" ? "Connection not found." : loadError}</p>
        <Link href="/connections">
          <Button variant="link" className="text-primary">
            Back to connections
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      className="max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div>
        <Link
          href={profileHref}
          className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to profile
        </Link>
        <div className="flex items-center gap-3">
          <Pencil className="w-8 h-8 text-primary shrink-0" aria-hidden />
          <div>
            <h1 className="text-3xl font-serif font-semibold text-white tracking-tight">Edit connection</h1>
            <p className="text-white/60 mt-1">{foundName || "Update details for this person."}</p>
          </div>
        </div>
      </div>

      <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardHeader>
          <CardTitle className="text-xl font-serif text-card-foreground">Details</CardTitle>
          <CardDescription className="text-card-foreground/55">
            Relationship type, cadence, meeting notes, and more sync to Supabase when you save.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSave)} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Name</FormLabel>
                      <FormControl>
                        <Input className="bg-background border-border/50" {...field} data-testid="edit-name" />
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
                          className="bg-background border-border/50"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="edit-company"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4 rounded-lg border border-border/40 bg-muted/10 p-4">
                <p className="text-sm font-medium text-card-foreground">University</p>
                <FormField
                  control={form.control}
                  name="education"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">University</FormLabel>
                      <FormControl>
                        <Input
                          className="bg-background border-border/50"
                          placeholder="School or university"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="edit-education"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4 rounded-lg border border-border/40 bg-muted/10 p-4">
                <p className="text-sm font-medium text-card-foreground">Contact</p>
                <p className="text-xs text-card-foreground/55 -mt-1">
                  Shown when you tap the contact card on their profile.
                </p>
                <FormField
                  control={form.control}
                  name="linkedinUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">LinkedIn</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          className="bg-background border-border/50"
                          placeholder="https://www.linkedin.com/in/…"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="edit-linkedin"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="workEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Work email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            autoComplete="email"
                            className="bg-background border-border/50"
                            placeholder="name@company.com"
                            {...field}
                            value={field.value ?? ""}
                            data-testid="edit-work-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="personalEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-card-foreground">Personal email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            autoComplete="email"
                            className="bg-background border-border/50"
                            placeholder="name@gmail.com"
                            {...field}
                            value={field.value ?? ""}
                            data-testid="edit-personal-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Phone</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          autoComplete="tel"
                          className="bg-background border-border/50 max-w-md"
                          placeholder="+1 …"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="edit-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col max-w-md">
                    <FormLabel className="text-card-foreground">Last met</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            type="button"
                            className={cn(
                              "w-full pl-3 text-left font-normal bg-background border-border/50 text-foreground",
                              !field.value && "text-muted-foreground",
                            )}
                            data-testid="edit-date"
                          >
                            {field.value ? format(field.value, "PPP") : "Pick date"}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background border-border/50" align="start">
                        <CalendarPicker
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          startMonth={new Date(1990, 0)}
                          endMonth={new Date()}
                          disabled={(d) => d > new Date() || d < new Date("1990-01-01")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="relationshipType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Relationship</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border/50" data-testid="edit-relationship">
                            <SelectValue placeholder="Relationship" />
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
                <FormField
                  control={form.control}
                  name="cadence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Follow-up cadence</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border/50" data-testid="edit-cadence">
                            <SelectValue placeholder="Cadence" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background text-foreground border-border/50">
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                          <SelectItem value="bi-annual">Bi-annual</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Meeting type</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border/50" data-testid="edit-type">
                            <SelectValue placeholder="Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background text-foreground border-border/50">
                          <SelectItem value="in-person">In person</SelectItem>
                          <SelectItem value="virtual">Virtual</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-card-foreground">Notes</FormLabel>
                    <FormControl>
                      <Textarea
                        className="min-h-[160px] bg-background border-border/50 resize-y"
                        {...field}
                        value={field.value ?? ""}
                        data-testid="edit-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-border/30">
                <Button type="button" variant="ghost" onClick={() => setLocation(profileHref)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting} data-testid="btn-save-connection">
                  {form.formState.isSubmitting ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
