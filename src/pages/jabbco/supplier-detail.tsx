import { Link, useRoute } from "wouter";
import { format, isBefore } from "date-fns";
import { ArrowLeft, Mail, Phone, MapPin, Pencil, CheckCircle, Plus, ExternalLink } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { TOUCHPOINT_LABELS } from "@/data/jabbcoData";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function JabbcoSupplierDetail() {
  const [, params] = useRoute("/suppliers/:id");
  const { getSupplier, completeSupplierFollowUp } = useJabbco();
  const { toast } = useToast();

  const supplier = params?.id ? getSupplier(params.id) : undefined;
  const isOverdue = supplier ? isBefore(new Date(supplier.nextFollowUpDate), new Date()) : false;

  if (!supplier) {
    return (
      <div className="text-center py-16">
        <p className="text-[#1a1f4e]/60 mb-4">Supplier not found.</p>
        <Link href="/suppliers" className="text-[#2e3192] font-medium hover:underline">
          Back to suppliers
        </Link>
      </div>
    );
  }

  function handleCompleteFollowUp() {
    completeSupplierFollowUp(supplier.id, 30);
    toast({ title: "Follow-up scheduled", description: "Next check-in set for 30 days from today." });
  }

  return (
    <article className="space-y-6">
      <Link href="/suppliers" className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        All suppliers
      </Link>

      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="outline" className="border-[#2e3192]/30 text-[#2e3192]">
              {supplier.city}, {supplier.state}
            </Badge>
            {isOverdue && (
              <Badge variant="outline" className="border-[#d14b3b]/40 text-[#d14b3b]">
                Follow-up overdue
              </Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold text-[#2e3192]">{supplier.name}</h1>
          <p className="text-[#1a1f4e]/70 mt-1">{supplier.products}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/suppliers/${supplier.id}/log-note`}>
            <Button className="bg-[#d14b3b] hover:bg-[#b83f32] text-white gap-2">
              <Plus className="w-4 h-4" />
              Log note
            </Button>
          </Link>
          <Link href={`/suppliers/${supplier.id}/edit`}>
            <Button variant="outline" className="gap-2 border-[#2e3192]/30 text-[#2e3192]">
              <Pencil className="w-4 h-4" />
              Edit
            </Button>
          </Link>
        </div>
      </header>

      {isOverdue && (
        <Card className="border-[#d14b3b]/30 bg-[#d14b3b]/5">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-[#1a1f4e]/80">
              Follow-up was due {format(new Date(supplier.nextFollowUpDate), "MMMM d, yyyy")}.
            </p>
            <Button size="sm" onClick={handleCompleteFollowUp} className="bg-[#2e3192] hover:bg-[#252878] gap-2">
              <CheckCircle className="w-4 h-4" />
              Mark complete (+30 days)
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-[#d8dce8] bg-white">
          <CardContent className="p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-[#2e3192]">Primary contact</h2>
            <p className="font-medium text-[#1a1f4e]">{supplier.primaryContact}</p>
            <p className="text-[#1a1f4e]/55">{supplier.role}</p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#d14b3b]" />
              <a href={`tel:${supplier.phone}`} className="hover:text-[#2e3192]">{supplier.phone}</a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#d14b3b]" />
              <a href={`mailto:${supplier.email}`} className="hover:text-[#2e3192]">{supplier.email}</a>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#d14b3b]" />
              {supplier.city}, {supplier.state}
            </p>
            {supplier.website && (
              <a href={supplier.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#2e3192] hover:underline">
                <ExternalLink className="w-3.5 h-3.5" />
                Website
              </a>
            )}
          </CardContent>
        </Card>
        <Card className="border-[#d8dce8] bg-white">
          <CardContent className="p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-[#2e3192]">Relationship</h2>
            <p>
              <span className="text-[#1a1f4e]/55">Last contact: </span>
              {format(new Date(supplier.lastContactDate), "MMMM d, yyyy")}
            </p>
            <p>
              <span className="text-[#1a1f4e]/55">Next follow-up: </span>
              {format(new Date(supplier.nextFollowUpDate), "MMMM d, yyyy")}
            </p>
            <p>
              <span className="text-[#1a1f4e]/55">Notes on file: </span>
              {supplier.touchpoints.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {supplier.relationshipNotes && (
        <Card className="border-[#d8dce8] bg-white">
          <CardContent className="p-5">
            <h2 className="font-semibold text-[#2e3192] mb-2">Standing notes</h2>
            <p className="text-sm text-[#1a1f4e]/75">{supplier.relationshipNotes}</p>
          </CardContent>
        </Card>
      )}

      <section>
        <h2 className="text-lg font-semibold text-[#2e3192] mb-3">Conversation history</h2>
        {supplier.touchpoints.length === 0 ? (
          <Card className="border-dashed border-[#d8dce8] bg-white">
            <CardContent className="p-8 text-center">
              <p className="text-[#1a1f4e]/55 mb-4">No notes yet.</p>
              <Link href={`/suppliers/${supplier.id}/log-note`}>
                <Button className="bg-[#d14b3b] hover:bg-[#b83f32] text-white">Log first note</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {supplier.touchpoints.map((n) => (
              <Card key={n.id} className="border-[#d8dce8] bg-white">
                <CardContent className="p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs border-[#2e3192]/20 text-[#2e3192]">
                        {TOUCHPOINT_LABELS[n.type]}
                      </Badge>
                      <span className="font-medium text-[#1a1f4e]">{n.summary}</span>
                    </div>
                    <span className="text-[#1a1f4e]/55">{format(new Date(n.date), "MMM d, yyyy")}</span>
                  </div>
                  {n.details && <p className="text-[#1a1f4e]/65">{n.details}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
