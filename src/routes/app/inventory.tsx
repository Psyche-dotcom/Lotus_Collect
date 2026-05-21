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
import {
  Plus,
  Package,
  AlertTriangle,
  MinusCircle,
  PlusCircle,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ngn } from "@/lib/format";

export const Route = createFileRoute("/app/inventory")({ component: Inventory });

function Inventory() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({
    merchant_id: "",
    sku: "",
    name: "",
    description: "",
    price: "",
    stock: "",
    image_url: "",
  });
  const [stockOpen, setStockOpen] = useState<string | null>(null);
  const [stockForm, setStockForm] = useState({ delta: "", reason: "purchase", note: "" });

  const { data: merchants = [] } = useQuery({
    queryKey: ["merchants-list"],
    queryFn: async () =>
      (await supabase.from("merchants").select("*").order("business_name")).data ?? [],
  });
  const { data: products = [] } = useQuery({
    queryKey: ["products-list", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("products")
          .select("*, merchants(business_name)")
          .eq("owner_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const reset = () => {
    setForm({
      merchant_id: "",
      sku: "",
      name: "",
      description: "",
      price: "",
      stock: "",
      image_url: "",
    });
    setEditing(null);
  };

  const save = async () => {
    if (!user) return;
    if (!form.merchant_id) return toast.error("Select a merchant");
    if (!form.name) return toast.error("Enter a product name");
    const payload = {
      owner_id: user.id,
      merchant_id: form.merchant_id,
      sku: form.sku || null,
      name: form.name,
      description: form.description || null,
      price: parseFloat(form.price) || 0,
      stock: parseInt(form.stock) || 0,
      image_url: form.image_url || null,
      active: true,
    };
    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(editing ? "Product updated" : "Product added");
    setOpen(false);
    reset();
    qc.invalidateQueries({ queryKey: ["products-list"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["products-list"] });
    toast.success("Deleted");
  };

  const adjustStock = async (productId: string) => {
    if (!user) return;
    const delta = parseInt(stockForm.delta);
    if (!delta) return toast.error("Enter a non-zero quantity");
    const product = products.find((p: any) => p.id === productId);
    if (!product) return;
    const newStock = Math.max(0, product.stock + delta);
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase.from("products").update({ stock: newStock }).eq("id", productId),
      supabase.from("stock_movements").insert({
        product_id: productId,
        owner_id: user.id,
        delta,
        reason: stockForm.reason,
        note: stockForm.note || null,
      }),
    ]);
    if (e1 || e2) return toast.error((e1 || e2)!.message);
    toast.success("Stock adjusted");
    setStockOpen(null);
    setStockForm({ delta: "", reason: "purchase", note: "" });
    qc.invalidateQueries({ queryKey: ["products-list"] });
  };

  const startEdit = (p: any) => {
    setEditing(p);
    setForm({
      merchant_id: p.merchant_id,
      sku: p.sku ?? "",
      name: p.name,
      description: p.description ?? "",
      price: String(p.price),
      stock: String(p.stock),
      image_url: p.image_url ?? "",
    });
    setOpen(true);
  };

  const totalValue = products.reduce((s: number, p: any) => s + Number(p.price) * p.stock, 0);
  const lowStock = products.filter((p: any) => p.stock < 5).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Manage products, prices and stock levels across merchants.
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) reset();
          }}
        >
          <DialogTrigger asChild>
            <Button disabled={merchants.length === 0}>
              <Plus className="h-4 w-4 mr-1" /> New product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle>
              <DialogDescription>Fill in the product details below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Merchant *</Label>
                <Select
                  value={form.merchant_id}
                  onValueChange={(v) => setForm({ ...form, merchant_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select merchant" />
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
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>SKU</Label>
                  <Input
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Price (NGN)</Label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Stock</Label>
                  <Input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Image URL (optional)</Label>
                <Input
                  placeholder="https://..."
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={save}>{editing ? "Save changes" : "Add product"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">Products</div>
            <div className="text-2xl font-bold mt-2">{products.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">Inventory value</div>
            <div className="text-2xl font-bold mt-2">{ngn(totalValue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground flex items-center gap-1.5">
              Low stock{" "}
              {lowStock > 0 && <AlertTriangle className="h-3.5 w-3.5 text-[oklch(0.78_0.15_75)]" />}
            </div>
            <div className="text-2xl font-bold mt-2">{lowStock}</div>
          </CardContent>
        </Card>
      </div>

      {merchants.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">
              Onboard a merchant first, then add products.
            </p>
          </CardContent>
        </Card>
      ) : products.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">
              No products yet. Add your first product to start tracking stock.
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
                    <th className="text-left p-3">Product</th>
                    <th className="text-left p-3">Merchant</th>
                    <th className="text-left p-3">SKU</th>
                    <th className="text-right p-3">Price</th>
                    <th className="text-right p-3">Stock</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p: any) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">
                        {p.name}
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {p.description}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{p.merchants?.business_name}</td>
                      <td className="p-3 font-mono text-xs">{p.sku ?? "—"}</td>
                      <td className="p-3 text-right">{ngn(Number(p.price))}</td>
                      <td className="p-3 text-right">
                        <Badge
                          className={
                            p.stock < 5
                              ? "bg-destructive/15 text-destructive border-0"
                              : "bg-muted text-foreground border-0"
                          }
                        >
                          {p.stock}
                        </Badge>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <Button size="sm" variant="ghost" onClick={() => setStockOpen(p.id)}>
                          <PlusCircle className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => startEdit(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(p.id)}>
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

      <Dialog open={!!stockOpen} onOpenChange={(v) => !v && setStockOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>
              Enter a positive number to add stock, negative to deduct.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Quantity (use negative to deduct)</Label>
              <Input
                type="number"
                value={stockForm.delta}
                onChange={(e) => setStockForm({ ...stockForm, delta: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Select
                value={stockForm.reason}
                onValueChange={(v) => setStockForm({ ...stockForm, reason: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="purchase">Purchase / restock</SelectItem>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="return">Customer return</SelectItem>
                  <SelectItem value="damage">Damage / loss</SelectItem>
                  <SelectItem value="adjustment">Manual adjustment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Input
                value={stockForm.note}
                onChange={(e) => setStockForm({ ...stockForm, note: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setStockForm({
                  ...stockForm,
                  delta: "-" + (stockForm.delta.replace("-", "") || "1"),
                });
              }}
            >
              <MinusCircle className="h-4 w-4 mr-1" />
              Flip sign
            </Button>
            <Button onClick={() => stockOpen && adjustStock(stockOpen)}>Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
