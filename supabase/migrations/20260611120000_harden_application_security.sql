-- Whole-application authorization, storage, and abuse-prevention hardening.

CREATE OR REPLACE FUNCTION public.is_admin_bypass()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin_bypass();
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin_bypass() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_bypass() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_member_access()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()
      AND (
        role IN ('admin', 'super_admin')
        OR '1393448464884699248' = ANY(COALESCE(discord_roles, ARRAY[]::text[]))
      )
  );
$$;

REVOKE ALL ON FUNCTION public.has_member_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_member_access() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role, discord_roles)
  VALUES (NEW.id, 'user', ARRAY[]::text[])
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());

DROP POLICY IF EXISTS "Admins can manage articles" ON public.articles;
CREATE POLICY "Admins can manage articles" ON public.articles FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());

DROP POLICY IF EXISTS "Public can read published courses" ON public.courses;
DROP POLICY IF EXISTS "Admins can manage courses" ON public.courses;
CREATE POLICY "Members read published courses" ON public.courses FOR SELECT
USING (status = 'published' AND public.has_member_access());
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());

DROP POLICY IF EXISTS "Admins can manage all pending uploads" ON public.pending_uploads;
CREATE POLICY "Admins can manage all pending uploads" ON public.pending_uploads FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());

DROP POLICY IF EXISTS "Agents are insertable by admins" ON public.agents;
DROP POLICY IF EXISTS "Agents are updatable by admins" ON public.agents;
DROP POLICY IF EXISTS "Agents are deletable by admins" ON public.agents;
CREATE POLICY "Agents are insertable by admins" ON public.agents FOR INSERT
WITH CHECK (public.is_admin_bypass());
CREATE POLICY "Agents are updatable by admins" ON public.agents FOR UPDATE
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());
CREATE POLICY "Agents are deletable by admins" ON public.agents FOR DELETE
USING (public.is_admin_bypass());

DROP POLICY IF EXISTS "All properties viewable by admins" ON public.properties;
DROP POLICY IF EXISTS "Properties are insertable by admins" ON public.properties;
DROP POLICY IF EXISTS "Properties are updatable by admins" ON public.properties;
DROP POLICY IF EXISTS "Properties are deletable by admins" ON public.properties;
CREATE POLICY "All properties viewable by admins" ON public.properties FOR SELECT
USING (public.is_admin_bypass());
CREATE POLICY "Properties are insertable by admins" ON public.properties FOR INSERT
WITH CHECK (public.is_admin_bypass());
CREATE POLICY "Properties are updatable by admins" ON public.properties FOR UPDATE
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());
CREATE POLICY "Properties are deletable by admins" ON public.properties FOR DELETE
USING (public.is_admin_bypass());

DROP POLICY IF EXISTS "Users can view own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can insert own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can update own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can delete own trades" ON public.trades;
CREATE POLICY "Members can view own trades" ON public.trades FOR SELECT
USING (auth.uid() = user_id AND public.has_member_access());
CREATE POLICY "Members can insert own trades" ON public.trades FOR INSERT
WITH CHECK (auth.uid() = user_id AND public.has_member_access());
CREATE POLICY "Members can update own trades" ON public.trades FOR UPDATE
USING (auth.uid() = user_id AND public.has_member_access())
WITH CHECK (auth.uid() = user_id AND public.has_member_access());
CREATE POLICY "Members can delete own trades" ON public.trades FOR DELETE
USING (auth.uid() = user_id AND public.has_member_access());

REVOKE INSERT, UPDATE, DELETE ON public.giveaway_entries FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.giveaway_task_submissions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.quest_submissions FROM anon, authenticated;

-- Keep private instructions and draw internals behind the server APIs even when
-- published rows are readable through PostgREST.
REVOKE SELECT ON public.giveaways FROM anon, authenticated;
GRANT SELECT (
  id, title, slug, description, rules, eligibility_copy, cover_image_url,
  status, starts_at, ends_at, created_at, updated_at
) ON public.giveaways TO anon, authenticated;

REVOKE SELECT ON public.giveaway_winners FROM anon, authenticated;
GRANT SELECT (
  id, giveaway_id, prize_id, prize_position, masked_name, status,
  replaces_winner_id, selected_at, updated_at
) ON public.giveaway_winners TO anon, authenticated;

REVOKE SELECT ON public.quest_rewards FROM anon, authenticated;
GRANT SELECT (
  id, title, description, image_url, point_cost, stock_quantity, status,
  sort_order, created_at, updated_at
) ON public.quest_rewards TO anon, authenticated;

