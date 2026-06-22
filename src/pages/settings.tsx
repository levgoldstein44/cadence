import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Link as LinkIcon, Save, Settings as SettingsIcon, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLocation } from "wouter";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ensurePushSubscription } from "@/pwa/push";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  university: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
  linkedinUrl: z.string().trim().url("Must be a valid URL.").optional().or(z.literal("")),
  bio: z.string().trim().max(500).optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

type ProfileRow = {
  id: string;
  name: string | null;
  university: string | null;
  company: string | null;
  linkedin_url: string | null;
  bio: string | null;
  avatar_url: string | null;
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

export default function Settings() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [enablingNotifications, setEnablingNotifications] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      university: "",
      company: "",
      linkedinUrl: "",
      bio: "",
    },
  });

  const email = useMemo(() => user?.email ?? "", [user?.email]);

  useEffect(() => {
    if (!avatarFile) return;
    const url = URL.createObjectURL(avatarFile);
    setAvatarPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      setLoadingProfile(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("id,name,university,company,linkedin_url,bio,avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error("Load profile error:", error);
        toast({
          title: "Couldn’t load profile",
          description: error.message,
          variant: "destructive",
        });
        setLoadingProfile(false);
        return;
      }

      const row = data as ProfileRow | null;
      if (row) {
        form.reset({
          name: row.name ?? "",
          university: row.university ?? "",
          company: row.company ?? "",
          linkedinUrl: row.linkedin_url ?? "",
          bio: row.bio ?? "",
        });
        setAvatarUrl(row.avatar_url ?? null);
      } else {
        form.reset({
          name: user.user_metadata?.full_name ?? "",
          university: "",
          company: "",
          linkedinUrl: "",
          bio: "",
        });
        setAvatarUrl(null);
      }

      setLoadingProfile(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, form, toast]);

  async function uploadAvatarIfNeeded(): Promise<string | null> {
    if (!user || !avatarFile) return avatarUrl;
    const supabase = createClient();

    const ext = avatarFile.name.split(".").pop() || "png";
    const path = `${user.id}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from("avatars").upload(path, avatarFile, {
      upsert: true,
      cacheControl: "3600",
      contentType: avatarFile.type || "image/*",
    });

    if (error) throw error;

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return data.publicUrl ?? null;
  }

  async function onSubmit(values: ProfileForm) {
    if (!user) return;
    const supabase = createClient();

    try {
      const nextAvatarUrl = await uploadAvatarIfNeeded();

      const payload = {
        id: user.id,
        name: values.name,
        university: values.university?.trim() || null,
        company: values.company?.trim() || null,
        linkedin_url: values.linkedinUrl?.trim() || null,
        bio: values.bio?.trim() || null,
        avatar_url: nextAvatarUrl,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("profiles").upsert(payload, { onConflict: "id" });
      if (error) throw error;

      setAvatarFile(null);
      setAvatarPreviewUrl(null);
      setAvatarUrl(nextAvatarUrl);

      toast({ title: "Profile saved", description: "Your changes have been updated." });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Save profile error:", err);
      toast({ title: "Couldn’t save profile", description: message, variant: "destructive" });
    }
  }

  async function onEnableNotifications() {
    setEnablingNotifications(true);
    try {
      const result = await ensurePushSubscription();
      if (!result.ok) {
        const message =
          result.reason === "unsupported"
            ? "This device/browser doesn’t support push notifications."
            : result.reason === "denied"
              ? "Notification permission was denied."
              : result.error instanceof Error
                ? result.error.message
                : "Couldn’t enable notifications.";

        toast({ title: "Notifications not enabled", description: message, variant: "destructive" });
        return;
      }

      toast({
        title: "Notifications enabled",
        description: "You’re subscribed and can receive push notifications.",
      });
    } finally {
      setEnablingNotifications(false);
    }
  }

  async function onSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast({ title: "Signed out" });
      setLocation("/login");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Sign out error:", err);
      toast({ title: "Couldn’t sign out", description: message, variant: "destructive" });
    } finally {
      setSigningOut(false);
    }
  }

  const currentName = form.watch("name") || "User";

  return (
    <motion.div className="space-y-8" variants={containerVariants} initial="hidden" animate="visible">
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-serif font-semibold text-white tracking-tight flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-primary shrink-0" aria-hidden />
          Settings
        </h1>
        <p className="text-white/60 mt-1">Manage your profile details.</p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="flex flex-row items-center gap-3 pb-4">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base text-card-foreground">Profile</CardTitle>
              <CardDescription className="text-card-foreground/50 text-sm">
                What other people see about you.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6">
              <Avatar className="h-16 w-16 border border-border/50">
                <AvatarImage src={avatarPreviewUrl ?? avatarUrl ?? undefined} alt={currentName} />
                <AvatarFallback className="bg-muted text-muted-foreground font-semibold">
                  {initialsFromName(currentName)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-card-foreground truncate">{currentName}</p>
                <p className="text-sm text-card-foreground/60 truncate">{email || "—"}</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="border-border/50"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="btn-upload-avatar"
                >
                  <Camera className="w-4 h-4" />
                  Add photo
                </Button>
              </div>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Name</label>
                  <Input
                    className="bg-background border-border/50"
                    disabled={loadingProfile}
                    {...form.register("name")}
                    data-testid="profile-name"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Email</label>
                  <Input
                    className="bg-background border-border/50"
                    value={email}
                    disabled
                    readOnly
                    data-testid="profile-email"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">University</label>
                  <Input
                    className="bg-background border-border/50"
                    disabled={loadingProfile}
                    {...form.register("university")}
                    data-testid="profile-university"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-card-foreground">Company</label>
                  <Input
                    className="bg-background border-border/50"
                    disabled={loadingProfile}
                    {...form.register("company")}
                    data-testid="profile-company"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-card-foreground flex items-center gap-2">
                    <LinkIcon className="w-4 h-4 text-muted-foreground" />
                    LinkedIn URL
                  </label>
                  <Input
                    className="bg-background border-border/50"
                    placeholder="https://www.linkedin.com/in/your-handle"
                    disabled={loadingProfile}
                    {...form.register("linkedinUrl")}
                    data-testid="profile-linkedin"
                  />
                  {form.formState.errors.linkedinUrl && (
                    <p className="text-sm text-destructive">{form.formState.errors.linkedinUrl.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-card-foreground">Bio</label>
                <Textarea
                  className="min-h-[120px] bg-background border-border/50 resize-y"
                  placeholder="A short bio about you…"
                  disabled={loadingProfile}
                  {...form.register("bio")}
                  data-testid="profile-bio"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/30">
                <Button
                  type="submit"
                  className="px-6"
                  disabled={loadingProfile || form.formState.isSubmitting}
                  data-testid="btn-save-profile"
                >
                  <Save className="w-4 h-4" />
                  {form.formState.isSubmitting ? "Saving…" : "Save"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-primary/60 w-full" />
          <CardHeader className="pb-4">
            <CardTitle className="text-base text-card-foreground">Notifications</CardTitle>
            <CardDescription className="text-card-foreground/50 text-sm">
              Enable push notifications for reminders and updates.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-card-foreground/70">
              If you’re on iPhone, install the app to your home screen first.
            </div>
            <Button
              type="button"
              onClick={onEnableNotifications}
              disabled={enablingNotifications}
              data-testid="btn-enable-notifications"
            >
              {enablingNotifications ? "Enabling…" : "Enable notifications"}
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
          <div className="h-2 bg-destructive/70 w-full" />
          <CardHeader className="pb-4">
            <CardTitle className="text-base text-card-foreground">Account</CardTitle>
            <CardDescription className="text-card-foreground/50 text-sm">
              Sign out of this device.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-end">
            <Button
              type="button"
              variant="destructive"
              onClick={onSignOut}
              disabled={signingOut}
              data-testid="btn-sign-out"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
