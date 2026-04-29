import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, PlusCircle, BookOpen, Hexagon, Settings } from "lucide-react";
import { motion } from "framer-motion";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/connections", label: "Connections", icon: Users },
    { href: "/add", label: "Log Chat", icon: PlusCircle },
    { href: "/learn", label: "Learn", icon: BookOpen },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-[100dvh] w-full flex flex-col md:flex-row bg-background text-foreground font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border/40 p-6 sticky top-0 h-[100dvh]">
        <div className="flex items-center gap-3 mb-10 text-primary">
          <Hexagon className="w-8 h-8 fill-primary/10 stroke-primary" />
          <span className="font-serif font-semibold text-xl tracking-wide text-white">Cadence</span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/");
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${isActive ? "bg-primary/10 text-primary" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-white/40 group-hover:text-white"}`} />
                <span className="font-medium text-sm">{item.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTab" 
                    className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                    initial={false}
                  />
                )}
              </Link>
            );
          })}
        </nav>
        
        <div className="mt-auto text-xs text-white/30 px-4">
          <p>Intentional networking.</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border/40 bg-background/95 backdrop-blur-md z-50 px-6 py-4 flex items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href || (location.startsWith(item.href) && item.href !== "/");
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex flex-col items-center gap-1 transition-colors ${isActive ? "text-primary" : "text-white/40 hover:text-white"}`}
              data-testid={`mobile-nav-${item.label.toLowerCase()}`}
            >
              <div className={`p-2 rounded-full ${isActive ? "bg-primary/10" : ""}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
