// Local MVP client — all data lives in localStorage, zero network calls.
// Drop-in replacement for the Supabase JS client so the app runs fully offline.

// ─── Storage keys ──────────────────────────────────────────────────────────
const DB_KEY = "lotus_db_v1";
const USERS_KEY = "lotus_users_v1";
const SESSION_KEY = "lotus_session_v1";

// ─── Types ─────────────────────────────────────────────────────────────────
type Row = Record<string, any>;

export type LocalUser = {
  id: string;
  email: string;
  raw_user_meta_data: Record<string, any>;
  created_at: string;
};
export type LocalSession = {
  user: LocalUser;
  access_token: string;
  refresh_token: string;
  expires_at: number;
};
type StoredUser = LocalUser & { _pw: string };
type AuthCb = (event: string, session: LocalSession | null) => void;

interface SR<T = any> {
  data: T | null;
  error: { message: string } | null;
  count?: number | null;
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function uid(): string {
  if (typeof crypto !== "undefined" && typeof (crypto as any).randomUUID === "function") {
    return (crypto as any).randomUUID() as string;
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
function ts() {
  return new Date().toISOString();
}

// Safe localStorage wrapper — no-ops on SSR or when storage is blocked
const store = {
  get(k: string): string | null {
    if (typeof localStorage === "undefined") return null;
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string): void {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
  del(k: string): void {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

// ─── Database storage ───────────────────────────────────────────────────────
function loadDB(): Record<string, Row[]> {
  try {
    return JSON.parse(store.get(DB_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function getTable(name: string): Row[] {
  return loadDB()[name] ?? [];
}
function setTable(name: string, rows: Row[], event?: string, changed?: Row | Row[]): void {
  const db = loadDB();
  db[name] = rows;
  store.set(DB_KEY, JSON.stringify(db));
  if (event && changed) {
    const items = Array.isArray(changed) ? changed : [changed];
    for (const row of items) _fireRT(name, event, row);
  }
}

// ─── Realtime (fire-on-write) ────────────────────────────────────────────────
// Map<channelName, Map<tableName, callback[]>>
const _rt: Map<string, Map<string, Array<(p: any) => void>>> = new Map();

function _fireRT(table: string, eventType: string, row: Row) {
  for (const byTable of _rt.values()) {
    const cbs = byTable.get(table) ?? [];
    for (const fn of cbs) {
      queueMicrotask(() => {
        try {
          fn({ table, eventType, new: row, old: row, errors: null });
        } catch {}
      });
    }
  }
}

class Channel {
  readonly _name: string;
  readonly _entries: { table: string; fn: (p: any) => void }[] = [];
  constructor(name: string) {
    this._name = name;
  }
  on(_ev: string, filter: { table?: string } = {}, cb: (p: any) => void): this {
    const table = filter.table ?? "*";
    if (!_rt.has(this._name)) _rt.set(this._name, new Map());
    const m = _rt.get(this._name)!;
    if (!m.has(table)) m.set(table, []);
    m.get(table)!.push(cb);
    this._entries.push({ table, fn: cb });
    return this;
  }
  subscribe(): this {
    return this;
  }
}

// ─── Auth ───────────────────────────────────────────────────────────────────
const _authCbs: AuthCb[] = [];

function storedUsers(): StoredUser[] {
  try {
    return JSON.parse(store.get(USERS_KEY) ?? "[]");
  } catch {
    return [];
  }
}
function saveStoredUsers(u: StoredUser[]) {
  store.set(USERS_KEY, JSON.stringify(u));
}

function curSession(): LocalSession | null {
  try {
    return JSON.parse(store.get(SESSION_KEY) ?? "null");
  } catch {
    return null;
  }
}
function applySession(s: LocalSession | null, event?: string) {
  if (s) store.set(SESSION_KEY, JSON.stringify(s));
  else store.del(SESSION_KEY);
  const ev = event ?? (s ? "SIGNED_IN" : "SIGNED_OUT");
  for (const fn of _authCbs) {
    try {
      fn(ev, s);
    } catch {}
  }
}
function mkSession(u: LocalUser): LocalSession {
  return {
    user: u,
    access_token: `local-${u.id}`,
    refresh_token: `lr-${u.id}`,
    expires_at: Date.now() + 86_400_000,
  };
}

function seedProfile(u: LocalUser) {
  const profiles = getTable("profiles");
  if (!profiles.find((p) => p.id === u.id)) {
    setTable("profiles", [
      ...profiles,
      {
        id: u.id,
        full_name: u.raw_user_meta_data?.full_name ?? "",
        business_name: u.raw_user_meta_data?.business_name ?? "",
        phone: null,
        created_at: ts(),
        updated_at: ts(),
      },
    ]);
  }
  const roles = getTable("user_roles");
  if (!roles.find((r) => r.user_id === u.id)) {
    // First user to register automatically becomes admin — perfect for demo
    const isFirst = storedUsers().length <= 1;
    setTable("user_roles", [
      ...roles,
      {
        id: uid(),
        user_id: u.id,
        role: isFirst ? "admin" : "staff",
        created_at: ts(),
      },
    ]);
  }
}

const auth = {
  async getSession(): Promise<{ data: { session: LocalSession | null }; error: null }> {
    return { data: { session: curSession() }, error: null };
  },

  onAuthStateChange(cb: AuthCb) {
    _authCbs.push(cb);
    queueMicrotask(() => cb(curSession() ? "INITIAL_SESSION" : "SIGNED_OUT", curSession()));
    return {
      data: {
        subscription: {
          unsubscribe() {
            const i = _authCbs.indexOf(cb);
            if (i >= 0) _authCbs.splice(i, 1);
          },
        },
      },
    };
  },

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const users = storedUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u._pw === password,
    );
    if (!match)
      return {
        data: { user: null, session: null },
        error: { message: "Invalid login credentials" },
      };
    const { _pw: _, ...user } = match;
    const session = mkSession(user as LocalUser);
    applySession(session);
    return { data: { user, session }, error: null };
  },

  async signUp({
    email,
    password,
    options,
  }: {
    email: string;
    password: string;
    options?: { emailRedirectTo?: string; data?: Record<string, any> };
  }) {
    const users = storedUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { data: { user: null, session: null }, error: { message: "User already registered" } };
    }
    const user: LocalUser = {
      id: uid(),
      email,
      raw_user_meta_data: options?.data ?? {},
      created_at: ts(),
    };
    saveStoredUsers([...users, { ...user, _pw: password }]);
    seedProfile(user);
    const session = mkSession(user);
    applySession(session);
    return { data: { user, session }, error: null };
  },

  async signOut() {
    applySession(null);
    return { error: null };
  },

  // No-op: used by Lovable OAuth which isn't needed locally
  async setSession(_tokens: any) {
    return { data: { session: null }, error: null };
  },
};

// ─── Query Builder ──────────────────────────────────────────────────────────
type Op = "select" | "insert" | "update" | "delete" | "upsert";

class QB<T = any> {
  private _t: string;
  private _cols = "*";
  private _head = false;
  private _withCount = false;
  private _fns: Array<(r: Row) => boolean> = [];
  private _orderCol = "";
  private _orderAsc = true;
  private _lim: number | null = null;
  private _single = false;
  private _maybeSingle = false;
  private _op: Op = "select";
  private _pl: Row | Row[] | null = null;

  constructor(t: string) {
    this._t = t;
  }

  // Make QB awaitable (PromiseLike)
  then<R1 = SR<T[]>, R2 = never>(
    ok?: ((v: SR<T[]>) => R1 | PromiseLike<R1>) | null,
    rej?: ((r: any) => R2 | PromiseLike<R2>) | null,
  ): Promise<R1 | R2> {
    return Promise.resolve(this._exec() as SR<T[]>).then(ok, rej);
  }

  private _exec(): SR<any> {
    try {
      if (this._op === "insert") return this._ins();
      if (this._op === "update") return this._upd();
      if (this._op === "delete") return this._del();
      if (this._op === "upsert") return this._ups();
      return this._sel();
    } catch (e: any) {
      return { data: null, error: { message: e?.message ?? "Local DB error" } };
    }
  }

  private _applyFilters(rows: Row[]) {
    return this._fns.reduce((a, f) => a.filter(f), rows);
  }

  // Parse "col1, col2, relTable(col3, col4)" into plain columns and relation specs
  private _parseSelectSpec(): {
    plainCols: string[] | null;
    rels: { alias: string; table: string; cols: string[] }[];
  } {
    if (this._cols === "*") return { plainCols: null, rels: [] };
    const rels: { alias: string; table: string; cols: string[] }[] = [];
    const remaining: string[] = [];
    // Match relTable(cols) patterns
    const relRe = /(\w+)\(([^)]+)\)/g;
    let rest = this._cols;
    const relMatches = [...this._cols.matchAll(relRe)];
    for (const m of relMatches) {
      const [full, tbl, colStr] = m;
      rels.push({ alias: tbl, table: tbl, cols: colStr.split(",").map((c) => c.trim()) });
      rest = rest.replace(full, "");
    }
    const plain = rest
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    return { plainCols: plain.length > 0 ? plain : null, rels };
  }

  private _project(rows: Row[]) {
    const { plainCols, rels } = this._parseSelectSpec();
    if (!plainCols && rels.length === 0) return rows;

    return rows.map((r) => {
      // If plainCols contains "*" or is null, spread all columns as base
      const hasGlob = !plainCols || plainCols.includes("*");
      const explicit = hasGlob ? null : plainCols;
      const out: Row = explicit ? Object.fromEntries(explicit.map((c) => [c, r[c]])) : { ...r };
      // Resolve relations — e.g. merchants(business_name) looks up merchants table by r.merchant_id or r[tbl_id]
      for (const rel of rels) {
        const foreignKey =
          r[`${rel.table.replace(/s$/, "")}_id`] ?? r[`${rel.table}_id`] ?? r[`${rel.alias}_id`];
        if (foreignKey == null) {
          out[rel.alias] = null;
          continue;
        }
        const related = getTable(rel.table).find((x) => x.id === foreignKey) ?? null;
        if (!related) {
          out[rel.alias] = null;
          continue;
        }
        out[rel.alias] =
          rel.cols.length === 1 && rel.cols[0] === "*"
            ? related
            : Object.fromEntries(rel.cols.map((c) => [c, related[c]]));
      }
      return out;
    });
  }

  private _sort(rows: Row[]) {
    if (!this._orderCol) return rows;
    const c = this._orderCol,
      asc = this._orderAsc;
    return [...rows].sort((a, b) => {
      const av = a[c],
        bv = b[c];
      if (av === bv) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return (av < bv ? -1 : 1) * (asc ? 1 : -1);
    });
  }

  private _sel(): SR {
    let rows = this._applyFilters(getTable(this._t));
    const count = rows.length;
    if (this._head) return { data: null, error: null, count };
    rows = this._sort(rows);
    if (this._lim != null) rows = rows.slice(0, this._lim);
    rows = this._project(rows);
    if (this._single) {
      if (rows.length === 0) return { data: null, error: { message: "No rows found" } };
      if (rows.length > 1) return { data: null, error: { message: "Multiple rows returned" } };
      return { data: rows[0], error: null };
    }
    if (this._maybeSingle) {
      return { data: rows[0] ?? null, error: null };
    }
    return { data: rows, error: null, count: this._withCount ? count : undefined };
  }

  private _ins(): SR {
    const items = (Array.isArray(this._pl) ? this._pl : [this._pl!]).map((x) => ({
      id: uid(),
      created_at: ts(),
      updated_at: ts(),
      // default balance to 0 for tables that track balances
      ...(this._t === "virtual_accounts" && x.balance == null ? { balance: 0 } : {}),
      ...x,
    }));
    setTable(this._t, [...getTable(this._t), ...items], "INSERT", items);
    return { data: items.length === 1 ? items[0] : items, error: null };
  }

  private _upd(): SR {
    const updated: Row[] = [];
    const rows = getTable(this._t).map((r) => {
      if (this._fns.every((f) => f(r))) {
        const u = { ...r, ...(this._pl as Row), updated_at: ts() };
        updated.push(u);
        return u;
      }
      return r;
    });
    setTable(this._t, rows, "UPDATE", updated);
    return { data: updated, error: null };
  }

  private _del(): SR {
    const removed = getTable(this._t).filter((r) => this._fns.every((f) => f(r)));
    setTable(
      this._t,
      getTable(this._t).filter((r) => !this._fns.every((f) => f(r))),
      "DELETE",
      removed,
    );
    return { data: null, error: null };
  }

  private _ups(): SR {
    const items = Array.isArray(this._pl) ? this._pl : [this._pl!];
    let rows = getTable(this._t);
    const result: Row[] = [];
    for (const item of items) {
      const i = rows.findIndex((r) => r.id === item.id);
      if (i >= 0) {
        rows[i] = { ...rows[i], ...item, updated_at: ts() };
        result.push(rows[i]);
      } else {
        const n = { id: uid(), created_at: ts(), updated_at: ts(), ...item };
        rows = [...rows, n];
        result.push(n);
      }
    }
    setTable(this._t, rows, "UPSERT", result);
    return { data: result, error: null };
  }

  // ── Chainable API ──────────────────────────────────────────────────────────
  select(cols = "*", opts?: { count?: string; head?: boolean }): this {
    this._cols = cols;
    if (opts?.head) this._head = true;
    if (opts?.count) this._withCount = true;
    return this;
  }
  eq(col: string, val: any): this {
    this._fns.push((r) => r[col] === val);
    return this;
  }
  neq(col: string, val: any): this {
    this._fns.push((r) => r[col] !== val);
    return this;
  }
  in(col: string, vals: any[]): this {
    this._fns.push((r) => vals.includes(r[col]));
    return this;
  }
  is(col: string, val: any): this {
    this._fns.push((r) => r[col] === val);
    return this;
  }
  gte(col: string, val: any): this {
    this._fns.push((r) => r[col] >= val);
    return this;
  }
  lte(col: string, val: any): this {
    this._fns.push((r) => r[col] <= val);
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }): this {
    this._orderCol = col;
    this._orderAsc = opts?.ascending !== false;
    return this;
  }
  limit(n: number): this {
    this._lim = n;
    return this;
  }
  single(): this {
    this._single = true;
    return this;
  }
  maybeSingle(): this {
    this._maybeSingle = true;
    return this;
  }
  insert(pl: Row | Row[]): this {
    this._op = "insert";
    this._pl = pl;
    return this;
  }
  update(pl: Row): this {
    this._op = "update";
    this._pl = pl;
    return this;
  }
  delete(): this {
    this._op = "delete";
    return this;
  }
  upsert(pl: Row | Row[], _opts?: any): this {
    this._op = "upsert";
    this._pl = pl;
    return this;
  }
}

// ─── Public client ──────────────────────────────────────────────────────────
export const supabase = {
  auth,
  from<T = Row>(table: string): QB<T> {
    return new QB<T>(table);
  },
  channel(name: string): Channel {
    return new Channel(name);
  },
  removeChannel(ch: Channel): void {
    for (const { table, fn } of ch._entries) {
      const m = _rt.get(ch._name);
      if (!m) continue;
      const arr = m.get(table);
      if (!arr) continue;
      const i = arr.indexOf(fn);
      if (i >= 0) arr.splice(i, 1);
    }
    _rt.delete(ch._name);
  },
};
