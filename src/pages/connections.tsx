import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { addMonths, addWeeks, format } from "date-fns";
import { Search, SlidersHorizontal, ChevronRight, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { resolveConnectionInsights } from "@/lib/connectionInsights";
import { parseDepthMeta, type RelationshipDepthInput } from "@/lib/relationshipDepth";
import { ConnectionDepthMeter } from "@/components/connection/ConnectionDepthMeter";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function Connections() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("next-follow-up");
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const { data, error } = await supabase
        .from("connections")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        console.error("Load connections error:", error);
        setLoadError(error.message);
        setConnections([]);
        setLoading(false);
        return;
      }

      setConnections(
        (data ?? []).map((raw) => {
          const row = raw as Record<string, unknown>;
          let lastMeetingDate = new Date(
            (row.last_meeting_date ?? row.created_at) as string | number | Date,
          );
          if (Number.isNaN(lastMeetingDate.getTime())) lastMeetingDate = new Date();
          const nextFollowUpDate = computeNextFollowUpDate(
            lastMeetingDate,
            String(row.cadence ?? "quarterly"),
          );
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
          const createdSafe = Number.isNaN(createdAt.getTime()) ? lastMeetingDate : createdAt;

          const depthMeta = parseDepthMeta(row.insights);

          const relationshipDepthInput: RelationshipDepthInput = {
            createdAt: createdSafe,
            lastMeetingDate: lastMeetingDate,
            notes: String(row.notes ?? ""),
            linkedinUrl: row.linkedin_url != null ? String(row.linkedin_url) : null,
            education: row.education != null ? String(row.education) : null,
            relationshipType: relSafe,
            chatLogCount: depthMeta.chatLogCount,
            userBondRating: depthMeta.userBondRating,
          };

          const { depthLevel, depthTierLabel, objectiveDepthLevel, userBondRating } = resolveConnectionInsights(
            String(row.id),
            String(row.name ?? ""),
            row.insights,
            null,
            String(row.notes ?? ""),
            relationshipDepthInput,
          );
          return {
            id: String(row.id),
            name: String(row.name ?? ""),
            company: String(row.company ?? ""),
            role: "",
            relationshipType: relSafe,
            lastMeetingDate: lastMeetingDate.toISOString(),
            nextFollowUpDate: nextFollowUpDate.toISOString(),
            depthLevel,
            depthTierLabel,
            objectiveDepthLevel,
            userBondRating,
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
  
  const filteredConnections = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const filtered = connections.filter((c) => {
      if (!normalized) return true;
      return (
        c.name.toLowerCase().includes(normalized) ||
        c.company.toLowerCase().includes(normalized) ||
        c.role.toLowerCase().includes(normalized)
      );
    });

    return filtered.sort((a, b) => {
      if (sortBy === "next-follow-up") {
        return new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime();
      } else if (sortBy === "last-meeting") {
        return new Date(b.lastMeetingDate).getTime() - new Date(a.lastMeetingDate).getTime();
      } else {
        return a.name.localeCompare(b.name);
      }
    });
  }, [connections, searchTerm, sortBy]);

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-white tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-primary shrink-0" aria-hidden />
            Connections
          </h1>
          <p className="text-white/60 mt-1">Manage and nurture your professional network.</p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, role, or company..." 
            className="pl-9 bg-card border-border/50 text-card-foreground placeholder:text-muted-foreground h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search"
          />
        </div>
        <div className="w-full sm:w-[200px]">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="bg-card border-border/50 text-card-foreground h-11" data-testid="select-sort">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="next-follow-up">Next Follow-up</SelectItem>
              <SelectItem value="last-meeting">Recent Meeting</SelectItem>
              <SelectItem value="name">Name (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-3">
        {loading ? (
          <div className="text-white/60">Loading connections…</div>
        ) : loadError ? (
          <div className="text-destructive">Failed to load connections: {loadError}</div>
        ) : filteredConnections.length > 0 ? (
          filteredConnections.map((person) => (
            <ConnectionListItem key={person.id} person={person} />
          ))
        ) : (
          <div className="bg-card/50 border border-border/50 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-card-foreground font-medium">No connections found</p>
              <p className="text-sm text-card-foreground/60 mt-1">Try adjusting your search terms.</p>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

type Connection = {
  id: string;
  name: string;
  company: string;
  role: string;
  relationshipType: string;
  lastMeetingDate: string;
  nextFollowUpDate: string;
  depthLevel: number;
  depthTierLabel: string;
  objectiveDepthLevel: number;
  userBondRating: number | null;
};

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

function ConnectionListItem({ person }: { person: Connection }) {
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
    <Link href={`/connections/${person.id}`} data-testid={`list-item-${person.id}`}>
      <div className="group bg-card hover:bg-card/80 border border-border/50 hover:border-primary/50 transition-all duration-300 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer shadow-sm">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <Avatar className="h-12 w-12 border border-border/50">
            <AvatarFallback className="bg-muted text-muted-foreground font-medium text-sm">
              {getInitials(person.name)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-base text-card-foreground truncate">{person.name}</h3>
              <Badge variant="secondary" className={`capitalize text-[10px] font-medium border-none px-2 py-0 h-5 ${badgeColor}`}>
                {person.relationshipType}
              </Badge>
            </div>
            <p className="text-sm text-card-foreground/60 truncate">
              {person.role ? `${person.role} at ${person.company}` : person.company ? person.company : "—"}
            </p>
          </div>
        </div>
        
        <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-border/30">
          <ConnectionDepthMeter
            variant="compact"
            depthLevel={person.depthLevel}
            objectiveDepthLevel={person.objectiveDepthLevel}
            userBondRating={person.userBondRating}
            tierLabel={person.depthTierLabel}
          />
          <div className="flex sm:flex-col gap-4 sm:gap-1 text-sm sm:text-right">
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Last</span>
              <span className="text-card-foreground/80">{format(new Date(person.lastMeetingDate), "MMM d")}</span>
            </div>
            <div className="flex flex-col sm:items-end">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Next</span>
              <span className="text-primary font-medium">{format(new Date(person.nextFollowUpDate), "MMM d")}</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
        </div>
      </div>
    </Link>
  );
}
