import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LotusLogo } from "@/components/LotusLogo";
import {
  ReportSuspiciousActivity,
  SUPPORT_PHONE,
  SUPPORT_EMAIL,
} from "@/components/ReportSuspiciousActivity";
import heroImg from "@/assets/hero-merchant.jpg";
import audienceImg from "@/assets/audience-collage.jpg";
import {
  Wallet,
  ShieldCheck,
  Building2,
  BarChart3,
  Repeat2,
  PiggyBank,
  ArrowRight,
  CheckCircle2,
  Landmark,
  FileCheck,
  Banknote,
  Package,
  Globe,
  FileText,
  Users,
  Phone,
  Mail,
  ShieldAlert,
} from "lucide-react";

export const Route = createFileRoute("/")({ component: Landing });

const capabilities = [
  {
    icon: Wallet,
    title: "Unified collections",
    desc: "Virtual accounts, transfers, QR, POS, payment links and invoices — one real-time ledger.",
  },
  {
    icon: Package,
    title: "Inventory management",
    desc: "Track stock, SKUs, prices and movements across outlets with low-stock alerts.",
  },
  {
    icon: Globe,
    title: "Storefront builder",
    desc: "Spin up a hosted online store linked to your inventory in minutes — pick a template, publish.",
  },
  {
    icon: FileText,
    title: "Invoicing",
    desc: "Generate professional invoices with shareable payment links and PDF-ready layouts.",
  },
  {
    icon: Building2,
    title: "Merchant & outlet management",
    desc: "KYB onboarding with document capture, risk scoring and branch-level access.",
  },
  {
    icon: Repeat2,
    title: "Automated reconciliation",
    desc: "Real-time settlement tracking with automated matching and exception workflows.",
  },
  {
    icon: BarChart3,
    title: "Business intelligence",
    desc: "Cashflow, channel mix and product analytics tailored for SME owners.",
  },
  {
    icon: ShieldCheck,
    title: "Governance & audit",
    desc: "Maker-checker approvals, tamper-evident logs and full traceability.",
  },
];

const products = [
  {
    name: "Murabaha",
    icon: Banknote,
    pitch: "Cost-plus asset sale",
    body: "Bank purchases the asset, discloses cost, adds an agreed margin and sells to the customer on deferred terms.",
  },
  {
    name: "Ijara",
    icon: Landmark,
    pitch: "Compliant leasing",
    body: "Bank acquires the asset and leases it to the customer on a fixed rental schedule.",
  },
  {
    name: "Qard Hasan",
    icon: FileCheck,
    pitch: "Benevolent advance",
    body: "Interest-free, principal-only advance for defined support cases under policy.",
  },
];

