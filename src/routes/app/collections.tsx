import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ngn, shortDate, genVA } from "@/lib/format";
import { Plus, Zap, Copy, Wifi } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/collections")({ component: Collections });

const channels = [
  { value: "virtual_account", label: "Virtual account" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "qr", label: "QR" },
  { value: "pos", label: "POS" },
  { value: "payment_link", label: "Payment link" },
  { value: "invoice", label: "Invoice" },
];

function Collections() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    customer_name: "",
    customer_phone: "",
    channel: "bank_transfer",
    description: "",
  });
  const [vaDialog, setVaDialog] = useState(false);
  const [vaForm, setVaForm] = useState({ merchant_id: "", account_name: "" });
  const [live, setLive] = useState(false);

  const { data: merchants = [] } = useQuery({
    queryKey: ["merchants-list"],
    queryFn: async () =>
      (await supabase.from("merchants").select("*").order("business_name")).data ?? [],
  });
  const { data: vas = [] } = useQuery({
    queryKey: ["virtual-accounts"],
    queryFn: async () =>
      (
        await supabase
          .from("virtual_accounts")
          .select("*, merchants(business_name)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["collections-list"],
    queryFn: async () =>
      (await supabase.from("collections").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });

  // Realtime subscription
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("rt-collections")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "collections" },
        (payload) => {
          const c = payload.new as any;
          if (c.owner_id === user.id) {
            setLive(true);
            setTimeout(() => setLive(false), 1500);
            toast.success(`+ ${ngn(Number(c.amount))} via ${c.channel.replace("_", " ")}`);
            qc.invalidateQueries({ queryKey: ["collections-list"] });
            qc.invalidateQueries({ queryKey: ["virtual-accounts"] });
            qc.invalidateQueries({ queryKey: ["collections"] });
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [user, qc]);

  const create = async () => {
    if (!user) return;
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    const reference = `LC-${Date.now().toString(36).toUpperCase()}`;
    const { error } = await supabase.from("collections").insert({
      owner_id: user.id,
      reference,
      amount: amt,
      channel: form.channel as any,
      customer_name: form.customer_name || null,
      customer_phone: form.customer_phone || null,
      description: form.description || null,
      status: "successful",
    });
    if (error) return toast.error(error.message);
    toast.success("Collection recorded");
    qc.invalidateQueries({ queryKey: ["collections-list"] });
    qc.invalidateQueries({ queryKey: ["collections"] });
    setOpen(false);
    setForm({
      amount: "",
      customer_name: "",
      customer_phone: "",
      channel: "bank_transfer",
      description: "",
    });
  };

  const createVA = async () => {
    if (!user || !vaForm.merchant_id || !vaForm.account_name)
      return toast.error("Merchant and account name required");
    const { error } = await supabase.from("virtual_accounts").insert({
      owner_id: user.id,
      merchant_id: vaForm.merchant_id,
      account_name: vaForm.account_name,
      account_number: genVA(),
    });
    if (error) return toast.error(error.message);
    toast.success("Virtual account created");
    setVaDialog(false);
    setVaForm({ merchant_id: "", account_name: "" });
    qc.invalidateQueries({ queryKey: ["virtual-accounts"] });
  };

  const simulate = async (va: any) => {
    if (!user) return;
    const amt = Math.floor(Math.random() * 50000) + 5000;
    const reference = `VA-${Date.now().toString(36).toUpperCase()}`;
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase.from("collections").insert({
        owner_id: user.id,
        merchant_id: va.merchant_id,
        reference,
        amount: amt,
        channel: "virtual_account",
        customer_name: "Walk-in customer",
        description: `Inbound to ${va.account_number}`,
        status: "successful",
      }),
      supabase
        .from("virtual_accounts")
        .update({ balance: Number(va.balance) + amt })
        .eq("id", va.id),
    ]);
    if (e1 || e2) return toast.error((e1 || e2)!.message);
    toast.success(`Simulated ₦${amt.toLocaleString()} inbound`);
    qc.invalidateQueries({ queryKey: ["collections-list"] });
    qc.invalidateQueries({ queryKey: ["collections"] });
    qc.invalidateQueries({ queryKey: ["virtual-accounts"] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            Collections {live && <Wifi className="h-5 w-5 text-accent animate-pulse" />}
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time inbound collections across all your channels.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={vaDialog} onOpenChange={setVaDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={merchants.length === 0}>
                + Virtual account
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create virtual account</DialogTitle>
                <DialogDescription>
                  Generate a dedicated virtual account number for a merchant.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Merchant</Label>
                  <Select
                    value={vaForm.merchant_id}
                    onValueChange={(v) => setVaForm({ ...vaForm, merchant_id: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {merchants.map((m: any) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.business_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Account name</Label>
                  <Input
                    value={vaForm.account_name}
                    onChange={(e) => setVaForm({ ...vaForm, account_name: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={createVA}>Generate</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-1" /> New collection
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record a collection</DialogTitle>
                <DialogDescription>
                  Log an inbound payment manually against a channel.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Amount (NGN)</Label>
                  <Input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Customer name</Label>
                    <Input
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Customer phone</Label>
                    <Input
                      value={form.customer_phone}
                      onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Channel</Label>
                  <Select
                    value={form.channel}
                    onValueChange={(v) => setForm({ ...form, channel: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {channels.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={create}>Save collection</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {vas.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(vas as any[]).map((va) => (
            <Card key={va.id}>
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground">
                  {va.merchants?.business_name} · {va.bank_name}
                </div>
                <div className="font-mono text-lg font-semibold mt-1 flex items-center gap-2">
                  {va.account_number}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={() => {
                      navigator.clipboard.writeText(va.account_number);
                      toast.success("Copied");
                    }}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground mt-1">{va.account_name}</div>
                <div className="mt-2 flex items-end justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">Balance</div>
                    <div className="font-semibold">{ngn(Number(va.balance))}</div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => simulate(va)}>
                    <Zap className="h-3.5 w-3.5 mr-1" />
                    Simulate inbound
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-10 text-center text-muted-foreground text-sm">Loading…</div>
          ) : rows.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm">
              No collections yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="text-left p-3">Reference</th>
                    <th className="text-left p-3">Customer</th>
                    <th className="text-left p-3">Channel</th>
                    <th className="text-right p-3">Amount</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r: any) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="p-3 font-mono text-xs">{r.reference}</td>
                      <td className="p-3">
                        {r.customer_name ?? "—"}
                        <div className="text-xs text-muted-foreground">{r.customer_phone}</div>
                      </td>
                      <td className="p-3 capitalize">{r.channel.replace("_", " ")}</td>
                      <td className="p-3 text-right font-medium">{ngn(Number(r.amount))}</td>
                      <td className="p-3">
                        <Badge variant="secondary" className="capitalize">
                          {r.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">{shortDate(r.created_at)}</td>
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
