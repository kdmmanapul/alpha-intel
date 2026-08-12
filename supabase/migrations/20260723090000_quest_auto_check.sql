-- Daily quests: automated verification (proof_mode = 'auto_check')
--
-- Auto-checked quests are verified programmatically against rules stored in
-- auto_check_config, then award points instantly with no admin review.

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_proof_mode_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_proof_mode_check
  CHECK (proof_mode IN ('instant', 'manual_review', 'auto_check'));

ALTER TABLE public.daily_quests
  ADD COLUMN IF NOT EXISTS auto_check_config jsonb NOT NULL DEFAULT '{}'::jsonb;
