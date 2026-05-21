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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PiggyBank, Plus, Users, Coins, Crown } from "lucide-react";
import { toast } from "sonner";
import { ngn, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/tawfir")({ component: Tawfir });

function Tawfir() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Tawfir Savings</h1>
        <p className="text-muted-foreground mt-1">
          Save with purpose — personal goals or group rotating circles. No interest, full
          transparency.
        </p>
      </div>
      <Tabs defaultValue="goals">
        <TabsList>
          <TabsTrigger value="goals">
            <PiggyBank className="h-4 w-4 mr-1" /> Goals
          </TabsTrigger>
          <TabsTrigger value="groups">
            <Users className="h-4 w-4 mr-1" /> Group circles
          </TabsTrigger>
        </TabsList>
        <TabsContent value="goals">
          <Goals />
        </TabsContent>
        <TabsContent value="groups">
          <Groups />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Goals() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [contribOpen, setContribOpen] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    target_amount: "",
    target_date: "",
    sweep_percent: "5",
  });
  const [contrib, setContrib] = useState({ amount: "", note: "" });

  const { data: goals = [] } = useQuery({
    queryKey: ["tawfir-goals"],
    queryFn: async () =>
      (await supabase.from("tawfir_goals").select("*").order("created_at", { ascending: false }))
        .data ?? [],
  });

  const create = async () => {
    if (!user) return;
    const amt = parseFloat(form.target_amount);
    if (!form.name || !amt) return toast.error("Name and target amount required");
    const { error } = await supabase.from("tawfir_goals").insert({
      owner_id: user.id,
      name: form.name,
      target_amount: amt,
      target_date: form.target_date || null,
      sweep_percent: parseFloat(form.sweep_percent) || 0,
    });
    if (error) return toast.error(error.message);
    toast.success("Goal created");
    setOpen(false);
    setForm({ name: "", target_amount: "", target_date: "", sweep_percent: "5" });
    qc.invalidateQueries({ queryKey: ["tawfir-goals"] });
  };

  const addContribution = async (goalId: string) => {
    if (!user) return;
    const amt = parseFloat(contrib.amount);
    if (!amt || amt <= 0) return toast.error("Enter an amount");
    const goal: any = goals.find((g: any) => g.id === goalId);
    const newAmount = Number(goal.current_amount) + amt;
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase
        .from("tawfir_contributions")
        .insert({ goal_id: goalId, owner_id: user.id, amount: amt, note: contrib.note || null }),
      supabase
        .from("tawfir_goals")
        .update({
          current_amount: newAmount,
          status: newAmount >= Number(goal.target_amount) ? "completed" : goal.status,
        })
        .eq("id", goalId),
    ]);
    if (e1 || e2) return toast.error((e1 || e2)!.message);
    toast.success("Contribution added");
    setContribOpen(null);
    setContrib({ amount: "", note: "" });
    qc.invalidateQueries({ queryKey: ["tawfir-goals"] });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> New goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create savings goal</DialogTitle>
              <DialogDescription>
                Set a savings target with optional auto-sweep from collections.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Goal name *</Label>
                <Input
                  placeholder="e.g. Hajj 2027 Fund"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Target amount (NGN)</Label>
                  <Input
                    type="number"
                    value={form.target_amount}
                    onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Target date</Label>
                  <Input
                    type="date"
                    value={form.target_date}
                    onChange={(e) => setForm({ ...form, target_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Auto-sweep from collections (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={form.sweep_percent}
                  onChange={(e) => setForm({ ...form, sweep_percent: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  A portion of each successful collection will be earmarked for this goal.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={create}>Create goal</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {goals.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <PiggyBank className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">
              No goals yet. Create your first savings goal to start putting money aside.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((g: any) => {
            const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100);
            return (
              <Card key={g.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold">{g.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {g.sweep_percent}% auto-sweep ·{" "}
                        {g.target_date ? `due ${shortDate(g.target_date)}` : "no deadline"}
                      </div>
                    </div>
                    <Badge className="capitalize">{g.status}</Badge>
                  </div>
                  <div className="mt-4 h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {ngn(Number(g.current_amount))} saved
                    </span>
                    <span className="font-semibold">of {ngn(Number(g.target_amount))}</span>
                  </div>
                  <div className="mt-4">
                    <Button size="sm" onClick={() => setContribOpen(g.id)}>
                      <Coins className="h-4 w-4 mr-1" />
                      Add contribution
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!contribOpen} onOpenChange={(v) => !v && setContribOpen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add contribution</DialogTitle>
            <DialogDescription>
              Record a manual contribution to your savings goal.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Amount (NGN)</Label>
              <Input
                type="number"
                value={contrib.amount}
                onChange={(e) => setContrib({ ...contrib, amount: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Input
                value={contrib.note}
                onChange={(e) => setContrib({ ...contrib, note: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => contribOpen && addContribution(contribOpen)}>
              Save contribution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Groups() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    contribution_amount: "",
    frequency: "monthly",
    member_capacity: "6",
  });
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinName, setJoinName] = useState("");

  const { data: groups = [] } = useQuery({
    queryKey: ["tawfir-groups"],
    queryFn: async () =>
      (
        await supabase
          .from("tawfir_groups")
          .select("*, tawfir_group_members(*)")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const create = async () => {
    if (!user) return;
    const amt = parseFloat(form.contribution_amount);
    if (!form.name || !amt) return toast.error("Name and contribution amount required");
    const { data: g, error } = await supabase
      .from("tawfir_groups")
      .insert({
        admin_id: user.id,
        name: form.name,
        description: form.description || null,
        contribution_amount: amt,
        frequency: form.frequency as any,
        member_capacity: parseInt(form.member_capacity) || 6,
      })
      .select()
      .single();
    if (error || !g) return toast.error(error?.message ?? "Failed");
    // auto-add admin as member position 1
    await supabase.from("tawfir_group_members").insert({
      group_id: g.id,
      user_id: user.id,
      display_name: user.email?.split("@")[0] ?? "Admin",
      position: 1,
    });
    toast.success(`Group created. Invite code: ${g.invite_code}`);
    setOpen(false);
    setForm({
      name: "",
      description: "",
      contribution_amount: "",
      frequency: "monthly",
      member_capacity: "6",
    });
    qc.invalidateQueries({ queryKey: ["tawfir-groups"] });
  };

  const join = async () => {
    if (!user || !joinCode || !joinName) return toast.error("Code and display name required");
    const { data: g, error: e1 } = await supabase
      .from("tawfir_groups")
      .select("*")
      .eq("invite_code", joinCode.toUpperCase())
      .maybeSingle();
    if (e1 || !g) return toast.error("Group not found");
    const { data: existingMembers } = await supabase
      .from("tawfir_group_members")
      .select("position")
      .eq("group_id", g.id);
    const nextPos = (existingMembers?.length ?? 0) + 1;
    if (nextPos > g.member_capacity) return toast.error("Group is full");
    const { error } = await supabase.from("tawfir_group_members").insert({
      group_id: g.id,
      user_id: user.id,
      display_name: joinName,
      position: nextPos,
    });
    if (error) return toast.error(error.message);
    toast.success(`Joined ${g.name} at position ${nextPos}`);
    setJoinOpen(false);
    setJoinCode("");
    setJoinName("");
    qc.invalidateQueries({ queryKey: ["tawfir-groups"] });
  };

  const advanceCycle = async (g: any) => {
    const members = (g.tawfir_group_members as any[]).sort((a, b) => a.position - b.position);
    const recipient = members[(g.current_cycle - 1) % members.length];
    await Promise.all([
      supabase
        .from("tawfir_group_members")
        .update({ payout_received: true, payout_at: new Date().toISOString() })
        .eq("id", recipient.id),
      supabase
        .from("tawfir_groups")
        .update({
          current_cycle: g.current_cycle + 1,
          status: g.current_cycle >= members.length ? "completed" : "active",
        })
        .eq("id", g.id),
    ]);
    toast.success(`Payout marked for ${recipient.display_name}`);
    qc.invalidateQueries({ queryKey: ["tawfir-groups"] });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex justify-end gap-2">
        <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Users className="h-4 w-4 mr-1" /> Join with code
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Join a group</DialogTitle>
              <DialogDescription>
                Enter the group invite code to join a savings circle.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Invite code</Label>
                <Input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Display name</Label>
                <Input value={joinName} onChange={(e) => setJoinName(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={join}>Join</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> New group
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a savings group</DialogTitle>
              <DialogDescription>
                Start a new Esusu/Ajo savings circle for your group.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Group name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Amount per cycle</Label>
                  <Input
                    type="number"
                    value={form.contribution_amount}
                    onChange={(e) => setForm({ ...form, contribution_amount: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Frequency</Label>
                  <Select
                    value={form.frequency}
                    onValueChange={(v) => setForm({ ...form, frequency: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="biweekly">Bi-weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Members</Label>
                  <Input
                    type="number"
                    min="2"
                    max="20"
                    value={form.member_capacity}
                    onChange={(e) => setForm({ ...form, member_capacity: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={create}>Create group</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-10 w-10 mx-auto text-muted-foreground" />
            <p className="mt-3 text-muted-foreground">
              No groups yet. Create one and invite trusted members to start a rotating savings
              circle.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {(groups as any[]).map((g) => {
            const members = (g.tawfir_group_members ?? []).sort(
              (a: any, b: any) => a.position - b.position,
            );
            const recipient = members[(g.current_cycle - 1) % Math.max(members.length, 1)];
            const isAdmin = g.admin_id === user?.id;
            return (
              <Card key={g.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold flex items-center gap-1.5">
                        {g.name} {isAdmin && <Crown className="h-3.5 w-3.5 text-accent" />}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {g.frequency} · {ngn(Number(g.contribution_amount))} per member
                      </div>
                    </div>
                    <Badge className="capitalize">{g.status}</Badge>
                  </div>
                  <div className="mt-3 text-xs text-muted-foreground">
                    Invite code: <span className="font-mono text-foreground">{g.invite_code}</span>
                  </div>
                  <div className="mt-4">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                      Members ({members.length}/{g.member_capacity})
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {Array.from({ length: g.member_capacity }).map((_, i) => {
                        const m = members[i];
                        const isPaid = m?.payout_received;
                        return (
                          <div
                            key={i}
                            title={m?.display_name}
                            className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium ${isPaid ? "bg-primary text-primary-foreground" : m ? "bg-accent/30 text-foreground" : "bg-muted text-muted-foreground border border-dashed"}`}
                          >
                            {m ? `#${m.position}` : "—"}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-4 text-sm">
                    Cycle {g.current_cycle} of {g.member_capacity} · Next payout:{" "}
                    <b>{recipient?.display_name ?? "—"}</b>
                  </div>
                  {isAdmin && g.status === "active" && members.length > 0 && (
                    <Button size="sm" className="mt-3" onClick={() => advanceCycle(g)}>
                      Mark cycle paid out
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
