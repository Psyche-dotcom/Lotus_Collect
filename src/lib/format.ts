export const ngn = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

export const shortDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
}

export function genVA() {
  // 10-digit virtual account number starting with 92 (Lotus prefix)
  return "92" + Math.floor(10000000 + Math.random() * 89999999).toString();
}

export function genInvoiceNumber() {
  const d = new Date();
  return `INV-${d.getFullYear()}${(d.getMonth()+1).toString().padStart(2,"0")}-${Math.floor(1000+Math.random()*9000)}`;
}
