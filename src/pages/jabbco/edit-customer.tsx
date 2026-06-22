import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Pencil } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "@/data/jabbcoData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function JabbcoEditCustomer() {
  const [, params] = useRoute("/customers/:id/edit");
  const { getCustomer, updateCustomer } = useJabbco();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const customer = params?.id ? getCustomer(params.id) : undefined;

  const [name, setName] = useState(customer?.name ?? "");
  const [company, setCompany] = useState(customer?.company ?? "");
  const [role, setRole] = useState(customer?.role ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [city, setCity] = useState(customer?.city ?? "");
  const [state, setStateVal] = useState(customer?.state ?? "");
  const [accountType, setAccountType] = useState<AccountType>(customer?.accountType ?? "dealer");
  const [relationshipNotes, setRelationshipNotes] = useState(customer?.relationshipNotes ?? "");
  const [followUpDate, setFollowUpDate] = useState(customer?.nextFollowUpDate.slice(0, 10) ?? "");

  if (!customer) {
    return (
      <div className="text-center py-16">
        <p className="text-[#1a1f4e]/60 mb-4">Customer not found.</p>
        <Link href="/customers" className="text-[#2e3192] font-medium hover:underline">Back to customers</Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateCustomer(customer.id, {
      name: name.trim(),
      company: company.trim(),
      role: role.trim(),
      phone: phone.trim(),
      email: email.trim(),
      city: city.trim(),
      state: state.trim().toUpperCase(),
      accountType,
      relationshipNotes: relationshipNotes.trim() || undefined,
      nextFollowUpDate: new Date(followUpDate).toISOString(),
    });
    toast({ title: "Customer updated", description: `${name} saved successfully.` });
    setLocation(`/customers/${customer.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href={`/customers/${customer.id}`} className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        Back to profile
      </Link>
      <div>
        <h1 className="text-3xl font-bold text-[#2e3192] flex items-center gap-3">
          <Pencil className="w-7 h-7 text-[#d14b3b]" />
          Edit customer
        </h1>
        <p className="text-[#1a1f4e]/65 mt-1">{customer.company}</p>
      </div>
      <Card className="border-[#d8dce8] bg-white">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="name">Contact name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-white" required /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="company">Company</Label><Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} className="bg-white" required /></div>
              <div className="space-y-2"><Label htmlFor="role">Role</Label><Input id="role" value={role} onChange={(e) => setRole(e.target.value)} className="bg-white" /></div>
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
              <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" value={state} onChange={(e) => setStateVal(e.target.value)} className="bg-white" maxLength={2} /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="followUp">Next follow-up</Label><Input id="followUp" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="bg-white" required /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="notes">Standing notes</Label><Textarea id="notes" value={relationshipNotes} onChange={(e) => setRelationshipNotes(e.target.value)} className="bg-white min-h-[80px]" /></div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-[#2e3192] hover:bg-[#252878] text-white">Save changes</Button>
              <Button type="button" variant="outline" onClick={() => setLocation(`/customers/${customer.id}`)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
