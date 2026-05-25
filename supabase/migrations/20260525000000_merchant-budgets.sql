-- merchant_budgets: track spending/collection budgets per merchant per category
CREATE TABLE IF NOT EXISTS public.merchant_budgets (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id    uuid        NOT NULL REFERENCES public.merchants(id) ON DELETE CASCADE,
  owner_id       uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category       text        NOT NULL DEFAULT 'Operational',
  budget_amount  numeric     NOT NULL DEFAULT 0 CHECK (budget_amount >= 0),
  period         text        NOT NULL DEFAULT 'monthly' CHECK (period IN ('monthly', 'quarterly', 'annual')),
  period_start   date        NOT NULL DEFAULT date_trunc('month', current_date),
  notes          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.merchant_budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "owner_crud_merchant_budgets"
  ON public.merchant_budgets
  FOR ALL
  USING  (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.merchant_budgets;
ALTER TABLE public.merchant_budgets REPLICA IDENTITY FULL;

-- Updated-at trigger (reuse write_audit pattern)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER set_merchant_budgets_updated_at
  BEFORE UPDATE ON public.merchant_budgets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
