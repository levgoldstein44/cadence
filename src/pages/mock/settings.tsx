import React from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function MockSettings() {
  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="visible">
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-serif font-semibold text-white tracking-tight flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary shrink-0" aria-hidden />
          Settings
        </h1>
        <p className="text-white/60 mt-1">Mock demo — profile is disabled.</p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader>
            <CardTitle className="text-base text-card-foreground">Profile</CardTitle>
            <CardDescription className="text-card-foreground/50 text-sm">
              In the investor demo, profile editing is turned off.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-card-foreground/70 text-sm">
              Switch to the live app to sign in and edit your profile.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