REVOKE ALL ON FUNCTION public.giveaway_is_admin(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.giveaway_is_verified(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.giveaway_is_admin(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.giveaway_is_verified(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.draw_giveaway(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.draw_giveaway(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.quest_is_admin(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.quest_is_verified(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.quest_is_admin(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.quest_is_verified(uuid) TO authenticated, service_role;

ALTER TABLE public.giveaways
  ADD CONSTRAINT giveaways_cover_image_http_check
  CHECK (cover_image_url IS NULL OR cover_image_url ~* '^https?://') NOT VALID;
ALTER TABLE public.giveaway_tasks
  ADD CONSTRAINT giveaway_tasks_action_url_http_check
  CHECK (action_url IS NULL OR action_url ~* '^https?://') NOT VALID;

CREATE OR REPLACE FUNCTION public.sync_giveaway_entry_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rejected_reason text;
  has_rejected boolean;
  has_pending boolean;
BEGIN
  SELECT rejection_reason INTO rejected_reason
  FROM public.giveaway_task_submissions
  WHERE entry_id = NEW.entry_id AND status = 'rejected'
  ORDER BY updated_at DESC
  LIMIT 1;

  SELECT EXISTS (
    SELECT 1 FROM public.giveaway_task_submissions
    WHERE entry_id = NEW.entry_id AND status = 'rejected'
  ) INTO has_rejected;

  SELECT EXISTS (
    SELECT 1 FROM public.giveaway_task_submissions
    WHERE entry_id = NEW.entry_id AND status = 'pending'
  ) INTO has_pending;

  UPDATE public.giveaway_entries
  SET status = CASE
      WHEN has_rejected THEN 'rejected'
      WHEN has_pending THEN 'pending_review'
      ELSE 'eligible'
    END,
    rejection_reason = rejected_reason,
    updated_at = now()
  WHERE id = NEW.entry_id AND status <> 'withdrawn';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS giveaway_submission_sync_entry ON public.giveaway_task_submissions;
CREATE TRIGGER giveaway_submission_sync_entry
AFTER INSERT OR UPDATE OF status, rejection_reason ON public.giveaway_task_submissions
FOR EACH ROW EXECUTE FUNCTION public.sync_giveaway_entry_status();
REVOKE ALL ON FUNCTION public.sync_giveaway_entry_status() FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.app_action_limits (
  subject_key text NOT NULL,
  action_name text NOT NULL,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 1 CHECK (request_count > 0),
  PRIMARY KEY (subject_key, action_name)
);
ALTER TABLE public.app_action_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_app_rate_limit(
  p_subject_key text,
  p_action_name text,
  p_limit integer,
  p_window_seconds integer
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE current_count integer;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
  IF p_limit < 1 OR p_window_seconds < 1 THEN RAISE EXCEPTION 'Invalid rate limit'; END IF;
  INSERT INTO public.app_action_limits(subject_key, action_name, window_started_at, request_count)
  VALUES (p_subject_key, p_action_name, now(), 1)
  ON CONFLICT (subject_key, action_name) DO UPDATE SET
    window_started_at = CASE
      WHEN public.app_action_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) THEN now()
      ELSE public.app_action_limits.window_started_at
    END,
    request_count = CASE
      WHEN public.app_action_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) THEN 1
      ELSE public.app_action_limits.request_count + 1
    END
  RETURNING request_count INTO current_count;
  RETURN current_count <= p_limit;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_app_rate_limit(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_app_rate_limit(text, text, integer, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.increment_property_views(property_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.properties
  SET views = COALESCE(views, 0) + 1
  WHERE id = property_id AND status = 'published';
$$;
REVOKE ALL ON FUNCTION public.increment_property_views(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_property_views(uuid) TO anon, authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins manage contact messages" ON public.contact_messages FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());
REVOKE INSERT, UPDATE, DELETE ON public.contact_messages FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.kol_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('kol', 'partner')),
  bio text,
  image_url text,
  x_url text,
  tiktok_url text,
  instagram_url text,
  facebook_url text,
  telegram_url text,
  youtube_url text,
  discord_url text,
  website_url text,
  follower_count integer CHECK (follower_count IS NULL OR follower_count >= 0),
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.kol_partners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public reads active KOL partners" ON public.kol_partners;
DROP POLICY IF EXISTS "Admins manage KOL partners" ON public.kol_partners;
CREATE POLICY "Public reads active KOL partners" ON public.kol_partners FOR SELECT
USING (status = 'active' OR public.is_admin_bypass());
CREATE POLICY "Admins manage KOL partners" ON public.kol_partners FOR ALL
USING (public.is_admin_bypass()) WITH CHECK (public.is_admin_bypass());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('courses', 'courses', false, 524288000, ARRAY['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg', 'image/png', 'image/webp']),
  ('kol-partners', 'kol-partners', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('properties', 'properties', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Admins manage course files" ON storage.objects;
CREATE POLICY "Admins manage course files" ON storage.objects FOR ALL
USING (bucket_id = 'courses' AND public.is_admin_bypass())
WITH CHECK (bucket_id = 'courses' AND public.is_admin_bypass());

DROP POLICY IF EXISTS "Public reads KOL images" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage KOL images" ON storage.objects;
CREATE POLICY "Public reads KOL images" ON storage.objects FOR SELECT
USING (bucket_id = 'kol-partners');
CREATE POLICY "Admins manage KOL images" ON storage.objects FOR ALL
USING (bucket_id = 'kol-partners' AND public.is_admin_bypass())
WITH CHECK (bucket_id = 'kol-partners' AND public.is_admin_bypass());

DROP POLICY IF EXISTS "Public reads property images" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage property images" ON storage.objects;
CREATE POLICY "Public reads property images" ON storage.objects FOR SELECT
USING (bucket_id = 'properties');
CREATE POLICY "Admins manage property images" ON storage.objects FOR ALL
USING (bucket_id = 'properties' AND public.is_admin_bypass())
WITH CHECK (bucket_id = 'properties' AND public.is_admin_bypass());

DROP POLICY IF EXISTS "Admins can upload article images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update article images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete article images" ON storage.objects;
CREATE POLICY "Admins can upload article images" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'articles' AND public.is_admin_bypass());
CREATE POLICY "Admins can update article images" ON storage.objects FOR UPDATE
USING (bucket_id = 'articles' AND public.is_admin_bypass())
WITH CHECK (bucket_id = 'articles' AND public.is_admin_bypass());
CREATE POLICY "Admins can delete article images" ON storage.objects FOR DELETE
USING (bucket_id = 'articles' AND public.is_admin_bypass());
