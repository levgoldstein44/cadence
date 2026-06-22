import { useEffect, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { format, addDays } from "date-fns";
import { MessageSquare, ArrowLeft } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { TOUCHPOINT_LABELS, type TouchpointType } from "@/data/jabbcoData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export function CustomerLogNote() {
  const [, params] = useRoute("/customers/:id/log-note");
  return <LogNoteForm kind="customer" id={params?.id} backHref={params?.id ? `/customers/${params.id}` : "/customers"} />;
}

export function SupplierLogNote() {
  const [, params] = useRoute("/suppliers/:id/log-note");
  return <LogNoteForm kind="supplier" id={params?.id} backHref={params?.id ? `/suppliers/${params.id}` : "/suppliers"} />;
}

function LogNoteForm({
  kind,
  id,
  backHref,
}: {
  kind: "customer" | "supplier";
  id?: string;
  backHref: string;
}) {
  const { customers, suppliers, getCustomer, getSupplier, logCustomerNote, logSupplierNote } = useJabbco();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const list = kind === "customer" ? customers : suppliers;
  const [entityId, setEntityId] = useState(id ?? list[0]?.id ?? "");
  const entity = kind === "customer" ? getCustomer(entityId) : getSupplier(entityId);

  const [noteDate, setNoteDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [type, setType] = useState<TouchpointType>("call");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [followUpDays, setFollowUpDays] = useState("30");

  useEffect(() => {
    if (id) setEntityId(id);
  }, [id]);

  const displayName =
    kind === "customer"
      ? entity && "name" in entity
        ? `${entity.name} — ${entity.company}`
        : ""
      : entity && "name" in entity
        ? entity.name
        : "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!entityId || !summary.trim()) {
      toast({ title: "Missing fields", description: "Select a contact and enter a summary.", variant: "destructive" });
      return;
    }

    const input = {
      date: new Date(noteDate).toISOString(),
      type,
      summary,
      details,
      nextFollowUpDate: addDays(new Date(), Number(followUpDays) || 30).toISOString(),
    };

    if (kind === "customer") {
      logCustomerNote(entityId, input);
      toast({ title: "Note saved", description: `Logged for ${displayName}.` });
      setLocation(`/customers/${entityId}`);
    } else {
      logSupplierNote(entityId, input);
      toast({ title: "Note saved", description: `Logged for ${displayName}.` });
      setLocation(`/suppliers/${entityId}`);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#2e3192] flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-[#d14b3b]" />
          Log note
        </h1>
        <p className="text-[#1a1f4e]/65 mt-1">
          Record a call, email, meeting, or conversation — pricing stays in Excel, relationships live here.
        </p>
      </div>

      <Card className="border-[#d8dce8] bg-white">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label>{kind === "customer" ? "Customer" : "Supplier"}</Label>
              <Select value={entityId} onValueChange={setEntityId} disabled={Boolean(id)}>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {list.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {kind === "customer"
                        ? `${(item as { name: string; company: string }).name} — ${(item as { company: string }).company}`
                        : (item as { name: string }).name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={noteDate} onChange={(e) => setNoteDate(e.target.value)} className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as TouchpointType)}>
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(TOUCHPOINT_LABELS) as TouchpointType[]).map((t) => (
                      <SelectItem key={t} value={t}>
                        {TOUCHPOINT_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="summary">Summary *</Label>
                <Input id="summary" value={summary} onChange={(e) => setSummary(e.target.value)} className="bg-white" placeholder="Quick headline for this touchpoint" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="details">Details</Label>
                <Textarea id="details" value={details} onChange={(e) => setDetails(e.target.value)} className="bg-white min-h-[100px]" placeholder="What was discussed? Next steps? Personal details to remember?" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Schedule next follow-up in</Label>
                <Select value={followUpDays} onValueChange={setFollowUpDays}>
                  <SelectTrigger className="bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="14">14 days</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                    <SelectItem value="60">60 days</SelectItem>
                    <SelectItem value="90">90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" className="bg-[#2e3192] hover:bg-[#252878] text-white">
                Save note
              </Button>
              <Button type="button" variant="outline" onClick={() => setLocation(backHref)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
