import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Banknote, Landmark, FileCheck } from "lucide-react";
import { toast } from "sonner";
import { ngn, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/financing")({ component: Financing });

const PRODUCTS = [
  {
    value: "murabaha",
    label: "Murabaha",
    icon: Banknote,
    blurb: "Cost-plus asset sale. Bank buys, discloses cost, adds agreed margin, sells deferred.",
  },
  {
    value: "ijara",
    label: "Ijara",
    icon: Landmark,
    blurb: "Compliant leasing. Bank acquires the asset and leases on a fixed rental schedule.",
  },
  {
    value: "qard_hasan",
    label: "Qard Hasan",
    icon: FileCheck,
    blurb: "Interest-free benevolent advance, principal-only repayment under policy.",
  },
];

const statusTone: Record<string, string> = {
  submitted: "bg-accent/20 text-foreground",
  screening: "bg-[oklch(0.78_0.15_75_/_0.2)] text-[oklch(0.45_0.12_75)]",
  approved: "bg-[oklch(0.65_0.15_160_/_0.15)] text-[oklch(0.45_0.15_160)]",
  disbursed: "bg-primary/15 text-primary",
  active: "bg-primary/15 text-primary",
  closed: "bg-muted text-muted-foreground",
  rejected: "bg-destructive/15 text-destructive",
  draft: "bg-muted text-muted-foreground",
};

function Financing() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    product: "murabaha",
    amount: "",
    tenor_months: "12",
    margin_percent: "8",
    purpose: "",
    asset_description: "",
    supplier_name: "",
  });

  const { data: rows = [] } = useQuery({
    queryKey: ["financing-list"],
    queryFn: async () =>
      (
        await supabase
          .from("financing_requests")
          .select("*")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const create = async () => {
    if (!user) return;
    const amt = parseFloat(form.amount);
    const tenor = parseInt(form.tenor_months);
    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    if (!tenor || tenor < 1) return toast.error("Enter a valid tenor");
    const { error } = await supabase.from("financing_requests").insert({
      owner_id: user.id,
      product: form.product as any,
      amount: amt,
      tenor_months: tenor,
      margin_percent: form.product === "qard_hasan" ? 0 : parseFloat(form.margin_percent || "0"),
      purpose: form.purpose || null,
      asset_description: form.asset_description || null,
      supplier_name: form.supplier_name || null,
      status: "submitted",
    });
    if (error) return toast.error(error.message);
    toast.success("Financing request submitted for screening");
    setOpen(false);
    setForm({
      product: "murabaha",
      amount: "",
      tenor_months: "12",
      margin_percent: "8",
      purpose: "",
      asset_description: "",
      supplier_name: "",
    });
    qc.invalidateQueries({ queryKey: ["financing-list"] });
    qc.invalidateQueries({ queryKey: ["financing"] });
  };

  const advance = async (id: string, current: string) => {
    const flow = ["submitted", "screening", "approved", "disbursed", "active", "closed"];
    const i = flow.indexOf(current);
    const next = flow[Math.min(i + 1, flow.length - 1)];
    const { error } = await supabase
      .from("financing_requests")
      .update({ status: next as any })
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Moved to ${next.replace("_", " ")}`);
    qc.invalidateQueries({ queryKey: ["financing-list"] });
  };

  const filter = (p: string) => rows.filter((r) => p === "all" || r.product === p);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Islamic Financing</h1>
          <p className="text-muted-foreground mt-1">
            Sharia-compliant products with maker-checker controls and audit trail.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> New financing request
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New financing request</DialogTitle>
              <DialogDescription>
                Submit a new Islamic financing application for review.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Product</Label>
                <Select
                  value={form.product}
                  onValueChange={(v) => setForm({ ...form, product: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCTS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {PRODUCTS.find((p) => p.value === form.product)?.blurb}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Amount (NGN)</Label>
                  <Input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tenor (months)</Label>
                  <Input
                    type="number"
                    value={form.tenor_months}
                    onChange={(e) => setForm({ ...form, tenor_months: e.target.value })}
                  />
                </div>
              </div>
              {form.product !== "qard_hasan" && (
                <div className="space-y-1.5">
                  <Label>Margin (%)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={form.margin_percent}
                    onChange={(e) => setForm({ ...form, margin_percent: e.target.value })}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Purpose</Label>
                <Textarea
                  rows={2}
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                />
              </div>
              {form.product !== "qard_hasan" && (
                <>
                  <div className="space-y-1.5">
                    <Label>Asset description</Label>
                    <Input
                      value={form.asset_description}
                      onChange={(e) => setForm({ ...form, asset_description: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Supplier</Label>
                    <Input
                      value={form.supplier_name}
                      onChange={(e) => setForm({ ...form, supplier_name: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button onClick={create}>Submit for screening</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {PRODUCTS.map((p) => (
          <Card key={p.value}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <p.icon className="h-5 w-5" />
                </div>
                <div className="font-semibold">{p.label}</div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{p.blurb}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="murabaha">Murabaha</TabsTrigger>
          <TabsTrigger value="ijara">Ijara</TabsTrigger>
          <TabsTrigger value="qard_hasan">Qard Hasan</TabsTrigger>
        </TabsList>
        {["all", "murabaha", "ijara", "qard_hasan"].map((p) => (
          <TabsContent key={p} value={p}>
            <Card>
              <CardContent className="p-0">
                {filter(p).length === 0 ? (
                  <div className="p-10 text-center text-muted-foreground text-sm">
                    No requests yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="text-xs uppercase text-muted-foreground border-b">
                        <tr>
                          <th className="text-left p-3">Product</th>
                          <th className="text-right p-3">Amount</th>
                          <th className="text-left p-3">Tenor</th>
                          <th className="text-left p-3">Purpose</th>
                          <th className="text-left p-3">Status</th>
                          <th className="text-left p-3">Submitted</th>
                          <th className="p-3"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filter(p).map((r) => (
                          <tr key={r.id} className="border-b last:border-0">
                            <td className="p-3 capitalize font-medium">
                              {r.product.replace("_", " ")}
                            </td>
                            <td className="p-3 text-right font-medium">{ngn(Number(r.amount))}</td>
                            <td className="p-3">{r.tenor_months} mo</td>
                            <td className="p-3 max-w-xs truncate text-muted-foreground">
                              {r.purpose ?? "—"}
                            </td>
                            <td className="p-3">
                              <Badge className={`${statusTone[r.status]} border-0 capitalize`}>
                                {r.status.replace("_", " ")}
                              </Badge>
                            </td>
                            <td className="p-3 text-muted-foreground">{shortDate(r.created_at)}</td>
                            <td className="p-3">
                              {!["closed", "rejected"].includes(r.status) && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => advance(r.id, r.status)}
                                >
                                  Advance
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
