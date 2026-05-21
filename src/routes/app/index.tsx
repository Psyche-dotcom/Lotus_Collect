import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ngn, shortDate } from "@/lib/format";
import { Wallet, Store, Landmark, TrendingUp, Package, PiggyBank, FileText, Globe, ArrowRight } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/app/")({ component: Overview });

function Overview() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: collections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => (await supabase.from("collections").select("*").order("created_at",{ascending:false}).limit(200)).data ?? [],
  });
  const { data: merchants = [] } = useQuery({ queryKey: ["merchants"], queryFn: async () => (await supabase.from("merchants").select("*")).data ?? [] });
  const { data: financing = [] } = useQuery({ queryKey: ["financing"], queryFn: async () => (await supabase.from("financing_requests").select("*")).data ?? [] });
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: async () => (await supabase.from("products").select("id,stock,price")).data ?? [] });
  const { data: invoices = [] } = useQuery({ queryKey: ["invoices"], queryFn: async () => (await supabase.from("invoices").select("id,total,status")).data ?? [] });
  const { data: goals = [] } = useQuery({ queryKey: ["goals"], queryFn: async () => (await supabase.from("tawfir_goals").select("*")).data ?? [] });
  const { data: stores = [] } = useQuery({ queryKey: ["stores"], queryFn: async () => (await supabase.from("stores").select("id,slug,published")).data ?? [] });

  useEffect(() => {
    if (!user) return;
    const ch = supabase.channel("rt-overview")
      .on("postgres_changes", { event: "*", schema: "public", table: "collections" }, () => qc.invalidateQueries({ queryKey: ["collections"] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, qc]);

  const totalCollected = collections.filter((c:any) => c.status === "successful").reduce((s, c:any) => s + Number(c.amount), 0);
  const totalFinancing = financing.filter((f:any) => ["approved","disbursed","active"].includes(f.status)).reduce((s, f:any) => s + Number(f.amount), 0);
  const inventoryValue = products.reduce((s:number, p:any) => s + Number(p.price) * p.stock, 0);
  const outstandingInvoices = invoices.filter((i:any) => ["sent","overdue"].includes(i.status)).reduce((s, i:any) => s + Number(i.total), 0);
  const totalSaved = goals.reduce((s:number, g:any) => s + Number(g.current_amount), 0);
  const publishedStores = stores.filter((s:any) => s.published).length;

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().slice(0, 10);
    const amt = collections.filter((c:any) => c.created_at?.slice(0,10) === key && c.status === "successful").reduce((s, c:any) => s + Number(c.amount), 0);
    return { day: d.toLocaleDateString("en-NG", { day: "2-digit", month: "short" }), amount: amt };
  });

  const stats = [
    { label: "Collected (all-time)", value: ngn(totalCollected), icon: Wallet },
    { label: "Active merchants", value: merchants.length, icon: Store },
    { label: "Inventory value", value: ngn(inventoryValue), icon: Package },
    { label: "Outstanding invoices", value: ngn(outstandingInvoices), icon: FileText },
    { label: "Financing outstanding", value: ngn(totalFinancing), icon: Landmark },
    { label: "Tawfir saved", value: ngn(totalSaved), icon: PiggyBank },
    { label: "Published stores", value: publishedStores, icon: Globe },
    { label: "Pending financing apps", value: financing.filter((f:any) => ["submitted","screening"].includes(f.status)).length, icon: TrendingUp },
  ];

  const quickLinks = [
    { to: "/app/collections", label: "Record collection", icon: Wallet },
    { to: "/app/invoices", label: "Create invoice", icon: FileText },
    { to: "/app/inventory", label: "Manage stock", icon: Package },
    { to: "/app/store", label: "Edit storefront", icon: Globe },
    { to: "/app/tawfir", label: "Save more", icon: PiggyBank },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Overview</h1>
        <p className="text-muted-foreground mt-1">Your business across collections, inventory, invoices, financing and savings.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label}><CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-primary/10 text-primary"><s.icon className="h-4 w-4" /></div>
            </div>
            <div className="mt-3 text-2xl font-bold">{s.value}</div>
          </CardContent></Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {quickLinks.map((q) => (
          <Link key={q.to} to={q.to}><Button variant="outline" size="sm"><q.icon className="h-4 w-4 mr-1.5" />{q.label}</Button></Link>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Collections — last 14 days</CardTitle></CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={days}>
                <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="oklch(0.72 0.12 190)" stopOpacity={0.5} /><stop offset="100%" stopColor="oklch(0.72 0.12 190)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₦${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => ngn(v)} />
                <Area type="monotone" dataKey="amount" stroke="oklch(0.27 0.13 270)" fill="url(#g1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Recent collections</CardTitle>
          <Link to="/app/collections"><Button variant="ghost" size="sm">View all <ArrowRight className="h-4 w-4 ml-1" /></Button></Link>
        </CardHeader>
        <CardContent className="p-0">
          {collections.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm">No collections yet. <Link to="/app/collections" className="text-primary">Record one</Link>.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-muted-foreground border-b">
                  <tr><th className="text-left p-3">Reference</th><th className="text-left p-3">Customer</th><th className="text-left p-3">Channel</th><th className="text-right p-3">Amount</th><th className="text-left p-3">Status</th><th className="text-left p-3">Date</th></tr>
                </thead>
                <tbody>
                  {(collections as any[]).slice(0, 8).map((c) => (
                    <tr key={c.id} className="border-b last:border-0">
                      <td className="p-3 font-mono text-xs">{c.reference}</td>
                      <td className="p-3">{c.customer_name ?? "—"}</td>
                      <td className="p-3 capitalize">{c.channel.replace("_", " ")}</td>
                      <td className="p-3 text-right font-medium">{ngn(Number(c.amount))}</td>
                      <td className="p-3"><Badge variant="secondary" className="capitalize">{c.status}</Badge></td>
                      <td className="p-3 text-muted-foreground">{shortDate(c.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
