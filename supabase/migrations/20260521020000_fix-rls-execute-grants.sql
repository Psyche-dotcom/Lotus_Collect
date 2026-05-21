-- Migration 2 revoked EXECUTE on has_role from authenticated, which breaks every
-- RLS policy that calls has_role(auth.uid(), 'admin') because PostgREST runs
-- queries as the `authenticated` role. Re-grant execute so RLS can evaluate it.
-- is_group_admin and is_group_member are similarly used in RLS policies.

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_group_admin(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_group_member(uuid, uuid) TO authenticated;
