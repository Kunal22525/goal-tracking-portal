-- =============================================================================
-- Goal Portal — Row Level Security policies
-- Defense-in-depth when using Supabase client (anon + JWT).
-- Prisma (server) uses DATABASE_URL and must enforce RBAC in app layer.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------------------
CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated
  USING (auth_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY users_select_team ON public.users
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('MANAGER', 'ADMIN')
    AND organization_id = public.current_organization_id()
    AND deleted_at IS NULL
    AND (
      public.current_user_role() = 'ADMIN'
      OR manager_id = public.current_user_id()
    )
  );

CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated
  USING (auth_id = auth.uid())
  WITH CHECK (auth_id = auth.uid());

-- ---------------------------------------------------------------------------
-- ROLES (read-only for authenticated)
-- ---------------------------------------------------------------------------
CREATE POLICY roles_select_org ON public.roles
  FOR SELECT TO authenticated
  USING (
    organization_id = public.current_organization_id()
    AND deleted_at IS NULL
  );

-- ---------------------------------------------------------------------------
-- DEPARTMENTS
-- ---------------------------------------------------------------------------
CREATE POLICY departments_select_org ON public.departments
  FOR SELECT TO authenticated
  USING (
    organization_id = public.current_organization_id()
    AND deleted_at IS NULL
  );

-- ---------------------------------------------------------------------------
-- GOALS
-- ---------------------------------------------------------------------------
CREATE POLICY goals_select_own ON public.goals
  FOR SELECT TO authenticated
  USING (
    owner_id = public.current_user_id()
    AND deleted_at IS NULL
  );

CREATE POLICY goals_select_team ON public.goals
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('MANAGER', 'ADMIN')
    AND organization_id = public.current_organization_id()
    AND deleted_at IS NULL
    AND (
      public.current_user_role() = 'ADMIN'
      OR public.is_manager_of_user(owner_id)
    )
  );

CREATE POLICY goals_insert_own ON public.goals
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = public.current_user_id()
    AND organization_id = public.current_organization_id()
  );

CREATE POLICY goals_update_own_draft ON public.goals
  FOR UPDATE TO authenticated
  USING (
    owner_id = public.current_user_id()
    AND is_locked = false
    AND status IN ('DRAFT', 'REJECTED')
    AND deleted_at IS NULL
  )
  WITH CHECK (owner_id = public.current_user_id());

CREATE POLICY goals_update_manager ON public.goals
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() IN ('MANAGER', 'ADMIN')
    AND public.is_manager_of_user(owner_id)
    AND deleted_at IS NULL
  );

-- ---------------------------------------------------------------------------
-- GOAL UPDATES
-- ---------------------------------------------------------------------------
CREATE POLICY goal_updates_select ON public.goal_updates
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id
        AND g.deleted_at IS NULL
        AND (
          g.owner_id = public.current_user_id()
          OR public.current_user_role() = 'ADMIN'
          OR public.is_manager_of_user(g.owner_id)
        )
    )
  );

CREATE POLICY goal_updates_insert ON public.goal_updates
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by_id = public.current_user_id()
    AND EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id
        AND g.owner_id = public.current_user_id()
        AND g.is_locked = false
        AND g.deleted_at IS NULL
    )
  );

-- ---------------------------------------------------------------------------
-- QUARTERLY CHECK-INS
-- ---------------------------------------------------------------------------
CREATE POLICY checkins_select ON public.quarterly_checkins
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id
        AND g.deleted_at IS NULL
        AND (
          g.owner_id = public.current_user_id()
          OR public.current_user_role() = 'ADMIN'
          OR public.is_manager_of_user(g.owner_id)
        )
    )
  );

CREATE POLICY checkins_insert_update_own ON public.quarterly_checkins
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id AND g.owner_id = public.current_user_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id AND g.owner_id = public.current_user_id()
    )
  );

-- ---------------------------------------------------------------------------
-- APPROVALS
-- ---------------------------------------------------------------------------
CREATE POLICY approvals_select ON public.approvals
  FOR SELECT TO authenticated
  USING (
    reviewer_id = public.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id
        AND (g.owner_id = public.current_user_id() OR public.is_manager_of_user(g.owner_id))
    )
  );

CREATE POLICY approvals_insert_manager ON public.approvals
  FOR INSERT TO authenticated
  WITH CHECK (
    reviewer_id = public.current_user_id()
    AND public.current_user_role() IN ('MANAGER', 'ADMIN')
    AND EXISTS (
      SELECT 1 FROM public.goals g
      WHERE g.id = goal_id
        AND (public.current_user_role() = 'ADMIN' OR public.is_manager_of_user(g.owner_id))
    )
  );

-- ---------------------------------------------------------------------------
-- NOTIFICATIONS
-- ---------------------------------------------------------------------------
CREATE POLICY notifications_own ON public.notifications
  FOR ALL TO authenticated
  USING (user_id = public.current_user_id())
  WITH CHECK (user_id = public.current_user_id());

-- ---------------------------------------------------------------------------
-- ESCALATIONS
-- ---------------------------------------------------------------------------
CREATE POLICY escalations_select ON public.escalations
  FOR SELECT TO authenticated
  USING (
    organization_id = public.current_organization_id()
    AND (
      assignee_id = public.current_user_id()
      OR public.current_user_role() = 'ADMIN'
    )
  );

CREATE POLICY escalations_update_assignee ON public.escalations
  FOR UPDATE TO authenticated
  USING (
    assignee_id = public.current_user_id()
    OR public.current_user_role() = 'ADMIN'
  );

-- ---------------------------------------------------------------------------
-- AUDIT LOGS — read admin only; no client writes
-- ---------------------------------------------------------------------------
CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'ADMIN'
    AND organization_id = public.current_organization_id()
  );

-- Inserts only via service role / Prisma (no authenticated INSERT policy)

-- ---------------------------------------------------------------------------
-- SHARED GOALS
-- ---------------------------------------------------------------------------
CREATE POLICY shared_goals_select ON public.shared_goals
  FOR SELECT TO authenticated
  USING (
    organization_id = public.current_organization_id()
    AND deleted_at IS NULL
    AND (
      created_by_id = public.current_user_id()
      OR EXISTS (
        SELECT 1 FROM public.shared_goal_members m
        WHERE m.shared_goal_id = id AND m.user_id = public.current_user_id()
      )
      OR public.current_user_role() = 'ADMIN'
    )
  );

CREATE POLICY shared_goal_members_select ON public.shared_goal_members
  FOR SELECT TO authenticated
  USING (
    user_id = public.current_user_id()
    OR EXISTS (
      SELECT 1 FROM public.shared_goals sg
      WHERE sg.id = shared_goal_id
        AND sg.organization_id = public.current_organization_id()
    )
  );
