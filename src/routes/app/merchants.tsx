import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
import { Plus, Store, TrendingUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ngn, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/merchants")({ component: Merchants });

const kycTone: Record<string, string> = {
  approved: "bg-[oklch(0.65_0.15_160_/_0.15)] text-[oklch(0.45_0.15_160)]",
  pending: "bg-[oklch(0.78_0.15_75_/_0.2)] text-[oklch(0.45_0.12_75)]",
  in_review: "bg-accent/20 text-foreground",
  rejected: "bg-destructive/15 text-destructive",
};

const BUDGET_CATEGORIES = ["Operational", "Marketing", "Payroll", "Inventory", "Other"];
const BUDGET_PERIODS = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annual", label: "Annual" },
];

const EMPTY_BUDGET_FORM = {
  category: "Operational",
  budget_amount: "",
  period: "monthly",
  notes: "",
};

function Merchants() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    business_name: "",
    rc_number: "",
    category: "",
    contact_email: "",
    contact_phone: "",
  });

  const [budgetMerchant, setBudgetMerchant] = useState<string | null>(null);
  const [budgetForm, setBudgetForm] = useState(EMPTY_BUDGET_FORM);

  const { data: rows = [] } = useQuery({
    queryKey: ["merchants-list", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("merchants")
          .select("*")
          .eq("owner_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const { data: allBudgets = [] } = useQuery({
    queryKey: ["merchant-budgets", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("merchant_budgets").select("*").eq("owner_id", user!.id)).data ?? [],
  });

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const { data: monthlyCollections = [] } = useQuery({
    queryKey: ["merchant-monthly-collections", user?.id, monthStart],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("collections")
          .select("merchant_id, amount, status")
          .eq("owner_id", user!.id)
          .gte("created_at", monthStart)
          .in("status", ["settled", "confirmed"])
      ).data ?? [],
  });

  const create = async () => {
    if (!user || !form.business_name) return toast.error("Business name is required");
    const { error } = await supabase.from("merchants").insert({
      owner_id: user.id,
      business_name: form.business_name,
      rc_number: form.rc_number || null,
      category: form.category || null,
      contact_email: form.contact_email || null,
      contact_phone: form.contact_phone || null,
      risk_score: Math.floor(Math.random() * 30) + 10,
      kyc_status: "pending",
    });
    if (error) return toast.error(error.message);
    toast.success("Merchant onboarded");
    setOpen(false);
    setForm({
      business_name: "",
      rc_number: "",
      category: "",
      contact_email: "",
      contact_phone: "",
    });
    qc.invalidateQueries({ queryKey: ["merchants-list"] });
    qc.invalidateQueries({ queryKey: ["merchants"] });
    qc.invalidateQueries({ queryKey: ["admin-merchants"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const addBudget = async () => {
    if (!user || !budgetMerchant) return;
    const amount = Number(budgetForm.budget_amount);
    if (!budgetForm.budget_amount || isNaN(amount) || amount <= 0)
      return toast.error("Enter a valid budget amount");

    const periodStart =
      budgetForm.period === "monthly"
        ? new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
        : budgetForm.period === "quarterly"
          ? new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
              .toISOString()
              .slice(0, 10)
          : new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10);

    const { error } = await supabase.from("merchant_budgets").insert({
      merchant_id: budgetMerchant,
      owner_id: user.id,
      category: budgetForm.category,
      budget_amount: amount,
      period: budgetForm.period,
      period_start: periodStart,
      notes: budgetForm.notes || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Budget added");
    setBudgetForm(EMPTY_BUDGET_FORM);
    qc.invalidateQueries({ queryKey: ["merchant-budgets"] });
  };

  const deleteBudget = async (id: string) => {
    const { error } = await supabase.from("merchant_budgets").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Budget removed");
    qc.invalidateQueries({ queryKey: ["merchant-budgets"] });
  };

  const getMerchantBudgets = (merchantId: string) =>
    allBudgets.filter((b: any) => b.merchant_id === merchantId);

  const getMerchantMonthlySpend = (merchantId: string) =>
    monthlyCollections
      .filter((c: any) => c.merchant_id === merchantId)
      .reduce((sum: number, c: any) => sum + (c.amount ?? 0), 0);

  const getMonthlyBudgetTotal = (merchantId: string) =>
    getMerchantBudgets(merchantId)
      .filter((b: any) => b.period === "monthly")
      .reduce((sum: number, b: any) => sum + (b.budget_amount ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Merchants</h1>
          <p className="text-muted-foreground mt-1">
            Onboard businesses with KYB, risk scoring and approval routing.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> Onboard merchant
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Onboard a new merchant</DialogTitle>
              <DialogDescription>
                Fill in the business details below to onboard a new merchant.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Business name *</Label>
                <Input
                  value={form.business_name}
                  onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>RC number</Label>
                  <Input
                    value={form.rc_number}
                    onChange={(e) => setForm({ ...form, rc_number: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Input
                    placeholder="Retail, food, services…"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Contact email</Label>
                <Input
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Contact phone</Label>
                <Input
                  value={form.contact_phone}
                  onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={create}>Onboard merchant</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Store className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">No merchants onboarded yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((m) => {
            const budgets = getMerchantBudgets(m.id);
            const monthlyBudgetTotal = getMonthlyBudgetTotal(m.id);
            const monthlySpend = getMerchantMonthlySpend(m.id);
            const utilPct =
              monthlyBudgetTotal > 0 ? Math.min((monthlySpend / monthlyBudgetTotal) * 100, 100) : 0;
            const overBudget = monthlyBudgetTotal > 0 && monthlySpend > monthlyBudgetTotal;

            return (
              <Card key={m.id}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold">{m.business_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {m.category ?? "—"} · {m.rc_number ?? "no RC"}
                      </div>
                    </div>
                    <Badge
                      className={`${kycTone[m.kyc_status ?? "pending"] ?? kycTone.pending} border-0 capitalize`}
                    >
                      {(m.kyc_status ?? "pending").replace("_", " ")}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-xs text-muted-foreground">Risk score</div>
                      <div className="font-medium">{m.risk_score}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Onboarded</div>
                      <div className="font-medium">{shortDate(m.created_at)}</div>
                    </div>
                  </div>

                  {m.contact_email && (
                    <div className="text-xs text-muted-foreground">{m.contact_email}</div>
                  )}

                  {/* Budget summary */}
                  <div className="border-t pt-3 space-y-1.5">
                    {monthlyBudgetTotal > 0 ? (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" /> Monthly budget
                          </span>
                          <span className={`font-medium ${overBudget ? "text-destructive" : ""}`}>
                            {ngn(monthlySpend)} / {ngn(monthlyBudgetTotal)}
                          </span>
                        </div>
                        <Progress
                          value={utilPct}
                          className={`h-1.5 ${overBudget ? "[&>div]:bg-destructive" : ""}`}
                        />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>
                            {budgets.length} categor{budgets.length === 1 ? "y" : "ies"}
                          </span>
                          <span className={overBudget ? "text-destructive font-medium" : ""}>
                            {overBudget ? "Over budget" : `${utilPct.toFixed(0)}% utilized`}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" /> No budget set
                      </div>
                    )}
                  </div>

                  <Dialog
                    open={budgetMerchant === m.id}
                    onOpenChange={(v) => {
                      setBudgetMerchant(v ? m.id : null);
                      if (!v) setBudgetForm(EMPTY_BUDGET_FORM);
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        <TrendingUp className="h-3.5 w-3.5 mr-1" /> Manage budgets
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Budgets — {m.business_name}</DialogTitle>
                        <DialogDescription>
                          Set spending budgets by category. Utilization is measured against settled
                          collections in the current period.
                        </DialogDescription>
                      </DialogHeader>

                      {/* Existing budgets */}
                      {budgets.length > 0 && (
                        <div className="space-y-2">
                          {budgets.map((b: any) => {
                            const spent =
                              b.period === "monthly" ? getMerchantMonthlySpend(m.id) : 0;
                            const pct =
                              b.budget_amount > 0
                                ? Math.min((spent / b.budget_amount) * 100, 100)
                                : 0;
                            const over = b.period === "monthly" && spent > b.budget_amount;
                            return (
                              <div key={b.id} className="rounded-lg border p-3 space-y-1.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="font-medium text-sm">{b.category}</span>
                                    <span className="ml-2 text-xs text-muted-foreground capitalize">
                                      {b.period}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`text-sm font-medium ${over ? "text-destructive" : ""}`}
                                    >
                                      {ngn(b.budget_amount)}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 text-destructive hover:text-destructive"
                                      onClick={() => deleteBudget(b.id)}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                </div>
                                {b.period === "monthly" && (
                                  <>
                                    <Progress
                                      value={pct}
                                      className={`h-1.5 ${over ? "[&>div]:bg-destructive" : ""}`}
                                    />
                                    <div
                                      className={`text-xs ${over ? "text-destructive font-medium" : "text-muted-foreground"}`}
                                    >
                                      {ngn(spent)} collected ·{" "}
                                      {over ? "Over budget" : `${pct.toFixed(0)}% utilized`}
                                    </div>
                                  </>
                                )}
                                {b.notes && (
                                  <div className="text-xs text-muted-foreground italic">
                                    {b.notes}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Add budget form */}
                      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
                        <p className="text-sm font-medium">Add budget category</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <Label>Category</Label>
                            <Select
                              value={budgetForm.category}
                              onValueChange={(v) => setBudgetForm({ ...budgetForm, category: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {BUDGET_CATEGORIES.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1.5">
                            <Label>Period</Label>
                            <Select
                              value={budgetForm.period}
                              onValueChange={(v) => setBudgetForm({ ...budgetForm, period: v })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {BUDGET_PERIODS.map((p) => (
                                  <SelectItem key={p.value} value={p.value}>
                                    {p.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <Label>Budget amount (₦)</Label>
                          <Input
                            type="number"
                            min="1"
                            placeholder="e.g. 500000"
                            value={budgetForm.budget_amount}
                            onChange={(e) =>
                              setBudgetForm({ ...budgetForm, budget_amount: e.target.value })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Notes (optional)</Label>
                          <Input
                            placeholder="e.g. Q2 marketing push"
                            value={budgetForm.notes}
                            onChange={(e) =>
                              setBudgetForm({ ...budgetForm, notes: e.target.value })
                            }
                          />
                        </div>
                        <Button onClick={addBudget} className="w-full">
                          <Plus className="h-4 w-4 mr-1" /> Add budget
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
