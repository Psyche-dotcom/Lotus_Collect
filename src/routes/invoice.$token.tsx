import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LotusLogo } from "@/components/LotusLogo";
import { ngn, shortDate } from "@/lib/format";
import { Printer, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/invoice/$token")({ component: InvoicePage });

function InvoicePage() {
  const { token } = Route.useParams();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ["public-invoice", token],
    queryFn: async () => (await supabase.from("invoices").select("*").eq("share_token", token).maybeSingle()).data,
  });
  const { data: items = [] } = useQuery({
    queryKey: ["public-invoice-items", invoice?.id],
    enabled: !!invoice,
    queryFn: async () => (await supabase.from("invoice_items").select("*").eq("invoice_id", invoice!.id)).data ?? [],
  });
  const { data: issuer } = useQuery({
    queryKey: ["public-invoice-issuer", invoice?.owner_id],
    enabled: !!invoice,
    queryFn: async () => (await supabase.from("profiles").select("business_name, full_name").eq("id", invoice!.owner_id).maybeSingle()).data,
  });

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  if (!invoice) return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold">Invoice not found</h1></div></div>;

  const paid = invoice.status === "paid";

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto bg-card rounded-xl shadow-sm border print:shadow-none print:border-0">
        <div className="flex items-start justify-between p-8 border-b">
          <div className="flex items-center gap-2 text-primary"><LotusLogo className="h-7 w-7" />
            <div><div className="font-semibold text-foreground">{issuer?.business_name ?? "Lotus Collect"}</div><div className="text-xs text-muted-foreground">Powered by Lotus Bank</div></div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Invoice</div>
            <div className="font-mono font-semibold">{invoice.invoice_number}</div>
            {paid && <div className="mt-2 inline-flex items-center gap-1 text-[oklch(0.45_0.15_160)] text-sm font-medium"><CheckCircle2 className="h-4 w-4" />Paid</div>}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 p-8 border-b">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Billed to</div>
            <div className="font-semibold">{invoice.customer_name}</div>
            {invoice.customer_email && <div className="text-sm text-muted-foreground">{invoice.customer_email}</div>}
            {invoice.customer_phone && <div className="text-sm text-muted-foreground">{invoice.customer_phone}</div>}
          </div>
          <div className="sm:text-right">
            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Dates</div>
            <div className="text-sm">Issued: <b>{shortDate(invoice.issue_date)}</b></div>
            {invoice.due_date && <div className="text-sm">Due: <b>{shortDate(invoice.due_date)}</b></div>}
          </div>
        </div>

        <div className="p-8">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b">
              <tr><th className="text-left py-2">Description</th><th className="text-right py-2">Qty</th><th className="text-right py-2">Unit</th><th className="text-right py-2">Amount</th></tr>
            </thead>
            <tbody>
              {(items as any[]).map((it) => (
                <tr key={it.id} className="border-b last:border-0">
                  <td className="py-3">{it.description}</td>
                  <td className="py-3 text-right">{it.quantity}</td>
                  <td className="py-3 text-right">{ngn(Number(it.unit_price))}</td>
                  <td className="py-3 text-right font-medium">{ngn(Number(it.amount))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-6 flex justify-end">
            <div className="w-64 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{ngn(Number(invoice.subtotal))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{ngn(Number(invoice.tax))}</span></div>
              <div className="flex justify-between text-lg pt-2 border-t font-bold"><span>Total</span><span>{ngn(Number(invoice.total))}</span></div>
            </div>
          </div>
          {invoice.notes && <div className="mt-8 p-4 rounded-lg bg-muted/50 text-sm"><div className="font-semibold mb-1">Notes</div>{invoice.notes}</div>}
        </div>

        <div className="p-6 border-t flex justify-end gap-2 print:hidden">
          <Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4 mr-1.5" /> Print / Save PDF</Button>
        </div>
      </div>
    </div>
  );
}
