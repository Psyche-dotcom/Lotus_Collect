import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/lib/use-role";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Users, Building2, Landmark, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ngn, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/admin")({ component: Admin });

function Admin() {
  const { isAdmin, isLoading } = useIsAdmin();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Loader2 className="h-8 w-8 mx-auto animate-spin text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">Checking permissions…</p>
        </CardContent>
      </Card>
    );
  }

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <ShieldCheck className="h-10 w-10 mx-auto text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">
            Admin access required. Ask a workspace admin to promote your account.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            To bootstrap the first admin, an existing admin must add your user id to{" "}
            <code>user_roles</code>.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-primary" /> Admin Console
        </h1>
        <p className="text-muted-foreground mt-1">
          Platform-wide oversight: users, KYC, financing approvals and audit trail.
        </p>
      </div>
      <AdminStats />
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">
            <Users className="h-4 w-4 mr-1" />
            Users & Roles
          </TabsTrigger>
          <TabsTrigger value="kyc">
            <Building2 className="h-4 w-4 mr-1" />
            KYC Queue
          </TabsTrigger>
          <TabsTrigger value="financing">
            <Landmark className="h-4 w-4 mr-1" />
            Financing
          </TabsTrigger>
          <TabsTrigger value="audit">
            <FileText className="h-4 w-4 mr-1" />
            Audit Log
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <UsersPanel />
        </TabsContent>
        <TabsContent value="kyc">
          <KycPanel />
        </TabsContent>
        <TabsContent value="financing">
          <FinancingPanel />
        </TabsContent>
        <TabsContent value="audit">
          <AuditPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AdminStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [u, m, c, f] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("merchants").select("*", { count: "exact", head: true }),
        supabase.from("collections").select("amount").eq("status", "successful"),
        supabase
          .from("financing_requests")
          .select("amount")
          .in("status", ["approved", "disbursed", "active"]),
      ]);
      return {
        users: u.count ?? 0,
        merchants: m.count ?? 0,
        collected: (c.data ?? []).reduce((s, x) => s + Number(x.amount), 0),
        financing: (f.data ?? []).reduce((s, x) => s + Number(x.amount), 0),
      };
    },
  });
  const items = [
    { label: "Users", value: stats?.users ?? 0, format: (v: number) => String(v) },
    { label: "Merchants", value: stats?.merchants ?? 0, format: (v: number) => String(v) },
    { label: "Platform collections", value: stats?.collected ?? 0, format: ngn },
    { label: "Active financing", value: stats?.financing ?? 0, format: ngn },
  ];
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, format }) => (
        <Card key={label}>
          <CardContent className="p-5">
            <div className="text-sm text-muted-foreground">{label}</div>
            {isLoading ? (
              <Skeleton className="h-8 w-24 mt-2" />
            ) : (
              <div className="text-2xl font-bold mt-2">{format(value)}</div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TableLoading({ cols }: { cols: number }) {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <tr key={i} className="border-b last:border-0">
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="p-3">
              <Skeleton className="h-4 w-full" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function TableEmpty({ message }: { message: string }) {
  return (
    <tr>
      <td colSpan={99} className="p-10 text-center text-sm text-muted-foreground">
        {message}
      </td>
    </tr>
  );
}

function UsersPanel() {
  const qc = useQueryClient();
  const { data: profiles = [], isLoading: loadingProfiles } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const { data: roles = [], isLoading: loadingRoles } = useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("*");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const isLoading = loadingProfiles || loadingRoles;

  const setRole = async (userId: string, role: string) => {
    await supabase.from("user_roles").delete().eq("user_id", userId);
    const { error } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role: role as any });
    if (error) return toast.error(error.message);
    toast.success("Role updated");
    qc.invalidateQueries({ queryKey: ["admin-roles"] });
  };
  return (
    <Card className="mt-4">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Business</th>
                <th className="text-left p-3">Joined</th>
                <th className="text-left p-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableLoading cols={4} />
              ) : profiles.length === 0 ? (
                <TableEmpty message="No users yet." />
              ) : (
                profiles.map((p: any) => {
                  const r = (roles as any[]).find((x) => x.user_id === p.id);
                  return (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="p-3">
                        {p.full_name ?? "—"}
                        <div className="text-xs text-muted-foreground font-mono">
                          {p.id.slice(0, 8)}
                        </div>
                      </td>
                      <td className="p-3 text-muted-foreground">{p.business_name ?? "—"}</td>
                      <td className="p-3 text-muted-foreground">{shortDate(p.created_at)}</td>
                      <td className="p-3">
                        <Select value={r?.role ?? "staff"} onValueChange={(v) => setRole(p.id, v)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="staff">Staff</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function KycPanel() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin-merchants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("merchants")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

  // Live updates: re-fetch whenever any merchant row is inserted or updated
  useEffect(() => {
    const channel = supabase
      .channel("admin-merchants-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "merchants" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-merchants"] });
        qc.invalidateQueries({ queryKey: ["admin-stats"] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);

  const setKyc = async (id: string, kyc_status: string) => {
    const { error } = await supabase
      .from("merchants")
      .update({ kyc_status: kyc_status as any })
      .eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`KYC ${kyc_status}`);
    qc.invalidateQueries({ queryKey: ["admin-merchants"] });
  };
  return (
    <Card className="mt-4">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b">
              <tr>
                <th className="text-left p-3">Business</th>
                <th className="text-left p-3">RC</th>
                <th className="text-left p-3">Contact</th>
                <th className="text-left p-3">Risk</th>
                <th className="text-left p-3">KYC</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableLoading cols={6} />
              ) : rows.length === 0 ? (
                <TableEmpty message="No merchants yet." />
              ) : (
                (rows as any[]).map((m) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="p-3 font-medium">
                      {m.business_name}
                      <div className="text-xs text-muted-foreground">{m.category}</div>
                    </td>
                    <td className="p-3 font-mono text-xs">{m.rc_number ?? "—"}</td>
                    <td className="p-3 text-muted-foreground text-xs">
                      {m.contact_email}
                      <div>{m.contact_phone}</div>
                    </td>
                    <td className="p-3">{m.risk_score}</td>
                    <td className="p-3">
                      <Badge className="capitalize">{m.kyc_status?.replace("_", " ")}</Badge>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <Button size="sm" variant="ghost" onClick={() => setKyc(m.id, "in_review")}>
                        Review
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setKyc(m.id, "approved")}>
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => setKyc(m.id, "rejected")}
                      >
                        Reject
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function FinancingPanel() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin-financing"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("financing_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("financing_requests")
      .update({ status: status as any })
      .eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin-financing"] });
    toast.success(`Marked ${status}`);
  };
  return (
    <Card className="mt-4">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b">
              <tr>
                <th className="text-left p-3">Product</th>
                <th className="text-right p-3">Amount</th>
                <th className="text-left p-3">Tenor</th>
                <th className="text-left p-3">Purpose</th>
                <th className="text-left p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableLoading cols={6} />
              ) : rows.length === 0 ? (
                <TableEmpty message="No financing requests yet." />
              ) : (
                (rows as any[]).map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="p-3 capitalize font-medium">{r.product?.replace("_", " ")}</td>
                    <td className="p-3 text-right">{ngn(Number(r.amount))}</td>
                    <td className="p-3">{r.tenor_months} mo</td>
                    <td className="p-3 text-muted-foreground max-w-xs truncate">{r.purpose}</td>
                    <td className="p-3">
                      <Badge className="capitalize">{r.status}</Badge>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {r.status === "submitted" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setStatus(r.id, "screening")}
                        >
                          Screen
                        </Button>
                      )}
                      {["submitted", "screening"].includes(r.status) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setStatus(r.id, "approved")}
                        >
                          Approve
                        </Button>
                      )}
                      {r.status === "approved" && (
                        <Button size="sm" onClick={() => setStatus(r.id, "disbursed")}>
                          Disburse
                        </Button>
                      )}
                      {!["closed", "rejected"].includes(r.status) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          onClick={() => setStatus(r.id, "rejected")}
                        >
                          Reject
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function AuditPanel() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["admin-audit"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  return (
    <Card className="mt-4">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground border-b">
              <tr>
                <th className="text-left p-3">When</th>
                <th className="text-left p-3">Action</th>
                <th className="text-left p-3">Entity</th>
                <th className="text-left p-3">Actor</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableLoading cols={4} />
              ) : logs.length === 0 ? (
                <TableEmpty message="No audit entries yet." />
              ) : (
                (logs as any[]).map((l) => (
                  <tr key={l.id} className="border-b last:border-0">
                    <td className="p-3 text-muted-foreground">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="p-3 font-mono text-xs">{l.action}</td>
                    <td className="p-3">
                      {l.entity}
                      {l.entity_id ? (
                        <span className="text-xs text-muted-foreground font-mono">
                          {" "}
                          · {l.entity_id.slice(0, 8)}
                        </span>
                      ) : null}
                    </td>
                    <td className="p-3 font-mono text-xs">{l.actor_id?.slice(0, 8) ?? "system"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