const audience = [
  {
    icon: Users,
    title: "SME owners & traders",
    desc: "Run inventory, collect payments, generate invoices and save — all in one place.",
  },
  {
    icon: Building2,
    title: "Bank operations",
    desc: "Onboard merchants, approve financing and monitor reconciliation across the portfolio.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance & audit",
    desc: "Full audit trail, Sharia-board alignment and CBN-aligned operations.",
  },
  {
    icon: Landmark,
    title: "Cooperatives & groups",
    desc: "Run rotating savings (Esusu / Ajo) with transparent cycles and member payouts.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-primary">
            <LotusLogo className="h-8 w-8" />
            <div className="leading-tight">
              <div className="font-semibold text-foreground">Lotus Collect</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                A Lotus Bank Platform
              </div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#capabilities" className="hover:text-foreground">
              Platform
            </a>
            <a href="#tawfir" className="hover:text-foreground">
              Tawfir Savings
            </a>
            <a href="#financing" className="hover:text-foreground">
              Islamic Financing
            </a>
            <a href="#audience" className="hover:text-foreground">
              Who it's for
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <ReportSuspiciousActivity />
            </div>
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link to="/login">
              <Button size="sm">
                Open an account <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden min-h-[92vh] flex items-center bg-[oklch(0.13_0.04_270)]">
        {/* Radial gradient overlays */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 60% 40%, oklch(0.3 0.18 220 / 0.45), transparent 70%), radial-gradient(ellipse 50% 50% at 10% 80%, oklch(0.45 0.2 160 / 0.25), transparent 60%)",
          }}
        />
        {/* Subtle grid lines */}
        <div
          className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-32 w-full grid md:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs uppercase tracking-widest text-white/70 mb-8">
              <span className="h-2 w-2 rounded-full bg-[oklch(0.72_0.2_160)] animate-pulse" />
              Sharia-compliant · CBN aligned
            </div>

            <h1 className="text-5xl md:text-[3.75rem] font-extrabold leading-[1.08] tracking-tight text-white">
              Collect. Sell.
              <br />
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.72 0.2 160), oklch(0.65 0.18 220))",
                }}
              >
                Save. Grow.
              </span>
            </h1>

            <p className="mt-6 text-lg text-white/65 leading-relaxed max-w-lg">
              The all-in-one SME operating layer — real-time collections, inventory, invoicing, a
              hosted storefront, Tawfir savings and Islamic financing.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/login">
                <Button
                  size="lg"
                  className="bg-[oklch(0.72_0.2_160)] text-white hover:bg-[oklch(0.65_0.2_160)] font-semibold px-7 shadow-lg"
                >
                  Open an account <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
              <a href="#capabilities">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/5 text-white border-white/20 hover:bg-white/12 font-medium"
                >
                  See the platform
                </Button>
              </a>
            </div>

            {/* Trust icons */}
            <div className="mt-12 flex flex-wrap items-center gap-6 text-sm text-white/50">
              {[
                { icon: ShieldCheck, label: "No-riba financing" },
                { icon: Building2, label: "KYB onboarding" },
                { icon: BarChart3, label: "Live analytics" },
                { icon: Wallet, label: "6+ payment channels" },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-[oklch(0.72_0.2_160)]" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Right: dashboard preview */}
          <div className="relative">
            <div
              className="absolute -inset-6 rounded-3xl blur-3xl -z-10"
              style={{
                background: "radial-gradient(circle, oklch(0.45 0.2 220 / 0.5), transparent 70%)",
              }}
            />

            <div className="rounded-2xl bg-white/6 border border-white/10 backdrop-blur-sm overflow-hidden shadow-2xl">
              {/* Fake browser chrome */}
              <div className="flex items-center gap-2 px-4 py-3 bg-white/5 border-b border-white/8">
                <span className="h-3 w-3 rounded-full bg-[oklch(0.7_0.2_20)]" />
                <span className="h-3 w-3 rounded-full bg-[oklch(0.78_0.18_75)]" />
                <span className="h-3 w-3 rounded-full bg-[oklch(0.65_0.18_160)]" />
                <div className="ml-3 flex-1 h-5 bg-white/10 rounded text-[11px] text-white/30 px-2 flex items-center">
                  app.lotusbank.com
                </div>
              </div>

              {/* Stats strip */}
              <div className="grid grid-cols-3 gap-px bg-white/8">
                {[
                  { label: "Today's collections", value: "₦1,240,500", trend: "↑ 12.4%", up: true },
                  { label: "Active merchants", value: "48", trend: "↑ 3 new", up: true },
                  { label: "Inventory value", value: "₦8.3M", trend: "↓ 2.1%", up: false },
                ].map(({ label, value, trend, up }) => (
                  <div key={label} className="bg-[oklch(0.13_0.04_270)] px-4 py-3">
                    <div className="text-[10px] text-white/40 uppercase tracking-wider">
                      {label}
                    </div>
                    <div className="mt-1 text-lg font-bold text-white">{value}</div>
                    <div
                      className={`text-[11px] mt-0.5 ${up ? "text-[oklch(0.65_0.18_160)]" : "text-[oklch(0.7_0.15_75)]"}`}
                    >
                      {trend} vs yesterday
                    </div>
                  </div>
                ))}
              </div>

              {/* Image */}
              <div className="relative">
                <img
                  src={heroImg}
                  alt="Nigerian SME owner managing her business with Lotus Collect"
                  width={1536}
                  height={700}
                  className="w-full h-52 object-cover object-top"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.13_0.04_270)] via-transparent to-transparent" />
              </div>

              {/* KYC pipeline row */}
              <div className="px-4 py-3 flex items-center justify-between gap-2">
                <div className="text-xs text-white/50 font-medium">KYC pipeline</div>
                <div className="flex items-center gap-3">
                  {[
                    { label: "Pending", color: "bg-[oklch(0.78_0.15_75)]", count: 5 },
                    { label: "In review", color: "bg-[oklch(0.6_0.15_240)]", count: 12 },
                    { label: "Approved", color: "bg-[oklch(0.65_0.18_160)]", count: 31 },
                  ].map(({ label, color, count }) => (
                    <span key={label} className="flex items-center gap-1 text-[11px] text-white/50">
                      <span className={`h-2 w-2 rounded-full ${color}`} />
                      {count} {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating notification badge */}
            <div className="absolute -bottom-5 -left-5 rounded-xl bg-[oklch(0.18_0.06_270)] border border-white/12 px-4 py-2.5 shadow-xl backdrop-blur-sm">
              <div className="text-[10px] uppercase text-white/40 tracking-wider">
                Latest collection
              </div>
              <div className="text-sm font-bold text-white mt-0.5">+ ₦45,000 via Virtual Acct</div>
              <div className="text-[10px] text-[oklch(0.65_0.18_160)] mt-0.5">
                Just now · Zainab Traders
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="capabilities" className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-wider text-accent font-semibold">
              Core platform
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl font-bold">
              Everything an SME needs, one operating layer.
            </h2>
            <p className="mt-3 text-muted-foreground">
              From a single dashboard: collect payments, run your inventory, publish a storefront,
              invoice clients and grow your savings.
            </p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {capabilities.map((c) => (
              <div
                key={c.title}
                className="rounded-xl border bg-card p-5 hover:shadow-sm transition-shadow"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tawfir" className="py-20 md:py-28 bg-muted/40 border-y">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs uppercase tracking-wider text-accent font-semibold">
              Tawfir Savings
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl font-bold">
              Save with purpose — individually or together.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Tawfir helps you put money aside for what matters. Set personal savings goals with
              auto-sweep from your collections, or run a transparent group savings circle
              (Esusu/Ajo) with your trusted community.
            </p>
            <div className="mt-6 space-y-3 text-sm">
              {[
                [
                  "Goal-based savings",
                  "Set a target, choose a sweep %, watch it grow on every collection.",
                ],
                [
                  "Group rotating savings",
                  "Run an Esusu cycle with up to a dozen members, transparent payouts.",
                ],
                [
                  "No interest, full transparency",
                  "Sharia-aligned, no riba, complete audit of every contribution.",
                ],
              ].map(([t, d]) => (
                <div key={t} className="flex gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">{t}</div>
                    <div className="text-muted-foreground">{d}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link to="/login">
                <Button>
                  Start saving <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-card border p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-xl bg-accent/15 text-primary flex items-center justify-center">
                <PiggyBank className="h-6 w-6" />
              </div>
              <div>
                <div className="font-semibold">Hajj 2027 Fund</div>
                <div className="text-xs text-muted-foreground">Personal goal • 5% auto-sweep</div>
              </div>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: "62%" }} />
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted-foreground">₦1,860,000 saved</span>
              <span className="font-semibold">of ₦3,000,000</span>
            </div>
            <div className="mt-6 pt-6 border-t">
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                Group circle · Lagos Traders
              </div>
              <div className="grid grid-cols-6 gap-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium ${i <= 3 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                  >
                    M{i}
                  </div>
                ))}
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                Cycle 3 of 6 · Next payout to M4 on 25 Jun
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="financing" className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-wider text-accent font-semibold">
              Islamic Financing
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl font-bold">
              Asset-backed, transparent, governed.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Each product follows a defined approval, booking and settlement sequence with
              maker-checker controls and Sharia board review.
            </p>
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-5">
            {products.map((p) => (
              <div key={p.name} className="rounded-xl border bg-card p-6">
                <div className="h-10 w-10 rounded-lg bg-accent/15 flex items-center justify-center">
                  <p.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <h3 className="text-xl font-semibold">{p.name}</h3>
                  <span className="text-xs text-muted-foreground">{p.pitch}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="audience" className="py-20 md:py-28 bg-muted/40 border-y">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-wider text-accent font-semibold">
              Built for everyone in the value chain
            </div>
            <h2 className="mt-2 text-3xl md:text-4xl font-bold">
              From traders to compliance teams.
            </h2>
          </div>
          <img
            src={audienceImg}
            alt="Nigerian small business owners — tailor, market trader and food vendor"
            loading="lazy"
            width={1536}
            height={768}
            className="mt-10 rounded-2xl border w-full h-auto"
          />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {audience.map((a) => (
              <div key={a.title} className="rounded-xl border bg-card p-6">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <a.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{a.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{a.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-16 rounded-2xl bg-primary text-primary-foreground p-10 md:p-14 text-center">
            <h3 className="text-2xl md:text-3xl font-bold">Ready to bank smarter?</h3>
            <p className="mt-3 text-white/80 max-w-xl mx-auto">
              Create your Lotus Collect workspace and start running your business end-to-end in
              minutes.
            </p>
            <div className="mt-6">
              <Link to="/login">
                <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Open an account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="safety" className="py-16 md:py-20 bg-card">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <div className="text-xs uppercase tracking-wider text-destructive font-semibold flex items-center gap-2">
              <ShieldAlert className="h-4 w-4" /> Trust & Safety
            </div>
            <h2 className="mt-2 text-2xl md:text-3xl font-bold">
              See something off? Report it instantly.
            </h2>
            <p className="mt-2 text-muted-foreground max-w-2xl">
              Our fraud desk is available 24/7. Call or email us, or file a written report — we'll
              investigate every case.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <a href={`tel:${SUPPORT_PHONE}`}>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Phone className="h-4 w-4" /> Call {SUPPORT_PHONE}
              </Button>
            </a>
            <a href={`mailto:${SUPPORT_EMAIL}?subject=Suspicious%20activity%20report`}>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Mail className="h-4 w-4" /> {SUPPORT_EMAIL}
              </Button>
            </a>
            <ReportSuspiciousActivity
              trigger={
                <Button className="w-full justify-start gap-2">
                  <ShieldAlert className="h-4 w-4" /> File a report
                </Button>
              }
            />
          </div>
        </div>
      </section>

      <footer className="border-t py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="text-primary">
              <LotusLogo className="h-5 w-5" />
            </span>
            <span>© {new Date().getFullYear()} Lotus Bank · Licensed by CBN</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${SUPPORT_PHONE}`}
              className="hover:text-foreground flex items-center gap-1"
            >
              <Phone className="h-3.5 w-3.5" />
              {SUPPORT_PHONE}
            </a>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="hover:text-foreground flex items-center gap-1"
            >
              <Mail className="h-3.5 w-3.5" />
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
