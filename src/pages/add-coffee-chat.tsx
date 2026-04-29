import React from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon, Coffee, FileText, User } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  company: z.string().trim().max(100).optional(),
  date: z.date({ required_error: "A date is required." }),
  type: z.enum(["in-person", "virtual"], { required_error: "Please select a meeting type." }),
  notes: z.string().min(5, { message: "Notes must be at least 5 characters." }),
  relationshipType: z.enum(["mentor", "peer", "advisee", "advisor", "colleague", "collaborator"], {
    required_error: "Please select a relationship type.",
  }),
  cadence: z.enum(["monthly", "quarterly", "bi-annual"], {
    required_error: "Please select a follow-up cadence.",
  }),
});

export default function AddCoffeeChat() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      company: "",
      notes: "",
      type: "virtual",
      relationshipType: "peer",
      cadence: "quarterly",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        title: "You’re signed out",
        description: "Please sign in again.",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }

    const supabase = createClient();

    const { error } = await supabase.from("connections").insert([
      {
        user_id: user.id,
        name: values.name,
        company: values.company?.trim() || null,
        relationship_type: values.relationshipType,
        last_meeting_date: values.date.toISOString(),
        cadence: values.cadence,
        notes: values.notes,
      },
    ]);

    if (error) {
      console.error("Insert error:", error);
      toast({
        title: "Couldn’t save record",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Connection logged",
      description: `Successfully recorded meeting with ${values.name}.`,
    });

    form.reset();
    setLocation("/connections");
  }

  return (
    <motion.div 
      className="max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div>
        <h1 className="text-3xl font-serif font-semibold text-white tracking-tight">Log Meeting</h1>
        <p className="text-white/60 mt-1">Record a coffee chat or meeting to maintain your cadence.</p>
      </div>

      <Card className="bg-card border-border/50 shadow-sm overflow-hidden">
        <div className="h-2 bg-primary w-full" />
        <CardHeader>
          <CardTitle className="text-xl font-serif">Meeting Details</CardTitle>
          <CardDescription>Capture the essence of your interaction.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Connection Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Jane Doe" className="bg-background border-border/50" {...field} data-testid="input-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Company</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. Google"
                          className="bg-background border-border/50"
                          {...field}
                          value={field.value ?? ""}
                          data-testid="input-company"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col pt-1.5">
                      <FormLabel className="text-card-foreground mb-1">Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "w-full pl-3 text-left font-normal bg-background border-border/50 text-foreground",
                                !field.value && "text-muted-foreground"
                              )}
                              data-testid="btn-date-picker"
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-background text-foreground border-border/50" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Meeting Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border/50 text-foreground" data-testid="select-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background text-foreground border-border/50">
                          <SelectItem value="in-person">In Person</SelectItem>
                          <SelectItem value="virtual">Virtual</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="relationshipType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-card-foreground">Relationship</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border/50 text-foreground" data-testid="select-relationship">
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background text-foreground border-border/50">
                          <SelectItem value="mentor">Mentor</SelectItem>
                          <SelectItem value="advisee">Advisee</SelectItem>
                          <SelectItem value="peer">Peer</SelectItem>
                          <SelectItem value="advisor">Advisor</SelectItem>
                          <SelectItem value="colleague">Colleague</SelectItem>
                          <SelectItem value="collaborator">Collaborator</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="cadence"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-card-foreground">Desired Follow-up Cadence</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-background border-border/50 text-foreground md:w-1/2" data-testid="select-cadence">
                          <SelectValue placeholder="Select cadence" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-background text-foreground border-border/50">
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="bi-annual">Bi-Annually</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>How often do you want to stay in touch?</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-card-foreground">Notes & Insights</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="What did you discuss? Any action items?" 
                        className="min-h-[120px] bg-background border-border/50 resize-y" 
                        {...field} 
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4 pt-4 border-t border-border/30">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setLocation("/connections")}
                  data-testid="btn-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="px-8"
                  disabled={form.formState.isSubmitting}
                  data-testid="btn-submit"
                >
                  {form.formState.isSubmitting ? "Saving..." : "Save Record"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
