import React from "react";
import { motion } from "framer-motion";
import { BookOpen, ExternalLink, Lightbulb, Compass, Target, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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

export default function Learn() {
  const articles = [
    {
      title: "The Art of the Check-In",
      description: "How to reach out without asking for a favor.",
      icon: Compass,
      time: "4 min read",
      articleUrl: "https://www.quickanddirtytips.com/business-career/public-speaking/how-to-build-and-maintain-professional-relationships",
      videoUrl: "https://www.youtube.com/watch?v=xitK6iulzaM",
    },
    {
      title: "Managing Mentorships",
      description: "Extracting value while being respectful of their time.",
      icon: Target,
      time: "6 min read",
      articleUrl: "https://hbr.org/2020/01/how-to-build-a-great-relationship-with-a-mentor",
      videoUrl: "https://www.youtube.com/watch?v=Cj98mr_wUA0",
    },
    {
      title: "Network vs. Net Worth",
      description: "Why shallow connections fail in the long run.",
      icon: Lightbulb,
      time: "5 min read",
      articleUrl: "https://hbr.org/2022/11/a-better-approach-to-networking",
      videoUrl: "https://www.ted.com/talks/susan_cain_the_power_of_introverts",
    }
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
          {articles.map((article, i) => {
            const Icon = article.icon;
            return (
              <Card key={i} className="bg-card border-border/50 hover:border-primary/30 transition-all cursor-pointer group flex flex-col h-full">
                <CardHeader className="pb-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2 group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <CardTitle className="text-lg font-serif text-card-foreground group-hover:text-primary transition-colors">{article.title}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto">
                  <p className="text-sm text-card-foreground/70 mb-4">{article.description}</p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{article.time}</span>
                    <div className="flex items-center gap-2">
                      <Button asChild size="sm" variant="outline" className="h-8 px-2">
                        <a href={article.articleUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-4 h-4" />
                          Read
                        </a>
                      </Button>
                      <Button asChild size="sm" variant="secondary" className="h-8 px-2">
                        <a href={article.videoUrl} target="_blank" rel="noreferrer">
                          <PlayCircle className="w-4 h-4" />
                          Watch
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.div>
      
      <motion.div variants={itemVariants} className="text-center py-12">
        <p className="text-white/40 text-sm">More content coming soon.</p>
      </motion.div>
    </motion.div>
  );
}
