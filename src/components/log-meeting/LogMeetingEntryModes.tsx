import React from "react";
import { Mic, PenLine, Upload } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

function ComingSoonPanel({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl border border-dashed border-border/60 bg-muted/15 px-5 py-14 text-center space-y-3"
      aria-live="polite"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted/50 text-muted-foreground">
        <Icon className="size-6" aria-hidden />
      </div>
      <p className="text-sm font-medium text-card-foreground">{title}</p>
      <div className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">{children}</div>
    </div>
  );
}

export function LogMeetingEntryModes({
  manualContent,
  className,
  /** When true, skip tabs and “coming soon” panels — manual form only (e.g. log chat for an existing connection). */
  compact = false,
}: {
  manualContent: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  if (compact) {
    return <div className={cn("w-full", className)}>{manualContent}</div>;
  }

  return (
    <Tabs defaultValue="manual" className={cn("w-full", className)}>
      <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 p-1.5 sm:grid-cols-3 bg-muted/80">
        <TabsTrigger
          value="manual"
          className="flex flex-col gap-1 py-3 px-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:[&_svg]:text-foreground"
          data-testid="tab-log-manual"
        >
          <PenLine className="size-4 shrink-0 mx-auto text-muted-foreground" aria-hidden />
          <span className="text-center leading-tight">Enter manually</span>
        </TabsTrigger>
        <TabsTrigger
          value="audio"
          className="flex flex-col gap-1 py-3 px-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:[&_svg]:text-foreground"
          data-testid="tab-log-audio"
        >
          <Upload className="size-4 shrink-0 mx-auto text-muted-foreground" aria-hidden />
          <span className="text-center leading-tight">Upload audio</span>
        </TabsTrigger>
        <TabsTrigger
          value="ai"
          className="flex flex-col gap-1 py-3 px-2 text-xs sm:text-sm data-[state=active]:bg-background data-[state=active]:[&_svg]:text-foreground"
          data-testid="tab-log-ai"
        >
          <Mic className="size-4 shrink-0 mx-auto text-muted-foreground" aria-hidden />
          <span className="text-center leading-tight">Cadence AI</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="manual" className="mt-6 focus-visible:outline-none">
        {manualContent}
      </TabsContent>

      <TabsContent value="audio" className="mt-6 focus-visible:outline-none">
        <ComingSoonPanel icon={Upload} title="Upload a past recording">
          <p>
            You’ll drop in an audio file of a conversation; we’ll transcribe it and fill in your chat log for you.
            This isn’t wired up yet — check back soon.
          </p>
        </ComingSoonPanel>
      </TabsContent>

      <TabsContent value="ai" className="mt-6 focus-visible:outline-none">
        <ComingSoonPanel icon={Mic} title="Live chat capture">
          <p>
            During a chat you’ll open Cadence AI, tap record, and we’ll capture what matters and fill your log in real
            time. Coming in a future release.
          </p>
        </ComingSoonPanel>
      </TabsContent>
    </Tabs>
  );
}
