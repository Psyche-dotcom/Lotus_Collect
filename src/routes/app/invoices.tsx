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
import { Plus, FileText, Copy, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { ngn, shortDate, genInvoiceNumber } from "@/lib/format";

export const Route = createFileRoute("/app/invoices")({ component: Invoices });

type Line = { description: string; quantity: string; unit_price: string };

const statusTone: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-accent/20 text-foreground",
  paid: "bg-[oklch(0.65_0.15_160_/_0.15)] text-[oklch(0.45_0.15_160)]",
  overdue: "bg-destructive/15 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
};

function Invoices() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    due_date: "",
    notes: "",
    tax_pct: "0",
  });
  const [lines, setLines] = useState<Line[]>([{ description: "", quantity: "1", unit_price: "" }]);

  const { data: rows = [] } = useQuery({
    queryKey: ["invoices-list"],
    queryFn: async () =>
      (await supabase.from("invoices").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });

  const subtotal = lines.reduce(
    (s, l) => s + (parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0),
    0,
  );
  const tax = (subtotal * (parseFloat(form.tax_pct) || 0)) / 100;
  const total = subtotal + tax;

  const create = async () => {
    if (!user) return;
    if (!form.customer_name) return toast.error("Customer name required");
    if (lines.length === 0 || !lines.some((l) => l.description && parseFloat(l.unit_price) > 0))
      return toast.error("Add at least one item");
    const number = genInvoiceNumber();
    const { data: inv, error } = await supabase
      .from("invoices")
      .insert({
        owner_id: user.id,
        invoice_number: number,
        customer_name: form.customer_name,
        customer_email: form.customer_email || null,
        customer_phone: form.customer_phone || null,
        due_date: form.due_date || null,
        notes: form.notes || null,
        subtotal,
        tax,
        total,
        status: "sent",
      })
      .select()
      .single();
    if (error || !inv) return toast.error(error?.message ?? "Failed");
    const items = lines
      .filter((l) => l.description)
      .map((l) => ({
        invoice_id: inv.id,
        description: l.description,
        quantity: parseFloat(l.quantity) || 1,
        unit_price: parseFloat(l.unit_price) || 0,
        amount: (parseFloat(l.quantity) || 1) * (parseFloat(l.unit_price) || 0),
      }));
    if (items.length) await supabase.from("invoice_items").insert(items);
    toast.success(`Invoice ${number} created`);
    setOpen(false);
    setForm({
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      due_date: "",
      notes: "",
      tax_pct: "0",
    });
    setLines([{ description: "", quantity: "1", unit_price: "" }]);
    qc.invalidateQueries({ queryKey: ["invoices-list"] });
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("invoices")
      .update({ status: status as any })
      .eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["invoices-list"] });
  };

  const copyLink = (token: string) => {
    const url = `${window.location.origin}/invoice/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Payment link copied");
  };

  const remove = async (id: string) => {
    if (!confirm("Delete invoice?")) return;
    await supabase.from("invoices").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["invoices-list"] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Invoices</h1>
          <p className="text-muted-foreground mt-1">
            Create professional invoices and share payment links instantly.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> New invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create invoice</DialogTitle>
              <DialogDescription>Fill in the invoice details below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Customer name *</Label>
                  <Input
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Customer email</Label>
                  <Input
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Customer phone</Label>
                  <Input
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Due date</Label>
                  <Input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Line items</Label>
                {lines.map((l, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <Input
                      className="col-span-6"
                      placeholder="Description"
                      value={l.description}
                      onChange={(e) => {
                        const c = [...lines];
                        c[i] = { ...c[i], description: e.target.value };
                        setLines(c);
                      }}
                    />
                    <Input
                      className="col-span-2"
                      type="number"
                      placeholder="Qty"
                      value={l.quantity}
                      onChange={(e) => {
                        const c = [...lines];
                        c[i] = { ...c[i], quantity: e.target.value };
                        setLines(c);
                      }}
                    />
                    <Input
                      className="col-span-3"
                      type="number"
                      placeholder="Unit price"
                      value={l.unit_price}
                      onChange={(e) => {
                        const c = [...lines];
                        c[i] = { ...c[i], unit_price: e.target.value };
                        setLines(c);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="col-span-1"
                      onClick={() => setLines(lines.filter((_, j) => j !== i))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setLines([...lines, { description: "", quantity: "1", unit_price: "" }])
                  }
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add line
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2 border-t">
                <div className="space-y-1.5">
                  <Label>Tax (%)</Label>
                  <Input
                    type="number"
                    value={form.tax_pct}
                    onChange={(e) => setForm({ ...form, tax_pct: e.target.value })}
                  />
                </div>
                <div className="col-span-2 text-right text-sm pt-6">
                  <div>
                    Subtotal: <b>{ngn(subtotal)}</b>
                  </div>
                  <div>
                    Tax: <b>{ngn(tax)}</b>
                  </div>
                  <div className="text-base">
                    Total: <b>{ngn(total)}</b>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Notes</Label>
                <Textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={create}>Create invoice</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">
              No invoices yet. Create your first invoice to share a payment link.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-muted-foreground border-b">
                  <tr>
                    <th className="text-left p-3">Number</th>
                    <th className="text-left p-3">Customer</th>
                    <th className="text-right p-3">Total</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Due</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r: any) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="p-3 font-mono text-xs">{r.invoice_number}</td>
                      <td className="p-3">
                        {r.customer_name}
                        <div className="text-xs text-muted-foreground">{r.customer_email}</div>
                      </td>
                      <td className="p-3 text-right font-medium">{ngn(Number(r.total))}</td>
                      <td className="p-3">
                        <select
                          value={r.status}
                          onChange={(e) => updateStatus(r.id, e.target.value)}
                          className={`text-xs px-2 py-1 rounded border-0 cursor-pointer ${statusTone[r.status]}`}
                        >
                          {["draft", "sent", "paid", "overdue", "cancelled"].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {r.due_date ? shortDate(r.due_date) : "—"}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <Button size="sm" variant="ghost" onClick={() => copyLink(r.share_token)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" asChild>
                          <a href={`/invoice/${r.share_token}`} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
