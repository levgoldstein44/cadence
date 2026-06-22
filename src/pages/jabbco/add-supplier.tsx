import { useState } from "react";
import { Link, useLocation } from "wouter";
import { format, addDays } from "date-fns";
import { Factory, ArrowLeft } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function JabbcoAddSupplier() {
  const { addSupplier } = useJabbco();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [state, setStateVal] = useState("");
  const [primaryContact, setPrimaryContact] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [products, setProducts] = useState("");
  const [relationshipNotes, setRelationshipNotes] = useState("");
  const [followUpDays, setFollowUpDays] = useState("30");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !primaryContact.trim()) {
      toast({ title: "Missing fields", description: "Supplier name and primary contact are required.", variant: "destructive" });
      return;
    }

    const supplier = addSupplier({
      name,
      city,
      state: state,
      primaryContact,
      role,
      phone,
      email,
      website,
      products,
      relationshipNotes,
      nextFollowUpDate: addDays(new Date(), Number(followUpDays) || 30).toISOString(),
    });

    toast({ title: "Supplier added", description: `${supplier.name} is now in your supplier list.` });
    setLocation(`/suppliers/${supplier.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/suppliers" className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        Back to suppliers
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#2e3192] flex items-center gap-3">
          <Factory className="w-8 h-8 text-[#d14b3b]" />
          Add supplier
        </h1>
        <p className="text-[#1a1f4e]/65 mt-1">Track OEM and manufacturing partners alongside your customers.</p>
      </div>

      <Card className="border-[#d8dce8] bg-white">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Supplier name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-white" placeholder="Cottrell" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="bg-white" placeholder="Gainesville" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" value={state} onChange={(e) => setStateVal(e.target.value)} className="bg-white" placeholder="GA" maxLength={2} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact">Primary contact *</Label>
                <Input id="contact" value={primaryContact} onChange={(e) => setPrimaryContact(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} className="bg-white" placeholder="Regional Sales Manager" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="bg-white" placeholder="https://..." />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="products">Products / relationship</Label>
                <Input id="products" value={products} onChange={(e) => setProducts(e.target.value)} className="bg-white" placeholder="Car haulers, stingers, wedges..." />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>First follow-up in</Label>
                <Select value={followUpDays} onValueChange={setFollowUpDays}>
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="14">14 days ({format(addDays(new Date(), 14), "MMM d")})</SelectItem>
                    <SelectItem value="30">30 days ({format(addDays(new Date(), 30), "MMM d")})</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Standing notes</Label>
                <Textarea id="notes" value={relationshipNotes} onChange={(e) => setRelationshipNotes(e.target.value)} className="bg-white min-h-[80px]" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-[#2e3192] hover:bg-[#252878] text-white">Save supplier</Button>
              <Button type="button" variant="outline" onClick={() => setLocation("/suppliers")}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
