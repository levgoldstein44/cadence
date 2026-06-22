import { useState } from "react";
import { Link, useLocation } from "wouter";
import { format, addDays } from "date-fns";
import { UserPlus, ArrowLeft } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "@/data/jabbcoData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function JabbcoAddCustomer() {
  const { addCustomer } = useJabbco();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setStateVal] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("dealer");
  const [relationshipNotes, setRelationshipNotes] = useState("");
  const [followUpDays, setFollowUpDays] = useState("14");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !company.trim()) {
      toast({ title: "Missing fields", description: "Name and company are required.", variant: "destructive" });
      return;
    }

    const customer = addCustomer({
      name,
      company,
      role,
      phone,
      email,
      city,
      state,
      accountType,
      relationshipNotes,
      nextFollowUpDate: addDays(new Date(), Number(followUpDays) || 14).toISOString(),
    });

    toast({ title: "Customer added", description: `${customer.name} at ${customer.company} is in your pipeline.` });
    setLocation(`/customers/${customer.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/customers" className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        Back to customers
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#2e3192] flex items-center gap-3">
          <UserPlus className="w-8 h-8 text-[#d14b3b]" />
          Add customer
        </h1>
        <p className="text-[#1a1f4e]/65 mt-1">Track a new buyer or account — use Excel for quotes, this for the relationship.</p>
      </div>

      <Card className="border-[#d8dce8] bg-white">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Contact name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="company">Company *</Label>
                <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label>Account type</Label>
                <Select value={accountType} onValueChange={(v) => setAccountType(v as AccountType)}>
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((t) => (
                      <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" value={state} onChange={(e) => setStateVal(e.target.value)} className="bg-white" maxLength={2} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>First follow-up in</Label>
                <Select value={followUpDays} onValueChange={setFollowUpDays}>
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days ({format(addDays(new Date(), 7), "MMM d")})</SelectItem>
                    <SelectItem value="14">14 days ({format(addDays(new Date(), 14), "MMM d")})</SelectItem>
                    <SelectItem value="30">30 days ({format(addDays(new Date(), 30), "MMM d")})</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Standing notes</Label>
                <Textarea id="notes" value={relationshipNotes} onChange={(e) => setRelationshipNotes(e.target.value)} className="bg-white min-h-[80px]" placeholder="What they’re looking for, how you met, personal details..." />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-[#2e3192] hover:bg-[#252878] text-white">Save customer</Button>
              <Button type="button" variant="outline" onClick={() => setLocation("/customers")}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
