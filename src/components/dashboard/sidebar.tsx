"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Home,
  Calendar,
  CalendarDays,
  Scissors,
  Users,
  Settings,
  ExternalLink,
  X,
  Calendar as CalendarIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  businessName: string;
  businessSlug: string;
  isOpen: boolean;
  onClose: () => void;
  currentView?: string;
}

const navigation = [
  { name: "Inicio", view: "dashboard", icon: Home },
  { name: "Calendario", view: "calendar", icon: Calendar },
  { name: "Reservas", view: "bookings", icon: CalendarDays },
  { name: "Servicios", view: "services", icon: Scissors },
  { name: "Clientes", view: "customers", icon: Users },
  { name: "Configuración", view: "settings", icon: Settings },
];

export function Sidebar({
  businessName,
  businessSlug,
  isOpen,
  onClose,
  currentView = "dashboard",
}: SidebarProps) {
  const activeView = currentView || "dashboard";

  const handleNavClick = (view: string) => {
    const url = view === "dashboard" ? "/" : `/?view=${view}`;
    window.history.pushState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
    onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 bg-card border-r border-border transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <button
              onClick={() => handleNavClick("dashboard")}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <CalendarIcon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold leading-tight">SchedulePro</span>
                <span className="text-xs text-muted-foreground leading-tight truncate max-w-[120px]">
                  {businessName}
                </span>
              </div>
            </button>
            <button
              onClick={onClose}
              className="lg:hidden p-1 hover:bg-muted rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.name}
                  onClick={() => handleNavClick(item.view)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Public page link */}
          <div className="p-4 border-t border-border">
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              asChild
            >
              <Link href={`/${businessSlug}`} target="_blank">
                <ExternalLink className="w-4 h-4" />
                Ver página pública
              </Link>
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
