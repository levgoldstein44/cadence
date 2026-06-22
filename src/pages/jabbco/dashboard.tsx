import { Link } from "wouter";
import { format, isBefore, addDays, isWithinInterval } from "date-fns";
import { Users, Factory, AlertCircle, Phone, Plus, MessageSquare } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { JABBCO_BRAND, TOUCHPOINT_LABELS } from "@/data/jabbcoData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type RecentNote = {
  id: string;
  date: string;
  summary: string;
  type: string;
  entityName: string;
  entityKind: "customer" | "supplier";
  entityId: string;
};

export default function JabbcoDashboard() {
  const { customers, suppliers } = useJabbco();
  const today = new Date();

  const overdueCustomers = customers.filter((c) => isBefore(new Date(c.nextFollowUpDate), today));
  const overdueSuppliers = suppliers.filter((s) => isBefore(new Date(s.nextFollowUpDate), today));
  const totalOverdue = overdueCustomers.length + overdueSuppliers.length;

  const upcomingCustomers = customers.filter((c) =>
    isWithinInterval(new Date(c.nextFollowUpDate), { start: today, end: addDays(today, 14) }) &&
    !isBefore(new Date(c.nextFollowUpDate), today),
  );

  const recentNotes: RecentNote[] = [
    ...customers.flatMap((c) =>
      c.touchpoints.map((n) => ({
        id: n.id,
        date: n.date,
        summary: n.summary,
        type: n.type,
        entityName: `${c.name} (${c.company})`,
        entityKind: "customer" as const,
        entityId: c.id,
      })),
    ),
    ...suppliers.flatMap((s) =>
      s.touchpoints.map((n) => ({
        id: n.id,
        date: n.date,
        summary: n.summary,
        type: n.type,
        entityName: s.name,
        entityKind: "supplier" as const,
        entityId: s.id,
      })),
    ),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-[#d14b3b] mb-1">{JABBCO_BRAND.tagline}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#2e3192] tracking-tight">Relationship Hub</h1>
          <p className="text-[#1a1f4e]/65 mt-2 max-w-xl">
            Manage customer and supplier relationships. Quotes and pricing stay in Excel — this is your notes and follow-up command center.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/customers">
            <Button className="bg-[#2e3192] hover:bg-[#252878] text-white gap-2">
              <Users className="w-4 h-4" />
              Customers
            </Button>
          </Link>
          <Link href="/suppliers">
            <Button variant="outline" className="border-[#2e3192]/30 text-[#2e3192] gap-2">
              <Factory className="w-4 h-4" />
              Suppliers
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#d8dce8] bg-white shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-[#1a1f4e]/60 mb-1">Customers</p>
            <p className="text-3xl font-bold text-[#2e3192]">{customers.length}</p>
          </CardContent>
        </Card>
        <Card className="border-[#d8dce8] bg-white shadow-sm">
          <CardContent className="p-5">
            <p className="text-sm text-[#1a1f4e]/60 mb-1">Suppliers</p>
            <p className="text-3xl font-bold text-[#2e3192]">{suppliers.length}</p>
          </CardContent>
        </Card>
        <Card className="border-[#d8dce8] bg-white shadow-sm sm:col-span-2">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-1">
              <AlertCircle className="w-5 h-5 text-[#d14b3b]" />
              <p className="text-sm text-[#1a1f4e]/60">Follow-ups overdue</p>
            </div>
            <p className="text-3xl font-bold text-[#d14b3b]">{totalOverdue}</p>
            <p className="text-xs text-[#1a1f4e]/45 mt-1">
              {overdueCustomers.length} customer · {overdueSuppliers.length} supplier
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-[#2e3192] flex items-center gap-2">
              <Users className="w-5 h-5" />
              Customer follow-ups
            </h2>
            <Link href="/add-customer" className="text-sm text-[#2e3192] hover:underline flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </Link>
          </div>
          <div className="space-y-2">
            {(overdueCustomers.length ? overdueCustomers : upcomingCustomers).slice(0, 4).map((c) => (
              <Link key={c.id} href={`/customers/${c.id}`} className="block rounded-xl border border-[#d8dce8] bg-white p-4 hover:border-[#2e3192]/30 transition-colors">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-[#1a1f4e]/60">{c.company}</p>
                  </div>
                  <Badge variant="outline" className={isBefore(new Date(c.nextFollowUpDate), today) ? "border-[#d14b3b]/40 text-[#d14b3b]" : ""}>
                    {format(new Date(c.nextFollowUpDate), "MMM d")}
                  </Badge>
                </div>
              </Link>
            ))}
            {customers.length === 0 && <p className="text-sm text-[#1a1f4e]/50">No customers yet.</p>}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-[#2e3192] flex items-center gap-2">
              <Factory className="w-5 h-5" />
              Supplier follow-ups
            </h2>
            <Link href="/suppliers" className="text-sm text-[#2e3192] hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {suppliers.map((s) => (
              <Link key={s.id} href={`/suppliers/${s.id}`} className="block rounded-xl border border-[#d8dce8] bg-white p-4 hover:border-[#2e3192]/30 transition-colors">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-[#1a1f4e]/60">{s.city}, {s.state} · {s.primaryContact}</p>
                  </div>
                  <Badge variant="outline" className={isBefore(new Date(s.nextFollowUpDate), today) ? "border-[#d14b3b]/40 text-[#d14b3b]" : ""}>
                    {format(new Date(s.nextFollowUpDate), "MMM d")}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {recentNotes.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-[#2e3192] mb-3 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Recent notes
          </h2>
          <div className="space-y-2">
            {recentNotes.map((n) => (
              <Link
                key={n.id}
                href={n.entityKind === "customer" ? `/customers/${n.entityId}` : `/suppliers/${n.entityId}`}
                className="block rounded-xl border border-[#d8dce8] bg-white p-4 hover:border-[#2e3192]/30 transition-colors"
              >
                <div className="flex flex-wrap justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{TOUCHPOINT_LABELS[n.type as keyof typeof TOUCHPOINT_LABELS]}</Badge>
                    <span className="font-medium text-sm">{n.summary}</span>
                  </div>
                  <span className="text-xs text-[#1a1f4e]/50">{format(new Date(n.date), "MMM d")}</span>
                </div>
                <p className="text-xs text-[#1a1f4e]/55">
                  {n.entityKind === "customer" ? "Customer" : "Supplier"}: {n.entityName}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-[#d8dce8] bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2e3192] mb-1 flex items-center gap-2">
            <Phone className="w-5 h-5" />
            CD Jabbco Sales
          </h2>
          <p className="text-[#1a1f4e]/70 text-sm">{JABBCO_BRAND.phone} · {JABBCO_BRAND.email}</p>
        </div>
      </section>
    </div>
  );
}
