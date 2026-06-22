import React from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  ExternalLink,
  Lightbulb,
  Compass,
  Target,
  PlayCircle,
  Gauge,
  GraduationCap,
  CalendarClock,
  Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type FeaturedInsight = {
  icon: LucideIcon;
  title: string;
  description: string;
  time: string;
  articleUrl?: string;
  videoUrl?: string;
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

function sessionBookingUrl(): string {
  const raw = (import.meta.env as Record<string, string | undefined>)
    .VITE_LEARN_SESSION_BOOKING_URL;
  return typeof raw === "string" ? raw.trim() : "";
}

export default function Learn() {
  const bookingUrl = sessionBookingUrl();

  const featuredInsights: FeaturedInsight[] = [
    {
      icon: Gauge,
      title: "How to deepen your connections with others",
      description:
        "Practical ideas for vulnerability, attentive listening, and small habits that move relationships from transactional to trusting—the kind of depth Cadence’s objective meter is pointing at.",
      time: "6 min read · TED Talk",
      articleUrl:
        "https://www.apa.org/monitor/2017/02/social-connection",
      videoUrl: "https://www.youtube.com/watch?v=eIho2S0Zabh",
    },
    {
      icon: PlayCircle,
      title: "What makes a good life? Lessons from the longest study on happiness",
      description:
        "Robert Waldinger on why warm, dependable relationships predict wellbeing more than fame or wealth—and why fewer, deeper bonds often beat a long list of shallow ties.",
      time: "TED Talk",
      videoUrl: "https://www.youtube.com/watch?v=8KkKuTCFvzI",
    },
    {
      icon: Compass,
      title: "The Art of the Check-In",
      description: "How to reach out without asking for a favor.",
      time: "4 min read",
      articleUrl:
        "https://www.quickanddirtytips.com/business-career/public-speaking/how-to-build-and-maintain-professional-relationships",
      videoUrl: "https://www.youtube.com/watch?v=xitK6iulzaM",
    },
    {
      icon: Target,
      title: "Managing Mentorships",
      description: "Extracting value while being respectful of their time.",
      time: "6 min read",
      articleUrl: "https://hbr.org/2020/01/how-to-build-a-great-relationship-with-a-mentor",
      videoUrl: "https://www.youtube.com/watch?v=Cj98mr_wUA0",
    },
    {
      icon: Lightbulb,
      title: "Network vs. Net Worth",
      description: "Why shallow connections fail in the long run.",
      time: "5 min read",
      articleUrl: "https://hbr.org/2022/11/a-better-approach-to-networking",
      videoUrl: "https://www.ted.com/talks/susan_cain_the_power_of_introverts",
    },
  ];

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-serif font-semibold text-white tracking-tight flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          Learn
        </h1>
        <p className="text-white/60 mt-2 max-w-xl text-lg">
          Master the principles of intentional relationship building.
        </p>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-primary/10 border border-primary/20 rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-2xl font-serif font-semibold text-white mb-3">Relationships are maintained, not made.</h2>
          <p className="text-white/80 leading-relaxed">
            The most valuable professional networks aren't built at crowded events with business cards. They are forged through consistent, thoughtful interactions over years. Cadence is designed to help you maintain that rhythm.
          </p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-4">
        <h3 className="text-xl font-serif font-medium text-white mb-4">Featured Insights</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredInsights.map((item, i) => {
            const Icon = item.icon;
            return (
              <Card
                key={i}
                className="bg-card border-border/50 hover:border-primary/30 transition-all cursor-pointer group flex flex-col h-full"
              >
                <CardHeader className="pb-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2 group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <CardTitle className="text-lg font-serif text-card-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="mt-auto">
                  <p className="text-sm text-card-foreground/70 mb-4">{item.description}</p>
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {item.time}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.articleUrl ? (
                        <Button asChild size="sm" variant="outline" className="h-8 px-2">
                          <a href={item.articleUrl} target="_blank" rel="noreferrer">
                            <ExternalLink className="w-4 h-4" />
                            Read
                          </a>
                        </Button>
                      ) : null}
                      {item.videoUrl ? (
                        <Button asChild size="sm" variant="secondary" className="h-8 px-2">
                          <a href={item.videoUrl} target="_blank" rel="noreferrer">
                            <PlayCircle className="w-4 h-4" />
                            Watch
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="border-primary/25 bg-gradient-to-br from-card via-card to-primary/5 shadow-md overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 border border-primary/25">
                <GraduationCap className="h-5 w-5 text-primary" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Paid session</p>
                <CardTitle className="text-xl font-serif text-card-foreground mt-0.5">
                  Book 30 minutes with our team
                </CardTitle>
              </div>
            </div>
            <p className="text-sm text-card-foreground/75 leading-relaxed max-w-2xl pt-2 pl-0 sm:pl-14">
              Go deeper than self-serve articles: schedule a live session with a Cadence professional to ask
              questions about relationship depth, follow-up cadence, using the app strategically, or your own
              networking goals.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 pt-2 pl-0 sm:pl-14">
            <ul className="grid gap-2.5 sm:grid-cols-2 text-sm text-card-foreground/80">
              {[
                "Tailored advice for your situation—not generic tips",
                "Clarify how depth scores and affinity signals apply to you",
                "Pressure-test your outreach or follow-up plans",
              ].map((line) => (
                <li key={line} className="flex gap-2 items-start">
                  <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              {bookingUrl ? (
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <a href={bookingUrl} target="_blank" rel="noreferrer">
                    <CalendarClock className="w-4 h-4 mr-2" />
                    Pick a time — 30 min
                    <ExternalLink className="w-4 h-4 ml-2 opacity-80" />
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="w-full sm:w-auto" disabled>
                  <CalendarClock className="w-4 h-4 mr-2" />
                  Pick a time — 30 min
                </Button>
              )}
              <p className="text-xs text-muted-foreground max-w-md">
                {bookingUrl ? (
                  <>
                    Opens your scheduling page (Calendly, Cal.com, etc.) in a new tab. Session fees are handled at
                    checkout there unless we email you separately.
                  </>
                ) : (
                  <>
                    Add{" "}
                    <code className="rounded bg-muted px-1 py-0.5 text-[11px] text-card-foreground/90">
                      VITE_LEARN_SESSION_BOOKING_URL
                    </code>{" "}
                    in Vercel env vars to your public booking link, then redeploy.
                  </>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="text-center py-12">
        <p className="text-white/40 text-sm">More content coming soon.</p>
      </motion.div>
    </motion.div>
  );
}
