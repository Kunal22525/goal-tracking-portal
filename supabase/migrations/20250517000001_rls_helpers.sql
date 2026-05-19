-- =============================================================================
-- Goal Portal — RLS helper functions
-- Run after Prisma migrations create tables in public schema.
-- Apply via: Supabase SQL Editor, or supabase db push / MCP apply_migration
-- =============================================================================

-- Resolve application user id from Supabase Auth uid
CREATE OR REPLACE FUNCTION public.current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id
  FROM public.users
  WHERE auth_id = auth.uid()
    AND deleted_at IS NULL
  LIMIT 1;
$$;

-- Resolve role code for current user
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.code::text
  FROM public.users u
  JOIN public.roles r ON r.id = u.role_id
  WHERE u.auth_id = auth.uid()
    AND u.deleted_at IS NULL
  LIMIT 1;
$$;

-- Organization scope for current user
CREATE OR REPLACE FUNCTION public.current_organization_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id
  FROM public.users
  WHERE auth_id = auth.uid()
    AND deleted_at IS NULL
  LIMIT 1;
$$;

-- True if current user is manager of goal owner (L1)
CREATE OR REPLACE FUNCTION public.is_manager_of_user(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users report
    WHERE report.id = target_user_id
      AND report.manager_id = public.current_user_id()
      AND report.deleted_at IS NULL
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.current_organization_id() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_manager_of_user(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.current_user_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_organization_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_manager_of_user(uuid) TO authenticated;
