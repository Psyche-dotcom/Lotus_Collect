import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LotusLogo } from "@/components/LotusLogo";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) router.navigate({ to: "/app" });
  }, [user, router]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
    router.navigate({ to: "/app" });
  };

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: `${window.location.origin}/app`,
        data: { full_name: fullName, business_name: businessName },
      },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — you're signed in");
    router.navigate({ to: "/app" });
  };

  const google = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/app` });
    if (res.error) toast.error("Google sign-in failed");
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between p-10 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-30"
             style={{ backgroundImage: "radial-gradient(circle at 20% 20%, oklch(0.72 0.12 190 / 0.5), transparent 50%), radial-gradient(circle at 80% 80%, oklch(0.55 0.18 305 / 0.4), transparent 50%)" }} />
        <Link to="/" className="relative flex items-center gap-2">
          <LotusLogo className="h-8 w-8 text-primary-foreground" />
          <div>
            <div className="font-semibold">Lotus Collect</div>
            <div className="text-[10px] uppercase tracking-wider text-white/70">A Lotus Bank Platform</div>
          </div>
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight max-w-md">A smarter, halal way to manage your business.</h2>
          <p className="mt-4 text-white/80 max-w-md">
            Collections, merchants, reconciliation and Sharia-compliant financing — in one governed workspace.
          </p>
        </div>
        <div className="relative text-sm text-white/60">© {new Date().getFullYear()} Lotus Bank · Licensed by CBN</div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-10">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="md:hidden flex items-center gap-2 text-primary mb-2"><LotusLogo className="h-6 w-6" /><span className="font-semibold text-foreground">Lotus Collect</span></div>
            <CardTitle>Welcome</CardTitle>
            <CardDescription>Sign in or create your Lotus Collect workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={signIn} className="space-y-3 mt-4">
                  <div className="space-y-1.5"><Label htmlFor="e1">Email</Label><Input id="e1" type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="p1">Password</Label><Input id="p1" type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></div>
                  <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={signUp} className="space-y-3 mt-4">
                  <div className="space-y-1.5"><Label htmlFor="n">Full name</Label><Input id="n" required value={fullName} onChange={e=>setFullName(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="b">Business name</Label><Input id="b" required value={businessName} onChange={e=>setBusinessName(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="e2">Email</Label><Input id="e2" type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label htmlFor="p2">Password</Label><Input id="p2" type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} /></div>
                  <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
            <Button type="button" variant="outline" className="w-full" onClick={google}>
              <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.83z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>
              Continue with Google
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
