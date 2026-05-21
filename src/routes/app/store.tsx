import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globe, ExternalLink, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/app/store")({ component: StoreBuilder });

const TEMPLATES = [
  { id: "modern", name: "Modern", desc: "Clean grid, bold hero, big imagery.", preview: "linear-gradient(135deg,#0f1b3d,#2dd4a8)" },
  { id: "boutique", name: "Boutique", desc: "Elegant serif, warm tones, editorial feel.", preview: "linear-gradient(135deg,#7c2d12,#fbbf24)" },
  { id: "market", name: "Market", desc: "Dense product grid for high-SKU sellers.", preview: "linear-gradient(135deg,#1e3a8a,#0ea5e9)" },
];

function StoreBuilder() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [merchantId, setMerchantId] = useState("");
  const [form, setForm] = useState({
    slug: "", name: "", tagline: "", about: "", hero_image: "", template: "modern",
    theme_color: "#0f1b3d", contact_email: "", contact_phone: "", whatsapp: "", address: "", published: false,
  });

  const { data: merchants = [] } = useQuery({
    queryKey: ["merchants-list"],
    queryFn: async () => (await supabase.from("merchants").select("*").order("business_name")).data ?? [],
  });

  const { data: store } = useQuery({
    queryKey: ["store", merchantId],
    enabled: !!merchantId,
    queryFn: async () => (await supabase.from("stores").select("*").eq("merchant_id", merchantId).maybeSingle()).data,
  });

  const { data: productCount = 0 } = useQuery({
    queryKey: ["product-count", merchantId],
    enabled: !!merchantId,
    queryFn: async () => {
      const { count } = await supabase.from("products").select("*", { count: "exact", head: true }).eq("merchant_id", merchantId);
      return count ?? 0;
    },
  });

  useEffect(() => {
    if (merchantId && merchants.length && !store) {
      const m: any = merchants.find((x:any) => x.id === merchantId);
      if (m) setForm(f => ({ ...f, name: f.name || m.business_name, slug: f.slug || slugify(m.business_name) }));
    }
    if (store) {
      setForm({
        slug: store.slug, name: store.name, tagline: store.tagline ?? "", about: store.about ?? "",
        hero_image: store.hero_image ?? "", template: store.template, theme_color: store.theme_color,
        contact_email: store.contact_email ?? "", contact_phone: store.contact_phone ?? "",
        whatsapp: store.whatsapp ?? "", address: store.address ?? "", published: store.published,
      });
    }
  }, [store, merchantId, merchants]);

  useEffect(() => {
    if (merchants.length && !merchantId) setMerchantId((merchants[0] as any).id);
  }, [merchants, merchantId]);

  const save = async () => {
    if (!user || !merchantId) return;
    if (!form.name || !form.slug) return toast.error("Name and slug required");
    const payload = {
      owner_id: user.id, merchant_id: merchantId,
      slug: slugify(form.slug), name: form.name, tagline: form.tagline || null, about: form.about || null,
      hero_image: form.hero_image || null, template: form.template, theme_color: form.theme_color,
      contact_email: form.contact_email || null, contact_phone: form.contact_phone || null,
      whatsapp: form.whatsapp || null, address: form.address || null, published: form.published,
    };
    const { error } = store
      ? await supabase.from("stores").update(payload).eq("id", store.id)
      : await supabase.from("stores").insert(payload);
    if (error) return toast.error(error.message);
    toast.success(store ? "Store updated" : "Store created");
    qc.invalidateQueries({ queryKey: ["store", merchantId] });
  };

  const storeUrl = form.slug ? `${typeof window !== "undefined" ? window.location.origin : ""}/store/${form.slug}` : "";

  if (merchants.length === 0) {
    return (
      <div className="space-y-6">
        <div><h1 className="text-2xl md:text-3xl font-bold">Storefront</h1></div>
        <Card><CardContent className="p-12 text-center">
          <Globe className="h-10 w-10 mx-auto text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">Onboard a merchant first to build a storefront.</p>
          <Link to="/app/merchants"><Button className="mt-4">Go to Merchants</Button></Link>
        </CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Storefront builder</h1>
        <p className="text-muted-foreground mt-1">Create a hosted online store linked to your inventory. Pick a template and publish.</p>
      </div>

      <Card><CardContent className="p-5">
        <Label>Merchant</Label>
        <Select value={merchantId} onValueChange={setMerchantId}>
          <SelectTrigger className="mt-1.5 max-w-md"><SelectValue /></SelectTrigger>
          <SelectContent>{merchants.map((m:any) => <SelectItem key={m.id} value={m.id}>{m.business_name}</SelectItem>)}</SelectContent>
        </Select>
        {store && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <code className="text-xs bg-muted px-2 py-1 rounded">{storeUrl}</code>
            <Button size="sm" variant="ghost" onClick={()=>{ navigator.clipboard.writeText(storeUrl); toast.success("Copied"); }}><Copy className="h-3.5 w-3.5" /></Button>
            <Button size="sm" variant="ghost" asChild><a href={`/store/${form.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5 mr-1" />Open</a></Button>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">{productCount} products linked</span>
          </div>
        )}
      </CardContent></Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card><CardContent className="p-5 space-y-3">
          <div className="font-semibold">Storefront details</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Store name</Label><Input value={form.name} onChange={e=>setForm({...form, name: e.target.value})} /></div>
            <div className="space-y-1.5"><Label>URL slug</Label><Input value={form.slug} onChange={e=>setForm({...form, slug: e.target.value})} /></div>
          </div>
          <div className="space-y-1.5"><Label>Tagline</Label><Input value={form.tagline} onChange={e=>setForm({...form, tagline: e.target.value})} /></div>
          <div className="space-y-1.5"><Label>About</Label><Textarea rows={3} value={form.about} onChange={e=>setForm({...form, about: e.target.value})} /></div>
          <div className="space-y-1.5"><Label>Hero image URL</Label><Input placeholder="https://..." value={form.hero_image} onChange={e=>setForm({...form, hero_image: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Contact email</Label><Input type="email" value={form.contact_email} onChange={e=>setForm({...form, contact_email: e.target.value})} /></div>
            <div className="space-y-1.5"><Label>Contact phone</Label><Input value={form.contact_phone} onChange={e=>setForm({...form, contact_phone: e.target.value})} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e=>setForm({...form, whatsapp: e.target.value})} /></div>
            <div className="space-y-1.5"><Label>Theme color</Label><Input type="color" value={form.theme_color} onChange={e=>setForm({...form, theme_color: e.target.value})} /></div>
          </div>
          <div className="space-y-1.5"><Label>Address</Label><Input value={form.address} onChange={e=>setForm({...form, address: e.target.value})} /></div>
          <div className="flex items-center justify-between pt-2 border-t">
            <div><div className="font-medium text-sm">Publish store</div><div className="text-xs text-muted-foreground">Makes the storefront publicly accessible.</div></div>
            <Switch checked={form.published} onCheckedChange={v=>setForm({...form, published: v})} />
          </div>
          <Button onClick={save} className="w-full">{store ? "Save changes" : "Create storefront"}</Button>
        </CardContent></Card>

        <Card><CardContent className="p-5 space-y-3">
          <div className="font-semibold">Choose a template</div>
          <div className="space-y-2">
            {TEMPLATES.map(t => (
              <button key={t.id} onClick={()=>setForm({...form, template: t.id})}
                className={`w-full text-left rounded-lg border-2 p-3 flex gap-3 transition-colors ${form.template === t.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                <div className="h-16 w-24 rounded-md shrink-0" style={{ background: t.preview }} />
                <div className="flex-1">
                  <div className="font-medium flex items-center gap-1.5">{t.name}{form.template === t.id && <Check className="h-4 w-4 text-primary" />}</div>
                  <div className="text-xs text-muted-foreground">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="text-xs text-muted-foreground pt-3 border-t mt-3">
            Products with stock from this merchant appear automatically on your store. Add or edit items in <Link to="/app/inventory" className="text-primary">Inventory</Link>.
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}
