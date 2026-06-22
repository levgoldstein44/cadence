import React, { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { addDays, format, isBefore, isWithinInterval } from "date-fns";
import { Clock, Calendar, Users, AlertCircle, ChevronRight, Hexagon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RelationshipPulseCalendar } from "@/components/dashboard/RelationshipPulseCalendar";
import { computeNextFollowUpDate } from "@/lib/relationshipCalendarDates";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const { user } = useAuth();
  const today = new Date();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from("connections")
        .select("id,name,company,relationship_type,last_meeting_date,cadence,created_at,notes")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        console.error("Load dashboard connections error:", error);
        setConnections([]);
        setLoading(false);
        return;
      }

      setConnections(
        (data ?? []).map((row) => {
          const lastMeetingDate = new Date(row.last_meeting_date ?? row.created_at);
          const nextFollowUpDate = computeNextFollowUpDate(lastMeetingDate, row.cadence ?? "quarterly");
          return {
            id: String(row.id),
            name: row.name ?? "",
            company: row.company ?? "",
            role: "",
            relationshipType: row.relationship_type ?? "colleague",
            cadence: row.cadence ?? "quarterly",
            notes: String(row.notes ?? ""),
            lastMeetingDate: lastMeetingDate.toISOString(),
            nextFollowUpDate: nextFollowUpDate.toISOString(),
          };
        }),
      );
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const totalConnections = connections.length;

  const overdueConnections = useMemo(() => {
    return connections
      .filter((c) => isBefore(new Date(c.nextFollowUpDate), today))
      .sort((a, b) => new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime());
  }, [connections, today]);

  const upcomingConnections = useMemo(() => {
    return connections
      .filter(
        (c) =>
          isWithinInterval(new Date(c.nextFollowUpDate), { start: today, end: addDays(today, 30) }) &&
          !isBefore(new Date(c.nextFollowUpDate), today),
      )
      .sort((a, b) => new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime());
  }, [connections, today]);

  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Hexagon className="w-7 h-7 fill-primary/10 stroke-primary" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight">
                Cadence
              </h1>
            </div>
          </div>
        </div>
        <Link href="/add" className="hidden sm:flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium text-sm hover:bg-primary/90 transition-colors" data-testid="btn-add-chat">
          <Clock className="w-4 h-4" />
          <span>Log Chat</span>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Link
          href="/connections"
          className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          data-testid="link-total-connections"
        >
          <Card className="bg-card border-primary/25 shadow-md border-2 transition-all hover:border-primary/45 hover:bg-card/95 cursor-pointer overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-start gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 border border-primary/25">
                    <Users className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium uppercase tracking-wide text-card-foreground/55">
                      Total connections
                    </p>
                    <p className="mt-1 text-5xl md:text-6xl font-serif font-bold tracking-tight text-card-foreground tabular-nums">
                      {loading ? "—" : totalConnections}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-primary sm:pb-1">
                  View directory
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-8">
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary shrink-0" />
              Upcoming <span className="text-white/50 font-normal text-base font-sans">(next 30 days)</span>
            </h2>
            {upcomingConnections.length > 0 && (
              <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none shrink-0">
                {upcomingConnections.length}
              </Badge>
            )}
          </div>
          <div className="space-y-3">
            {upcomingConnections.length > 0 ? (
              upcomingConnections.map((person) => (
                <ConnectionCard key={person.id} person={person} status="upcoming" profileHref={`/connections/${person.id}`} />
              ))
            ) : (
              <EmptyState message="No upcoming follow-ups in the next 30 days." icon={Calendar} />
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
              Needs attention
            </h2>
            {overdueConnections.length > 0 && (
              <Badge variant="destructive" className="bg-destructive/20 text-destructive hover:bg-destructive/30 border-none shrink-0">
                {overdueConnections.length} overdue
              </Badge>
            )}
          </div>
          <div className="space-y-3">
            {overdueConnections.length > 0 ? (
              overdueConnections.map((person) => (
                <ConnectionCard key={person.id} person={person} status="overdue" profileHref={`/connections/${person.id}`} />
              ))
            ) : (
              <EmptyState message="All caught up — nothing overdue." icon={AlertCircle} />
            )}
          </div>
        </section>
      </motion.div>

      <motion.div variants={itemVariants}>
        <RelationshipPulseCalendar
          connections={connections.map((c) => ({
            id: c.id,
            name: c.name,
            lastMeetingDate: c.lastMeetingDate,
            cadence: c.cadence,
            notes: c.notes,
          }))}
          profileHrefPrefix="/connections"
        />
      </motion.div>
    </motion.div>
  );
}

function ConnectionCard({
  person,
  status,
  profileHref,
}: {
  person: Connection;
  status: "overdue" | "upcoming";
  profileHref: string;
}) {
  const getInitials = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase();
  const line = [person.role?.trim(), person.company?.trim()].filter(Boolean).join(" · ");

  return (
    <Link
      href={profileHref}
      data-testid={`card-connection-${person.id}`}
      aria-label={`Open profile for ${person.name}`}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="group bg-card border-border/50 shadow-sm overflow-hidden transition-all hover:border-primary/40 hover:bg-card/95 cursor-pointer h-full">
        <CardContent className="p-4 flex items-center gap-4">
          <Avatar className="h-10 w-10 border border-border/50 shrink-0">
            <AvatarFallback className="bg-muted text-muted-foreground font-medium text-xs">
              {getInitials(person.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <p className="font-semibold text-card-foreground truncate group-hover:text-primary transition-colors">
              {person.name}
            </p>
            {line ? <p className="text-xs text-card-foreground/60 truncate mt-0.5">{line}</p> : null}
          </div>

          <div className="text-right flex flex-col items-end gap-1 shrink-0 min-w-0">
            <span className={`text-xs font-medium ${status === "overdue" ? "text-destructive" : "text-primary"}`}>
              {format(new Date(person.nextFollowUpDate), "MMM d, yyyy")}
            </span>
            <ChevronRight className="w-4 h-4 text-card-foreground/30 group-hover:text-primary transition-colors" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function EmptyState({ message, icon: Icon }: { message: string, icon: React.ElementType }) {
  return (
    <div className="bg-card/50 border border-border/50 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-3">
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <Icon className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-sm text-card-foreground/60 max-w-[200px]">{message}</p>
    </div>
  );
}

type Connection = {
  id: string;
  name: string;
  company: string;
  role: string;
  relationshipType: string;
  cadence: string;
  notes: string;
  lastMeetingDate: string;
  nextFollowUpDate: string;
};
