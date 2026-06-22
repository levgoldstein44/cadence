import { useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { ArrowLeft, Pencil } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export default function JabbcoEditSupplier() {
  const [, params] = useRoute("/suppliers/:id/edit");
  const { getSupplier, updateSupplier } = useJabbco();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const supplier = params?.id ? getSupplier(params.id) : undefined;

  const [name, setName] = useState(supplier?.name ?? "");
  const [city, setCity] = useState(supplier?.city ?? "");
  const [state, setStateVal] = useState(supplier?.state ?? "");
  const [primaryContact, setPrimaryContact] = useState(supplier?.primaryContact ?? "");
  const [role, setRole] = useState(supplier?.role ?? "");
  const [phone, setPhone] = useState(supplier?.phone ?? "");
  const [email, setEmail] = useState(supplier?.email ?? "");
  const [website, setWebsite] = useState(supplier?.website ?? "");
  const [products, setProducts] = useState(supplier?.products ?? "");
  const [relationshipNotes, setRelationshipNotes] = useState(supplier?.relationshipNotes ?? "");
  const [followUpDate, setFollowUpDate] = useState(supplier?.nextFollowUpDate.slice(0, 10) ?? "");

  if (!supplier) {
    return (
      <div className="text-center py-16">
        <p className="text-[#1a1f4e]/60 mb-4">Supplier not found.</p>
        <Link href="/suppliers" className="text-[#2e3192] font-medium hover:underline">Back to suppliers</Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateSupplier(supplier.id, {
      name: name.trim(),
      city: city.trim(),
      state: state.trim().toUpperCase(),
      primaryContact: primaryContact.trim(),
      role: role.trim(),
      phone: phone.trim(),
      email: email.trim(),
      website: website.trim() || undefined,
      products: products.trim(),
      relationshipNotes: relationshipNotes.trim() || undefined,
      nextFollowUpDate: new Date(followUpDate).toISOString(),
    });
    toast({ title: "Supplier updated", description: `${name} saved successfully.` });
    setLocation(`/suppliers/${supplier.id}`);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href={`/suppliers/${supplier.id}`} className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        Back to profile
      </Link>
      <div>
        <h1 className="text-3xl font-bold text-[#2e3192] flex items-center gap-3">
          <Pencil className="w-7 h-7 text-[#d14b3b]" />
          Edit supplier
        </h1>
      </div>
      <Card className="border-[#d8dce8] bg-white">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Supplier name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-white" required />
              </div>
              <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" value={state} onChange={(e) => setStateVal(e.target.value)} className="bg-white" maxLength={2} /></div>
              <div className="space-y-2"><Label htmlFor="contact">Primary contact</Label><Input id="contact" value={primaryContact} onChange={(e) => setPrimaryContact(e.target.value)} className="bg-white" required /></div>
              <div className="space-y-2"><Label htmlFor="role">Role</Label><Input id="role" value={role} onChange={(e) => setRole(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="website">Website</Label><Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="products">Products</Label><Input id="products" value={products} onChange={(e) => setProducts(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="followUp">Next follow-up</Label><Input id="followUp" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="bg-white" required /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="notes">Standing notes</Label><Textarea id="notes" value={relationshipNotes} onChange={(e) => setRelationshipNotes(e.target.value)} className="bg-white min-h-[80px]" /></div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-[#2e3192] hover:bg-[#252878] text-white">Save changes</Button>
              <Button type="button" variant="outline" onClick={() => setLocation(`/suppliers/${supplier.id}`)}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
