import { Link, useRouter, useLocation } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/lib/use-role";
import { LotusLogo } from "./LotusLogo";
import {
  LayoutDashboard,
  Receipt,
  Store,
  Landmark,
  FileBarChart,
  Settings,
  LogOut,
  Menu,
  Package,
  FileText,
  Globe,
  PiggyBank,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ReportSuspiciousActivity } from "@/components/ReportSuspiciousActivity";

const nav = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/app/collections", label: "Collections", icon: Receipt },
  { to: "/app/invoices", label: "Invoices", icon: FileText },
  { to: "/app/inventory", label: "Inventory", icon: Package },
  { to: "/app/store", label: "Storefront", icon: Globe },
  { to: "/app/merchants", label: "Merchants", icon: Store },
  { to: "/app/financing", label: "Islamic Financing", icon: Landmark },
  { to: "/app/tawfir", label: "Tawfir Savings", icon: PiggyBank },
  { to: "/app/reports", label: "Reports", icon: FileBarChart },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const router = useRouter();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.navigate({ to: "/" });
  };

  const items = [
    ...nav,
    ...(isAdmin ? [{ to: "/app/admin", label: "Admin Console", icon: ShieldCheck } as const] : []),
    { to: "/app/settings", label: "Settings", icon: Settings },
  ];

  const Sidebar = (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-sidebar-border">
        <span className="text-sidebar-primary">
          <LotusLogo className="h-7 w-7" />
        </span>
        <div>
          <div className="text-sm font-semibold leading-tight">Lotus Collect</div>
          <div className="text-[10px] uppercase tracking-wider text-sidebar-foreground/60">
            SME Platform
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {items.map((n) => {
          const active = (n as any).exact ? loc.pathname === n.to : loc.pathname.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4 space-y-2">
        <div className="text-xs text-sidebar-foreground/70 truncate">{user?.email}</div>
        <ReportSuspiciousActivity
          trigger={
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2 bg-transparent border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <span className="text-destructive">●</span> Report suspicious activity
            </Button>
          }
        />
        <Button variant="secondary" size="sm" className="w-full" onClick={handleSignOut}>
          <LogOut className="h-3.5 w-3.5 mr-2" /> Sign out
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden md:block">{Sidebar}</div>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full">{Sidebar}</div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center gap-3 border-b bg-card px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-primary">
            <LotusLogo className="h-6 w-6" />
          </span>
          <span className="font-semibold">Lotus Collect</span>
        </header>
        <main className="flex-1 p-6 md:p-8 max-w-350 w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
