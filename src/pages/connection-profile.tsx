import React, { useEffect, useMemo, useState } from "react";
import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { addMonths, addWeeks, format } from "date-fns";
import { ArrowLeft, Calendar, Briefcase, MapPin, Video, UserCircle, RefreshCcw, AlignLeft } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export default function ConnectionProfile() {
  const [match, params] = useRoute("/connections/:id");
  const personId = params?.id;
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [person, setPerson] = useState<{
    id: string;
    name: string;
    company: string;
    relationshipType: string;
    cadence: string;
    lastMeetingDate: string;
    nextFollowUpDate: string;
    notes: string;
    meetingType: "in-person" | "virtual";
  } | null>(null);

  useEffect(() => {
    if (!user || !personId) return;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("connections")
        .select("id,name,company,relationship_type,last_meeting_date,cadence,notes,type,created_at")
        .eq("id", personId)
        .eq("user_id", user.id)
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

      const lastMeeting = new Date(data.last_meeting_date ?? data.created_at);
      const nextFollowUp = computeNextFollowUpDate(lastMeeting, data.cadence ?? "quarterly");

      setPerson({
        id: String(data.id),
        name: data.name ?? "",
        company: data.company ?? "",
        relationshipType: data.relationship_type ?? "colleague",
        cadence: data.cadence ?? "quarterly",
        lastMeetingDate: lastMeeting.toISOString(),
        nextFollowUpDate: nextFollowUp.toISOString(),
        notes: data.notes ?? "",
        meetingType: (data.type === "in-person" ? "in-person" : "virtual") as "in-person" | "virtual",
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, personId]);

  if (loading) {
    return <div className="py-12 text-center text-white/60">Loading…</div>;
  }

  if (loadError) {
    return (
      <div className="py-12 text-center text-white/60">
        <p className="text-destructive">Failed to load: {loadError}</p>
        <Link href="/connections">
          <Button variant="link" className="text-primary mt-4">Return to connections</Button>
        </Link>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="py-12 text-center text-white/60">
        <p>Connection not found.</p>
        <Link href="/connections">
          <Button variant="link" className="text-primary mt-4">Return to connections</Button>
        </Link>
      </div>
    );
  }

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase();

  const relationshipColors: Record<string, string> = {
    mentor: "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
    advisee: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    peer: "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    advisor: "bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
    colleague: "bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400",
    collaborator: "bg-pink-100 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400",
  };
  
  const badgeColor = relationshipColors[person.relationshipType] || relationshipColors.colleague;

  return (
    <motion.div 
      className="space-y-8 max-w-3xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <Link href="/connections" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white mb-6 transition-colors" data-testid="link-back">
          <ArrowLeft className="w-4 h-4" />
          Back to connections
        </Link>
      </motion.div>

      {/* Header Profile Card */}
      <motion.div variants={itemVariants} className="bg-card rounded-2xl p-6 sm:p-8 border border-border/50 shadow-sm relative overflow-hidden">
        {/* Subtle decorative background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10 flex flex-col sm:flex-row gap-6 sm:items-center">
          <Avatar className="h-20 w-20 border-2 border-background shadow-sm">
            <AvatarFallback className="bg-muted text-muted-foreground font-serif text-xl">
              {getInitials(person.name)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-card-foreground">{person.name}</h1>
              <Badge variant="secondary" className={`capitalize font-medium border-none ${badgeColor}`}>
                {person.relationshipType}
              </Badge>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-card-foreground/70">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-muted-foreground" />
                <span>
                  <span className="font-medium text-card-foreground/90">{person.company || "—"}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCcw className="w-4 h-4 text-muted-foreground" />
                <span className="capitalize">{person.cadence} cadence</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 sm:mt-0 flex shrink-0">
            <Link href="/add">
              <Button className="w-full sm:w-auto" data-testid="btn-log-meeting">
                <Calendar className="w-4 h-4 mr-2" />
                Log Meeting
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar Info */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className="bg-card rounded-xl p-5 border border-border/50 shadow-sm space-y-4">
            <h3 className="font-semibold text-card-foreground text-sm uppercase tracking-wider mb-4">Status</h3>
            
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-1">Next Follow-up</p>
              <p className="text-sm font-medium text-primary">
                {format(new Date(person.nextFollowUpDate), "MMMM d, yyyy")}
              </p>
            </div>
            
            <div className="h-px w-full bg-border/40 my-3" />
            
            <div>
              <p className="text-xs text-muted-foreground font-medium mb-1">Last Met</p>
              <p className="text-sm text-card-foreground">
                {format(new Date(person.lastMeetingDate), "MMMM d, yyyy")}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Meeting History */}
        <motion.div variants={itemVariants} className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-semibold text-white">Meeting History</h2>
            <Badge variant="outline" className="text-white/60 border-white/20">
              1 record
            </Badge>
          </div>
          
          <div className="space-y-4 relative">
            {/* Timeline connecting line */}
            <div className="absolute top-4 bottom-4 left-[21px] w-px bg-border/50 hidden sm:block z-0" />
            
            <div className="relative z-10 flex flex-col sm:flex-row gap-4 sm:gap-6">
                <div className="hidden sm:flex shrink-0 w-11 h-11 rounded-full bg-card border border-border/50 items-center justify-center shadow-sm relative">
                  {person.meetingType === "in-person" ? (
                    <UserCircle className="w-5 h-5 text-primary" />
                  ) : (
                    <Video className="w-5 h-5 text-primary" />
                  )}
                </div>
                
                <div className="flex-1 bg-card rounded-xl p-5 border border-border/50 shadow-sm transition-all hover:border-primary/30">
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
                  
                  <div className="text-sm text-card-foreground/80 leading-relaxed pl-0 sm:pl-0 flex items-start gap-3">
                    <AlignLeft className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0 hidden sm:block" />
                    <p>{person.notes || "—"}</p>
                  </div>
                </div>
              </div>
          </div>
        </motion.div>
      </div>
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
