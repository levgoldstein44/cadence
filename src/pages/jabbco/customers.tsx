import { useState } from "react";
import { Link } from "wouter";
import { format, isBefore } from "date-fns";
import { Search, ChevronRight, Users, Plus, AlertCircle } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { ACCOUNT_TYPE_LABELS, type AccountType } from "@/data/jabbcoData";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function JabbcoCustomers() {
  const { customers } = useJabbco();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<AccountType | "all">("all");
  const [sortBy, setSortBy] = useState<"follow-up" | "last-contact" | "name">("follow-up");
  const today = new Date();

  const filtered = customers
    .filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.company.toLowerCase().includes(search.toLowerCase()) ||
        c.city.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || c.accountType === typeFilter;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === "last-contact") return new Date(b.lastContactDate).getTime() - new Date(a.lastContactDate).getTime();
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(a.nextFollowUpDate).getTime() - new Date(b.nextFollowUpDate).getTime();
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2e3192] tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-[#d14b3b]" />
            Customers
          </h1>
          <p className="text-[#1a1f4e]/65 mt-1">
            Buyers and accounts you sell to — relationship notes, not pricing (that stays in Excel).
          </p>
        </div>
        <Link href="/add-customer">
          <Button className="bg-[#2e3192] hover:bg-[#252878] text-white gap-2">
            <Plus className="w-4 h-4" />
            Add customer
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1a1f4e]/40" />
          <Input placeholder="Search name, company, or city..." className="pl-9 bg-white border-[#d8dce8] h-11" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as AccountType | "all")}>
          <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#d8dce8] h-11"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((t) => (
              <SelectItem key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
          <SelectTrigger className="w-full sm:w-[160px] bg-white border-[#d8dce8] h-11"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="follow-up">Follow-up date</SelectItem>
            <SelectItem value="last-contact">Last contact</SelectItem>
            <SelectItem value="name">Name</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map((c) => {
          const isOverdue = isBefore(new Date(c.nextFollowUpDate), today);
          return (
            <Link key={c.id} href={`/customers/${c.id}`} className="block rounded-xl border border-[#d8dce8] bg-white p-5 hover:border-[#2e3192]/35 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="font-semibold text-[#1a1f4e]">{c.name}</h2>
                    <Badge variant="outline" className="border-[#2e3192]/25 text-[#2e3192] text-xs">{ACCOUNT_TYPE_LABELS[c.accountType]}</Badge>
                    {isOverdue && (
                      <Badge variant="outline" className="border-[#d14b3b]/40 text-[#d14b3b] text-xs gap-1">
                        <AlertCircle className="w-3 h-3" /> Overdue
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-[#1a1f4e]/70">{c.company} · {c.role}</p>
                  <p className="text-sm text-[#1a1f4e]/55 mt-1">{c.city}, {c.state}</p>
                  {c.relationshipNotes && <p className="text-xs text-[#1a1f4e]/45 mt-2 line-clamp-2">{c.relationshipNotes}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#1a1f4e]/50">Last contact</p>
                  <p className="text-sm font-medium text-[#2e3192]">{format(new Date(c.lastContactDate), "MMM d")}</p>
                  <p className="text-xs text-[#1a1f4e]/50 mt-2">Follow-up</p>
                  <p className="text-sm text-[#1a1f4e]/65">{format(new Date(c.nextFollowUpDate), "MMM d")}</p>
                  <ChevronRight className="w-5 h-5 text-[#1a1f4e]/30 mt-2 ml-auto" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
