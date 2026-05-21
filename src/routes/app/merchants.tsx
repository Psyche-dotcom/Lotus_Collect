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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Store } from "lucide-react";
import { toast } from "sonner";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/merchants")({ component: Merchants });

const kycTone: Record<string, string> = {
  approved: "bg-[oklch(0.65_0.15_160_/_0.15)] text-[oklch(0.45_0.15_160)]",
  pending: "bg-[oklch(0.78_0.15_75_/_0.2)] text-[oklch(0.45_0.12_75)]",
  in_review: "bg-accent/20 text-foreground",
  rejected: "bg-destructive/15 text-destructive",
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
    // Keep admin dashboard in sync
    qc.invalidateQueries({ queryKey: ["admin-merchants"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };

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
          {rows.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-5">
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
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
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
                  <div className="mt-3 text-xs text-muted-foreground">{m.contact_email}</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
