import { useState } from "react";
import { Link } from "wouter";
import { format, isBefore } from "date-fns";
import { Search, ChevronRight, Factory, Plus, AlertCircle } from "lucide-react";
import { useJabbco } from "@/contexts/JabbcoContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function JabbcoSuppliers() {
  const { suppliers } = useJabbco();
  const [search, setSearch] = useState("");
  const today = new Date();

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.primaryContact.toLowerCase().includes(search.toLowerCase()) ||
      s.city.toLowerCase().includes(search.toLowerCase()) ||
      s.state.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#2e3192] tracking-tight flex items-center gap-3">
            <Factory className="w-8 h-8 text-[#d14b3b]" />
            Suppliers
          </h1>
          <p className="text-[#1a1f4e]/65 mt-1">
            OEM and manufacturing partners — Cottrell (GA), Sun Country (AZ), and more.
          </p>
        </div>
        <Link href="/add-supplier">
          <Button className="bg-[#2e3192] hover:bg-[#252878] text-white gap-2">
            <Plus className="w-4 h-4" />
            Add supplier
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1a1f4e]/40" />
        <Input
          placeholder="Search supplier, contact, or location..."
          className="pl-9 bg-white border-[#d8dce8] h-11"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filtered.map((s) => {
          const isOverdue = isBefore(new Date(s.nextFollowUpDate), today);
          return (
            <Link
              key={s.id}
              href={`/suppliers/${s.id}`}
              className="block rounded-xl border border-[#d8dce8] bg-white p-5 hover:border-[#2e3192]/35 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="font-semibold text-[#1a1f4e] text-lg">{s.name}</h2>
                    {isOverdue && (
                      <Badge variant="outline" className="border-[#d14b3b]/40 text-[#d14b3b] text-xs gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Follow-up due
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-[#1a1f4e]/70">
                    {s.primaryContact} · {s.role}
                  </p>
                  <p className="text-sm text-[#1a1f4e]/55 mt-1">
                    {s.city}, {s.state}
                  </p>
                  <p className="text-sm text-[#1a1f4e]/55 mt-2">{s.products}</p>
                  {s.relationshipNotes && (
                    <p className="text-xs text-[#1a1f4e]/45 mt-2 line-clamp-2">{s.relationshipNotes}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[#1a1f4e]/50">Last contact</p>
                  <p className="text-sm font-medium text-[#2e3192]">
                    {format(new Date(s.lastContactDate), "MMM d")}
                  </p>
                  <p className="text-xs text-[#1a1f4e]/50 mt-2">Follow-up</p>
                  <p className="text-sm text-[#1a1f4e]/65">{format(new Date(s.nextFollowUpDate), "MMM d")}</p>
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
