
-- STORES (created first because products policy references it)
CREATE TABLE public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  merchant_id uuid NOT NULL UNIQUE REFERENCES public.merchants(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text,
  about text,
  hero_image text,
  template text NOT NULL DEFAULT 'modern',
  theme_color text NOT NULL DEFAULT '#0f1b3d',
  contact_email text,
  contact_phone text,
  whatsapp text,
  address text,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER stores_touch BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all stores" ON public.stores FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "public view published stores" ON public.stores FOR SELECT TO anon, authenticated USING (published = true);

CREATE TABLE public.virtual_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  account_number text NOT NULL UNIQUE,
  account_name text NOT NULL,
  bank_name text NOT NULL DEFAULT 'Lotus Bank',
  balance numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.virtual_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all va" ON public.virtual_accounts FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id uuid NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  sku text,
  name text NOT NULL,
  description text,
  price numeric NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  image_url text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER products_touch BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all products" ON public.products FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "public view products of published stores" ON public.products FOR SELECT TO anon, authenticated
  USING (active = true AND EXISTS (SELECT 1 FROM public.stores s WHERE s.merchant_id = products.merchant_id AND s.published = true));

CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  delta integer NOT NULL,
  reason text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner read stock" ON public.stock_movements FOR SELECT USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "owner write stock" ON public.stock_movements FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE TYPE invoice_status AS ENUM ('draft','sent','paid','overdue','cancelled');
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  merchant_id uuid REFERENCES public.merchants(id) ON DELETE SET NULL,
  invoice_number text NOT NULL,
  customer_name text NOT NULL,
  customer_email text,
  customer_phone text,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date,
  notes text,
  subtotal numeric NOT NULL DEFAULT 0,
  tax numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  status invoice_status NOT NULL DEFAULT 'draft',
  share_token text NOT NULL DEFAULT encode(gen_random_bytes(16),'hex') UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(owner_id, invoice_number)
);
CREATE TRIGGER invoices_touch BEFORE UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all invoices" ON public.invoices FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "public view by token" ON public.invoices FOR SELECT TO anon, authenticated USING (share_token IS NOT NULL);

CREATE TABLE public.invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  amount numeric NOT NULL DEFAULT 0
);
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all invoice items" ON public.invoice_items FOR ALL
  USING (EXISTS (SELECT 1 FROM public.invoices i WHERE i.id = invoice_items.invoice_id AND (i.owner_id = auth.uid() OR public.has_role(auth.uid(),'admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.invoices i WHERE i.id = invoice_items.invoice_id AND i.owner_id = auth.uid()));
CREATE POLICY "public view invoice items" ON public.invoice_items FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.invoices i WHERE i.id = invoice_items.invoice_id));

CREATE TYPE tawfir_status AS ENUM ('active','completed','paused','cancelled');
CREATE TABLE public.tawfir_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  target_amount numeric NOT NULL,
  current_amount numeric NOT NULL DEFAULT 0,
  target_date date,
  sweep_percent numeric NOT NULL DEFAULT 0,
  status tawfir_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER tawfir_goals_touch BEFORE UPDATE ON public.tawfir_goals FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
ALTER TABLE public.tawfir_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all goals" ON public.tawfir_goals FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE public.tawfir_contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.tawfir_goals(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  amount numeric NOT NULL,
  source text NOT NULL DEFAULT 'manual',
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.tawfir_contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner all contributions" ON public.tawfir_contributions FOR ALL USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = owner_id);

CREATE TYPE tawfir_frequency AS ENUM ('weekly','biweekly','monthly');
CREATE TABLE public.tawfir_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  name text NOT NULL,
  description text,
  contribution_amount numeric NOT NULL,
  frequency tawfir_frequency NOT NULL DEFAULT 'monthly',
  member_capacity integer NOT NULL DEFAULT 6,
  current_cycle integer NOT NULL DEFAULT 1,
  status tawfir_status NOT NULL DEFAULT 'active',
  invite_code text NOT NULL DEFAULT upper(substr(encode(gen_random_bytes(6),'hex'),1,8)) UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER tawfir_groups_touch BEFORE UPDATE ON public.tawfir_groups FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
ALTER TABLE public.tawfir_groups ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.tawfir_group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.tawfir_groups(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  display_name text NOT NULL,
  position integer NOT NULL,
  payout_received boolean NOT NULL DEFAULT false,
  payout_at timestamptz,
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(group_id, user_id),
  UNIQUE(group_id, position)
);
ALTER TABLE public.tawfir_group_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_group_admin(_group_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.tawfir_groups WHERE id = _group_id AND admin_id = _user_id);
$$;
CREATE OR REPLACE FUNCTION public.is_group_member(_group_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.tawfir_group_members WHERE group_id = _group_id AND user_id = _user_id);
$$;

CREATE POLICY "members read groups" ON public.tawfir_groups FOR SELECT
  USING (admin_id = auth.uid() OR public.is_group_member(id, auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin manage own groups" ON public.tawfir_groups FOR ALL
  USING (admin_id = auth.uid()) WITH CHECK (admin_id = auth.uid());

CREATE POLICY "members read members" ON public.tawfir_group_members FOR SELECT
  USING (public.is_group_admin(group_id, auth.uid()) OR public.is_group_member(group_id, auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin manage members" ON public.tawfir_group_members FOR ALL
  USING (public.is_group_admin(group_id, auth.uid())) WITH CHECK (public.is_group_admin(group_id, auth.uid()));
CREATE POLICY "user join group" ON public.tawfir_group_members FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE TABLE public.tawfir_group_contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES public.tawfir_groups(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.tawfir_group_members(id) ON DELETE CASCADE,
  cycle integer NOT NULL,
  amount numeric NOT NULL,
  paid boolean NOT NULL DEFAULT false,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.tawfir_group_contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "group read contributions" ON public.tawfir_group_contributions FOR SELECT
  USING (public.is_group_admin(group_id, auth.uid()) OR public.is_group_member(group_id, auth.uid()) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin write contributions" ON public.tawfir_group_contributions FOR ALL
  USING (public.is_group_admin(group_id, auth.uid())) WITH CHECK (public.is_group_admin(group_id, auth.uid()));

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin read audit" ON public.audit_logs FOR SELECT USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "users write audit" ON public.audit_logs FOR INSERT WITH CHECK (actor_id = auth.uid() OR actor_id IS NULL);

CREATE POLICY "admin update merchants" ON public.merchants FOR UPDATE USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin update financing" ON public.financing_requests FOR UPDATE USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin read profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(),'admin'));

ALTER PUBLICATION supabase_realtime ADD TABLE public.collections;
ALTER PUBLICATION supabase_realtime ADD TABLE public.virtual_accounts;
ALTER TABLE public.collections REPLICA IDENTITY FULL;
ALTER TABLE public.virtual_accounts REPLICA IDENTITY FULL;

CREATE INDEX idx_products_merchant ON public.products(merchant_id);
CREATE INDEX idx_invoices_owner ON public.invoices(owner_id);
CREATE INDEX idx_collections_owner_created ON public.collections(owner_id, created_at DESC);
