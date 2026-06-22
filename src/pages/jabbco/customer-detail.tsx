import { Link, useRoute } from "wouter";
import { format, isBefore } from "date-fns";
import { ArrowLeft, Mail, Phone, MapPin, Pencil, CheckCircle, Plus } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { ACCOUNT_TYPE_LABELS, TOUCHPOINT_LABELS } from "@/data/jabbcoData";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function JabbcoCustomerDetail() {
  const [, params] = useRoute("/customers/:id");
  const { getCustomer, completeCustomerFollowUp } = useJabbco();
  const { toast } = useToast();

  const customer = params?.id ? getCustomer(params.id) : undefined;
  const isOverdue = customer ? isBefore(new Date(customer.nextFollowUpDate), new Date()) : false;

  if (!customer) {
    return (
      <div className="text-center py-16">
        <p className="text-[#1a1f4e]/60 mb-4">Customer not found.</p>
        <Link href="/customers" className="text-[#2e3192] font-medium hover:underline">Back to customers</Link>
      </div>
    );
  }

  function handleCompleteFollowUp() {
    completeCustomerFollowUp(customer.id, 30);
    toast({ title: "Follow-up scheduled", description: "Next check-in set for 30 days from today." });
  }

  return (
    <article className="space-y-6" data-customer-id={customer.id}>
      <Link href="/customers" className="inline-flex items-center gap-2 text-sm text-[#1a1f4e]/60 hover:text-[#2e3192]">
        <ArrowLeft className="w-4 h-4" />
        All customers
      </Link>

      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="outline" className="border-[#d14b3b]/30 text-[#d14b3b]">
              {ACCOUNT_TYPE_LABELS[customer.accountType]}
            </Badge>
            {isOverdue && (
              <Badge variant="outline" className="border-[#d14b3b]/40 text-[#d14b3b]">Follow-up overdue</Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold text-[#2e3192]">{customer.name}</h1>
          <p className="text-lg text-[#1a1f4e]/70 mt-1">{customer.company}</p>
          <p className="text-[#1a1f4e]/55">{customer.role}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/customers/${customer.id}/log-note`}>
            <Button className="bg-[#d14b3b] hover:bg-[#b83f32] text-white gap-2">
              <Plus className="w-4 h-4" />
              Log note
            </Button>
          </Link>
          <Link href={`/customers/${customer.id}/edit`}>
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
              Follow-up was due {format(new Date(customer.nextFollowUpDate), "MMMM d, yyyy")}.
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
            <h2 className="font-semibold text-[#2e3192]">Contact</h2>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#d14b3b]" />
              <a href={`tel:${customer.phone}`} className="hover:text-[#2e3192]">{customer.phone}</a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#d14b3b]" />
              <a href={`mailto:${customer.email}`} className="hover:text-[#2e3192]">{customer.email}</a>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#d14b3b]" />
              {customer.city}, {customer.state}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#d8dce8] bg-white">
          <CardContent className="p-5 space-y-3 text-sm">
            <h2 className="font-semibold text-[#2e3192]">Relationship</h2>
            <p><span className="text-[#1a1f4e]/55">Last contact: </span>{format(new Date(customer.lastContactDate), "MMMM d, yyyy")}</p>
            <p><span className="text-[#1a1f4e]/55">Next follow-up: </span>{format(new Date(customer.nextFollowUpDate), "MMMM d, yyyy")}</p>
            <p><span className="text-[#1a1f4e]/55">Notes on file: </span>{customer.touchpoints.length}</p>
          </CardContent>
        </Card>
      </div>

      {customer.relationshipNotes && (
        <Card className="border-[#d8dce8] bg-white">
          <CardContent className="p-5">
            <h2 className="font-semibold text-[#2e3192] mb-2">Standing notes</h2>
            <p className="text-sm text-[#1a1f4e]/75">{customer.relationshipNotes}</p>
          </CardContent>
        </Card>
      )}

      <section>
        <h2 className="text-lg font-semibold text-[#2e3192] mb-3">Conversation history</h2>
        {customer.touchpoints.length === 0 ? (
          <Card className="border-dashed border-[#d8dce8] bg-white">
            <CardContent className="p-8 text-center">
              <p className="text-[#1a1f4e]/55 mb-4">No notes yet — log calls, emails, and meetings here.</p>
              <Link href={`/customers/${customer.id}/log-note`}>
                <Button className="bg-[#d14b3b] hover:bg-[#b83f32] text-white">Log first note</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {customer.touchpoints.map((n) => (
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
