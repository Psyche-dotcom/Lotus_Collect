import { useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert, Phone, Mail } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const SUPPORT_PHONE = "+2347000056887"; // Lotus Bank customer care
export const SUPPORT_EMAIL = "fraud@lotusbank.com";

export function ReportSuspiciousActivity({ trigger }: { trigger?: ReactNode }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    reporter_name: "", reporter_email: "", reporter_phone: "",
    category: "unauthorized_transaction", severity: "medium", description: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!form.description.trim() || form.description.trim().length < 10)
      return toast.error("Please describe the activity (at least 10 characters)");
    setSubmitting(true);
    const { error } = await supabase.from("activity_reports").insert({
      reporter_id: user?.id ?? null,
      reporter_name: form.reporter_name || null,
      reporter_email: form.reporter_email || user?.email || null,
      reporter_phone: form.reporter_phone || null,
      category: form.category,
      severity: form.severity,
      description: form.description.trim(),
    });
    setSubmitting(false);
    if (error) return toast.error(error.message);
    toast.success("Report submitted. Our fraud team will follow up.");
    setOpen(false);
    setForm({ reporter_name: "", reporter_email: "", reporter_phone: "", category: "unauthorized_transaction", severity: "medium", description: "" });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="gap-1.5">
            <ShieldAlert className="h-4 w-4" /> Report activity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-destructive" /> Report suspicious activity</DialogTitle>
          <DialogDescription>Contact our 24/7 fraud team or file a written report below.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2">
          <a href={`tel:${SUPPORT_PHONE}`}>
            <Button variant="outline" className="w-full justify-start gap-2"><Phone className="h-4 w-4" /> Call {SUPPORT_PHONE}</Button>
          </a>
          <a href={`mailto:${SUPPORT_EMAIL}?subject=Suspicious%20activity%20report`}>
            <Button variant="outline" className="w-full justify-start gap-2"><Mail className="h-4 w-4" /> {SUPPORT_EMAIL}</Button>
          </a>
        </div>

        <div className="relative my-1"><div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
          <div className="relative flex justify-center text-xs"><span className="bg-background px-2 text-muted-foreground">or file a report</span></div>
        </div>

        <div className="space-y-3">
          {!user && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Your name</Label><Input value={form.reporter_name} onChange={e=>setForm({...form, reporter_name: e.target.value})} /></div>
              <div className="space-y-1.5"><Label>Phone</Label><Input value={form.reporter_phone} onChange={e=>setForm({...form, reporter_phone: e.target.value})} /></div>
              <div className="space-y-1.5 col-span-2"><Label>Email</Label><Input type="email" value={form.reporter_email} onChange={e=>setForm({...form, reporter_email: e.target.value})} /></div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Category</Label>
              <Select value={form.category} onValueChange={(v)=>setForm({...form, category: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="unauthorized_transaction">Unauthorized transaction</SelectItem>
                  <SelectItem value="phishing">Phishing / impersonation</SelectItem>
                  <SelectItem value="account_takeover">Account takeover</SelectItem>
                  <SelectItem value="merchant_fraud">Merchant fraud</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Severity</Label>
              <Select value={form.severity} onValueChange={(v)=>setForm({...form, severity: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical — money lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={4} placeholder="When did it happen? What did you notice? Any reference numbers?"
              value={form.description} onChange={e=>setForm({...form, description: e.target.value})} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button>
          <Button onClick={submit} disabled={submitting}>{submitting ? "Submitting…" : "Submit report"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
