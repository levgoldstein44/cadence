import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, Factory, Download } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, match: (loc: string) => loc === "/" },
  { href: "/customers", label: "Customers", icon: Users, match: (loc: string) => loc.startsWith("/customers") || loc === "/add-customer" },
  { href: "/suppliers", label: "Suppliers", icon: Factory, match: (loc: string) => loc.startsWith("/suppliers") || loc === "/add-supplier" },
  { href: "/data", label: "Export", icon: Download, match: (loc: string) => loc === "/data" },
];

export function JabbcoLayout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="jabbco-theme min-h-[100dvh] w-full flex flex-col md:flex-row bg-[#f4f6f9] text-[#1a1f4e] font-sans">
      <aside className="hidden md:flex flex-col w-72 border-r border-[#d8dce8] bg-white p-6 sticky top-0 h-[100dvh]">
        <Link href="/" className="block mb-8">
          <img src="/jabbco-logo.png" alt="CD Jabbco — car hauling equipment" className="w-full max-w-[220px] h-auto" />
        </Link>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(location);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? "bg-[#2e3192]/10 text-[#2e3192] font-medium" : "text-[#1a1f4e]/70 hover:bg-[#f4f6f9] hover:text-[#1a1f4e]"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <p className="text-xs text-[#1a1f4e]/45 mt-auto leading-relaxed">
          Relationship notes for customers &amp; suppliers
          <br />
          Pricing &amp; quotes stay in Excel
        </p>
      </aside>

      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <header className="md:hidden sticky top-0 z-40 bg-white border-b border-[#d8dce8] px-4 py-3 flex items-center justify-between gap-3">
          <Link href="/"><img src="/jabbco-logo.png" alt="CD Jabbco" className="h-10 w-auto" /></Link>
        </header>
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-10">{children}</div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-[#d8dce8] bg-white z-50 px-2 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.match(location);
          return (
            <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-0.5 px-2 py-1 ${isActive ? "text-[#d14b3b]" : "text-[#1a1f4e]/50"}`}>
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
