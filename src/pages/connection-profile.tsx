import { useEffect, useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { addMonths, addWeeks, format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Briefcase,
  Video,
  UserCircle,
  RefreshCcw,
  AlignLeft,
  Pencil,
  ChevronDown,
  GraduationCap,
  ExternalLink,
  Contact,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { resolveConnectionInsights, type ResolvedConnectionInsights } from "@/lib/connectionInsights";
import { parseDepthMeta, type RelationshipDepthInput } from "@/lib/relationshipDepth";
import { ConnectionHexChart } from "@/components/connection/ConnectionHexChart";
import { ConnectionDepthMeter } from "@/components/connection/ConnectionDepthMeter";

type PersonState = {
  id: string;
  name: string;
  company: string;
  relationshipType: string;
  cadence: string;
  lastMeetingDate: string;
  nextFollowUpDate: string;
  notes: string;
  meetingType: "in-person" | "virtual";
  linkedinUrl: string | null;
  education: string | null;
  workEmail: string | null;
  personalEmail: string | null;
  phone: string | null;
  insights: ResolvedConnectionInsights;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function ConnectionProfile() {
  const [, paramsLive] = useRoute("/connections/:id");
  const [, paramsMock] = useRoute("/mock/connections/:id");
  const personId = paramsLive?.id ?? paramsMock?.id;

  const { user } = useAuth();
  const [location] = useLocation();
  const isMockRoute = location.startsWith("/mock");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [person, setPerson] = useState<PersonState | null>(null);
  const [meetingHistoryOpen, setMeetingHistoryOpen] = useState(false);

  useEffect(() => {
    if (!user || !personId) return;
    const uid = user.id;
    const pid = personId;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("connections")
        .select("*")
        .eq("id", pid)
        .eq("user_id", uid)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        console.error("Load connection error:", error);
        setLoadError(error.message);
        setLoading(false);
        return;
      }

      if (!data) {
        setPerson(null);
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

      const nextFollowUp = computeNextFollowUpDate(lastMeeting, cadenceSafe);

      const mt = row.type === "in-person" ? "in-person" : "virtual";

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

      const createdRaw = row.created_at ?? row.last_meeting_date;
      const createdAt = new Date(String(createdRaw));
      const createdSafe = Number.isNaN(createdAt.getTime()) ? lastMeeting : createdAt;

      const depthMeta = parseDepthMeta(row.insights);

      const relationshipDepthInput: RelationshipDepthInput = {
        createdAt: createdSafe,
        lastMeetingDate: lastMeeting,
        notes: String(row.notes ?? ""),
        linkedinUrl: row.linkedin_url != null ? String(row.linkedin_url) : null,
        education: row.education != null ? String(row.education) : null,
        relationshipType: relSafe,
        chatLogCount: depthMeta.chatLogCount,
        userBondRating: depthMeta.userBondRating,
      };

      const insights = resolveConnectionInsights(
        String(row.id),
        String(row.name ?? ""),
        row.insights,
        null,
        String(row.notes ?? ""),
        relationshipDepthInput,
      );

      setPerson({
        id: String(row.id),
        name: String(row.name ?? ""),
        company: String(row.company ?? ""),
        relationshipType: relSafe,
        cadence: cadenceSafe,
        lastMeetingDate: lastMeeting.toISOString(),
        nextFollowUpDate: nextFollowUp.toISOString(),
        notes: String(row.notes ?? ""),
        meetingType: mt,
        linkedinUrl: row.linkedin_url != null ? String(row.linkedin_url).trim() || null : null,
        education: row.education != null ? String(row.education).trim() || null : null,
        workEmail: row.work_email != null ? String(row.work_email).trim() || null : null,
        personalEmail: row.personal_email != null ? String(row.personal_email).trim() || null : null,
        phone: row.phone != null ? String(row.phone).trim() || null : null,
        insights,
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, personId]);

  useEffect(() => {
    setMeetingHistoryOpen(false);
  }, [personId]);

  if (loading) {
    return <div className="py-12 text-center text-white/60">Loading…</div>;
  }

  if (loadError) {
    return (
      <div className="py-12 text-center text-white/60">
        <p className="text-destructive">Failed to load: {loadError}</p>
        <Link href={isMockRoute ? "/mock/connections" : "/connections"}>
          <Button variant="link" className="text-primary mt-4">
            Return to connections
          </Button>
        </Link>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="py-12 text-center text-white/60">
        <p>Connection not found.</p>
        <Link href={isMockRoute ? "/mock/connections" : "/connections"}>
          <Button variant="link" className="text-primary mt-4">
            Return to connections
          </Button>
        </Link>
      </div>
    );
  }

  const editHref = isMockRoute ? `/mock/connections/${person.id}/edit` : `/connections/${person.id}/edit`;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();

  const relationshipColors: Record<string, string> = {
    mentor: "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
    advisee: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    peer: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    advisor: "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
    colleague: "bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400",
    collaborator: "bg-pink-100 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400",
  };

  const badgeColor = relationshipColors[person.relationshipType] || relationshipColors.colleague;
  const meetingNotesTrimmed = person.notes?.trim() ?? "";

  return (
    <motion.div
      className="space-y-8 max-w-6xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <Link
          href={isMockRoute ? "/mock/connections" : "/connections"}
          className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-6 transition-colors"
          data-testid="link-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to connections
        </Link>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="bg-card rounded-xl px-4 py-3.5 sm:px-5 sm:py-4 border border-border/50 shadow-sm"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex gap-3 sm:gap-4 flex-1 min-w-0 items-start">
            <Avatar className="h-14 w-14 border border-border/60 shadow-sm shrink-0">
              <AvatarFallback className="bg-muted text-muted-foreground font-serif text-base">
                {getInitials(person.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="text-xl sm:text-2xl font-serif font-semibold text-card-foreground tracking-tight">
                  {person.name}
                </h1>
                <Badge variant="secondary" className={`capitalize text-xs font-medium border-none ${badgeColor}`}>
                  {person.relationshipType}
                </Badge>
              </div>

              <p className="text-xs sm:text-[13px] text-muted-foreground leading-snug flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="inline-flex items-center gap-1 min-w-0">
                  <Briefcase className="w-3 h-3 shrink-0 opacity-70" aria-hidden />
                  <span className="text-card-foreground/85">{person.company?.trim() || "—"}</span>
                </span>
                <span className="text-border select-none" aria-hidden>
                  ·
                </span>
                <span className="inline-flex items-center gap-1 min-w-0">
                  <GraduationCap className="w-3 h-3 shrink-0 opacity-70" aria-hidden />
                  <span className="text-card-foreground/85 line-clamp-2 sm:line-clamp-1">
                    {person.education?.trim() || "—"}
                  </span>
                </span>
                <span className="text-border select-none" aria-hidden>
                  ·
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <RefreshCcw className="w-3 h-3 opacity-70" aria-hidden />
                  <span className="text-card-foreground/85 capitalize">{person.cadence}</span>
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0 sm:pt-0.5">
            <Link href={editHref}>
              <Button
                variant="ghost"
                size="icon"
                className="text-card-foreground hover:text-primary hover:bg-primary/10 h-8 w-8 rounded-md"
                aria-label="Edit connection"
                data-testid="btn-edit-connection"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href={isMockRoute ? `/mock/connections/${person.id}/log` : `/connections/${person.id}/log`}>
              <Button size="sm" className="h-8 px-2.5 shadow-sm" data-testid="btn-log-chat">
                <Calendar className="w-3.5 h-3.5 mr-1.5 sm:inline" />
                <span className="hidden sm:inline">Log Chat</span>
                <span className="sm:hidden">Log</span>
              </Button>
            </Link>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-xs font-medium text-blue-950 hover:text-blue-950 hover:bg-blue-950/10 dark:text-blue-200 dark:hover:bg-blue-950/40 dark:hover:text-blue-50 gap-1"
                  aria-label="Contact info"
                  data-testid="btn-contact"
                >
                  <Contact className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
                  <span className="hidden sm:inline">Contact</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[min(100vw-2rem,20rem)] p-4 bg-popover border-border text-popover-foreground"
                align="end"
                sideOffset={6}
              >
                <p className="text-sm font-semibold text-popover-foreground mb-3">Contact</p>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-muted-foreground">Personal email</p>
                    {person.personalEmail?.trim() ? (
                      <a
                        href={`mailto:${person.personalEmail}`}
                        className="block text-sm text-foreground break-all hover:text-primary hover:underline"
                      >
                        {person.personalEmail}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-muted-foreground">Professional email</p>
                    {person.workEmail?.trim() ? (
                      <a
                        href={`mailto:${person.workEmail}`}
                        className="block text-sm text-foreground break-all hover:text-primary hover:underline"
                      >
                        {person.workEmail}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-muted-foreground">Phone number</p>
                    {person.phone?.trim() ? (
                      <a
                        href={`tel:${person.phone.replace(/\s/g, "")}`}
                        className="block text-sm text-foreground hover:text-primary hover:underline"
                      >
                        {person.phone}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-muted-foreground">LinkedIn</p>
                    {person.linkedinUrl?.trim() ? (
                      <a
                        href={person.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-foreground hover:text-primary hover:underline break-all"
                      >
                        View profile
                        <ExternalLink className="size-3.5 shrink-0 opacity-70" aria-hidden />
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">—</p>
                    )}
                  </div>
                </div>
                <p className="mt-3 pt-3 border-t border-border text-[11px] text-muted-foreground">
                  Add or edit in{" "}
                  <Link href={editHref} className="text-primary underline-offset-2 hover:underline">
                    Edit connection
                  </Link>
                  .
                </p>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-stretch"
      >
        <div className="flex min-h-[300px] sm:min-h-[340px]">
          <ConnectionHexChart mini topics={person.insights.topics} className="flex-1 w-full min-h-0" />
        </div>
        <div className="flex min-h-[300px] sm:min-h-[340px] min-w-0">
          <div className="bg-card rounded-xl p-5 border border-border/50 shadow-sm space-y-5 flex flex-1 flex-col w-full justify-center">
            <ConnectionDepthMeter
              variant="full"
              dense
              depthLevel={person.insights.depthLevel}
              objectiveDepthLevel={person.insights.objectiveDepthLevel}
              userBondRating={person.insights.userBondRating}
              tierLabel={person.insights.depthTierLabel}
              className="border-0 bg-muted/10 shadow-none"
            />

            <div className="h-px w-full bg-border/40" />

            <div className="space-y-4">
              <h3 className="font-semibold text-card-foreground text-sm uppercase tracking-wider">Status</h3>

              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Next Follow-up</p>
                <p className="text-sm font-medium text-primary">
                  {format(new Date(person.nextFollowUpDate), "MMMM d, yyyy")}
                </p>
              </div>

              <div className="h-px w-full bg-border/40" />

              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Last Met</p>
                <p className="text-sm text-card-foreground">
                  {format(new Date(person.lastMeetingDate), "MMMM d, yyyy")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-semibold text-white">Meeting History</h2>
          <Badge variant="outline" className="text-white/60 border-white/20">
            1 record
          </Badge>
        </div>

        {meetingNotesTrimmed ? (
          <Collapsible open={meetingHistoryOpen} onOpenChange={setMeetingHistoryOpen}>
            <div className="space-y-4 relative">
              <div className="absolute top-4 bottom-4 left-[21px] w-px bg-border/50 hidden sm:block z-0" />

              <div className="relative z-10 flex flex-col sm:flex-row gap-4 sm:gap-6">
                <div className="hidden sm:flex shrink-0 w-11 h-11 rounded-full bg-card border border-border/50 items-center justify-center shadow-sm relative">
                  {person.meetingType === "in-person" ? (
                    <UserCircle className="w-5 h-5 text-primary" />
                  ) : (
                    <Video className="w-5 h-5 text-primary" />
                  )}
                </div>

                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    className="flex-1 rounded-xl border border-border/50 bg-card text-left shadow-sm transition-all hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    data-testid="btn-meeting-history-toggle"
                  >
                    <div className="p-5 pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                        <div className="flex items-center gap-2">
                          <div className="sm:hidden shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                            {person.meetingType === "in-person" ? (
                              <UserCircle className="w-3 h-3 text-muted-foreground" />
                            ) : (
                              <Video className="w-3 h-3 text-muted-foreground" />
                            )}
                          </div>
                          <span className="font-medium text-sm text-card-foreground">
                            {format(new Date(person.lastMeetingDate), "MMMM d, yyyy")}
                          </span>
                        </div>
                        <Badge variant="secondary" className="w-fit bg-muted text-muted-foreground capitalize text-[10px]">
                          {person.meetingType}
                        </Badge>
                      </div>

                      <div className="flex items-start gap-3">
                        <AlignLeft className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0 hidden sm:block" />
                        <p
                          className={cn(
                            "text-sm text-card-foreground/80 leading-relaxed flex-1 min-w-0",
                            !meetingHistoryOpen && "line-clamp-3",
                          )}
                        >
                          {meetingNotesTrimmed}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 border-t border-border/40 py-2.5 text-xs font-medium text-muted-foreground hover:text-card-foreground transition-colors">
                      <span>{meetingHistoryOpen ? "Show less" : "Show more"}</span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 transition-transform duration-200",
                          meetingHistoryOpen && "rotate-180",
                        )}
                        aria-hidden
                      />
                    </div>
                  </button>
                </CollapsibleTrigger>
              </div>
            </div>
          </Collapsible>
        ) : (
          <div className="space-y-4 relative">
            <div className="absolute top-4 bottom-4 left-[21px] w-px bg-border/50 hidden sm:block z-0" />

            <div className="relative z-10 flex flex-col sm:flex-row gap-4 sm:gap-6">
              <div className="hidden sm:flex shrink-0 w-11 h-11 rounded-full bg-card border border-border/50 items-center justify-center shadow-sm relative">
                {person.meetingType === "in-person" ? (
                  <UserCircle className="w-5 h-5 text-primary" />
                ) : (
                  <Video className="w-5 h-5 text-primary" />
                )}
              </div>

              <div className="flex-1 rounded-xl border border-border/50 bg-card p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2">
                    <div className="sm:hidden shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                      {person.meetingType === "in-person" ? (
                        <UserCircle className="w-3 h-3 text-muted-foreground" />
                      ) : (
                        <Video className="w-3 h-3 text-muted-foreground" />
                      )}
                    </div>
                    <span className="font-medium text-sm text-card-foreground">
                      {format(new Date(person.lastMeetingDate), "MMMM d, yyyy")}
                    </span>
                  </div>
                  <Badge variant="secondary" className="w-fit bg-muted text-muted-foreground capitalize text-[10px]">
                    {person.meetingType}
                  </Badge>
                </div>
                <div className="flex items-start gap-3">
                  <AlignLeft className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0 hidden sm:block" />
                  <p className="text-sm text-card-foreground/80 leading-relaxed">—</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function computeNextFollowUpDate(lastMeetingDate: Date, cadence: string): Date {
  switch (cadence) {
    case "weekly":
      return addWeeks(lastMeetingDate, 1);
    case "monthly":
      return addMonths(lastMeetingDate, 1);
    case "bi-annual":
      return addMonths(lastMeetingDate, 6);
    case "quarterly":
    default:
      return addMonths(lastMeetingDate, 3);
  }
}
