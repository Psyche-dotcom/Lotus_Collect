import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { ngn } from "@/lib/format";

export const Route = createFileRoute("/app/reports")({ component: Reports });

const COLORS = ["oklch(0.27 0.13 270)", "oklch(0.72 0.12 190)", "oklch(0.65 0.15 160)", "oklch(0.78 0.15 75)", "oklch(0.55 0.18 305)", "oklch(0.58 0.22 25)"];

function Reports() {
  const { data: collections = [] } = useQuery({
    queryKey: ["rep-collections"],
    queryFn: async () => (await supabase.from("collections").select("*")).data ?? [],
  });
  const { data: financing = [] } = useQuery({
    queryKey: ["rep-financing"],
    queryFn: async () => (await supabase.from("financing_requests").select("*")).data ?? [],
  });

  const byChannel = Object.entries(
    collections.reduce<Record<string, number>>((acc, c) => {
      acc[c.channel] = (acc[c.channel] ?? 0) + Number(c.amount);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: name.replace("_", " "), value }));

  const byProduct = Object.entries(
    financing.reduce<Record<string, number>>((acc, f) => {
      acc[f.product] = (acc[f.product] ?? 0) + Number(f.amount);
      return acc;
    }, {})
  ).map(([name, value]) => ({ name: name.replace("_", " "), value }));

  const monthBuckets: Record<string, number> = {};
  collections.forEach(c => {
    const k = new Date(c.created_at).toLocaleDateString("en-NG", { month: "short", year: "2-digit" });
    monthBuckets[k] = (monthBuckets[k] ?? 0) + Number(c.amount);
  });
  const monthly = Object.entries(monthBuckets).map(([month, amount]) => ({ month, amount }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground mt-1">Cashflow, channel mix and financing performance.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Collections by channel</CardTitle></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byChannel} dataKey="value" nameKey="name" outerRadius={90} label={(d:any)=>d.name}>
                    {byChannel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => ngn(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Financing by product</CardTitle></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byProduct}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v)=>`₦${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => ngn(v)} />
                  <Bar dataKey="value" fill="oklch(0.27 0.13 270)" radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Monthly collections</CardTitle></CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v)=>`₦${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => ngn(v)} />
                <Bar dataKey="amount" fill="oklch(0.72 0.12 190)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
