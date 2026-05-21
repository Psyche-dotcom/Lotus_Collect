-- Enable realtime for live updates across data tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.merchants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.financing_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.stores;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tawfir_goals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs;

ALTER TABLE public.merchants REPLICA IDENTITY FULL;
ALTER TABLE public.products REPLICA IDENTITY FULL;
ALTER TABLE public.invoices REPLICA IDENTITY FULL;
ALTER TABLE public.financing_requests REPLICA IDENTITY FULL;
ALTER TABLE public.stores REPLICA IDENTITY FULL;
ALTER TABLE public.tawfir_goals REPLICA IDENTITY FULL;

-- Suspicious activity reports
CREATE TABLE IF NOT EXISTS public.activity_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid,
  reporter_name text,
  reporter_email text,
  reporter_phone text,
  category text not null,
  severity text not null default 'medium',
  description text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
ALTER TABLE public.activity_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can submit report" ON public.activity_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "admin read reports" ON public.activity_reports FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin update reports" ON public.activity_reports FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- Audit trigger to populate audit_logs on key tables
CREATE OR REPLACE FUNCTION public.write_audit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.audit_logs(action, entity, entity_id, actor_id, metadata)
  VALUES (
    TG_OP,
    TG_TABLE_NAME,
    COALESCE((NEW).id, (OLD).id),
    auth.uid(),
    CASE WHEN TG_OP='UPDATE' THEN jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW))
         WHEN TG_OP='INSERT' THEN to_jsonb(NEW)
         ELSE to_jsonb(OLD) END
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS audit_merchants ON public.merchants;
CREATE TRIGGER audit_merchants AFTER INSERT OR UPDATE ON public.merchants FOR EACH ROW EXECUTE FUNCTION public.write_audit();
DROP TRIGGER IF EXISTS audit_financing ON public.financing_requests;
CREATE TRIGGER audit_financing AFTER INSERT OR UPDATE ON public.financing_requests FOR EACH ROW EXECUTE FUNCTION public.write_audit();
DROP TRIGGER IF EXISTS audit_invoices ON public.invoices;
CREATE TRIGGER audit_invoices AFTER INSERT OR UPDATE ON public.invoices FOR EACH ROW EXECUTE FUNCTION public.write_audit();
DROP TRIGGER IF EXISTS audit_collections ON public.collections;
CREATE TRIGGER audit_collections AFTER INSERT ON public.collections FOR EACH ROW EXECUTE FUNCTION public.write_audit();
DROP TRIGGER IF EXISTS audit_user_roles ON public.user_roles;
CREATE TRIGGER audit_user_roles AFTER INSERT OR UPDATE OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.write_audit();