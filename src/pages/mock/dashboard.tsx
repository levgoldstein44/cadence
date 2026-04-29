import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { format, isBefore, isWithinInterval, addDays } from "date-fns";
import { Clock, Calendar, Users, AlertCircle, ChevronRight, Hexagon } from "lucide-react";
import { mockConnections, Connection } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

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

export default function MockDashboard() {
  const today = new Date();

  const totalConnections = mockConnections.length;

  const overdueConnections = mockConnections
    .filter((c) => isBefore(new Date(c.nextFollowUpDate), today))
    .sort((a, b) => new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime());

  const upcomingConnections = mockConnections
    .filter(
      (c) =>
        isWithinInterval(new Date(c.nextFollowUpDate), { start: today, end: addDays(today, 30) }) &&
        !isBefore(new Date(c.nextFollowUpDate), today),
    )
    .sort((a, b) => new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime());

  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="visible">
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
              <p className="text-white/70 mt-1 text-lg italic">It’s a people world</p>
            </div>
          </div>
        </div>
        <Link
          href="/mock/add"
          className="hidden sm:flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium text-sm hover:bg-primary/90 transition-colors"
        >
          <Clock className="w-4 h-4" />
          <span>Log Meeting</span>
        </Link>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground/70 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Total Connections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-semibold text-card-foreground">{totalConnections}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground/70 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-destructive" />
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-semibold text-destructive">{overdueConnections.length}</div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-card-foreground/70 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Upcoming (30d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif font-semibold text-card-foreground">{upcomingConnections.length}</div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              Needs Attention
            </h2>
            {overdueConnections.length > 0 && (
              <Badge variant="destructive" className="bg-destructive/20 text-destructive hover:bg-destructive/30 border-none">
                {overdueConnections.length} overdue
              </Badge>
            )}
          </div>

          <div className="space-y-3">
            {overdueConnections.length > 0 ? (
              overdueConnections.map((person) => <ConnectionCard key={person.id} person={person} status="overdue" />)
            ) : (
              <EmptyState message="All caught up! No overdue connections." icon={AlertCircle} />
            )}
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Upcoming
            </h2>
            {upcomingConnections.length > 0 && (
              <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20 border-none">
                {upcomingConnections.length} this month
              </Badge>
            )}
          </div>

          <div className="space-y-3">
            {upcomingConnections.length > 0 ? (
              upcomingConnections.map((person) => <ConnectionCard key={person.id} person={person} status="upcoming" />)
            ) : (
              <EmptyState message="No upcoming follow-ups in the next 30 days." icon={Calendar} />
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function ConnectionCard({ person, status }: { person: Connection; status: "overdue" | "upcoming" }) {
  const getInitials = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase();
  return (
    <Link href={`/mock/connections/${person.id}`}>
      <Card className="group hover:border-primary/50 transition-all duration-300 cursor-pointer bg-card border-border/50 shadow-sm overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4">
          <Avatar className="h-10 w-10 border border-border/50">
            <AvatarFallback className="bg-muted text-muted-foreground font-medium text-xs">
              {getInitials(person.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-card-foreground truncate">{person.name}</h3>
            <p className="text-xs text-card-foreground/60 truncate">
              {person.role} at {person.company}
            </p>
          </div>

          <div className="text-right flex flex-col items-end gap-1 shrink-0">
            <span className={`text-xs font-medium ${status === "overdue" ? "text-destructive" : "text-primary"}`}>
              {format(new Date(person.nextFollowUpDate), "MMM d, yyyy")}
            </span>
            <ChevronRight className="w-4 h-4 text-card-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function EmptyState({ message, icon: Icon }: { message: string; icon: React.ElementType }) {
  return (
    <div className="bg-card/50 border border-border/50 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-3">
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
        <Icon className="w-5 h-5 text-muted-foreground" />
      </div>
      <p className="text-sm text-card-foreground/60 max-w-[200px]">{message}</p>
    </div>
  );
}

