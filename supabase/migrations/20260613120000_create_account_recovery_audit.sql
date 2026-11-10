CREATE TABLE IF NOT EXISTS public.auth_account_recovery_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_user_id uuid NOT NULL,
  actor_user_id uuid NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('requested', 'succeeded', 'failed')),
  old_email text,
  new_email text NOT NULL,
  ownership_method text NOT NULL CHECK (
    ownership_method IN (
      'discord_identity',
      'existing_profile_data',
      'administrator_known_member',
      'other'
    )
  ),
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 20 AND 1000),
  error_code text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_account_recovery_audit_target_idx
  ON public.auth_account_recovery_audit (target_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS auth_account_recovery_audit_actor_idx
  ON public.auth_account_recovery_audit (actor_user_id, created_at DESC);

ALTER TABLE public.auth_account_recovery_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.auth_account_recovery_audit FROM anon, authenticated;
GRANT SELECT ON public.auth_account_recovery_audit TO authenticated;

DROP POLICY IF EXISTS "Super admins can read account recovery audit" ON public.auth_account_recovery_audit;
CREATE POLICY "Super admins can read account recovery audit"
  ON public.auth_account_recovery_audit
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'super_admin'
    )
  );

CREATE OR REPLACE FUNCTION public.prevent_account_recovery_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Account recovery audit records are immutable';
END;
$$;

DROP TRIGGER IF EXISTS prevent_account_recovery_audit_update
  ON public.auth_account_recovery_audit;
CREATE TRIGGER prevent_account_recovery_audit_update
  BEFORE UPDATE OR DELETE ON public.auth_account_recovery_audit
  FOR EACH ROW EXECUTE FUNCTION public.prevent_account_recovery_audit_mutation();

COMMENT ON TABLE public.auth_account_recovery_audit IS
  'Append-only audit trail for super-admin recovery of unconfirmed email accounts.';
