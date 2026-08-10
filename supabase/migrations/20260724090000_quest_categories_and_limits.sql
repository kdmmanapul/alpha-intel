-- Daily quests: categories/icons + limited-supply completion caps.

ALTER TABLE public.daily_quests
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS icon text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS max_completions integer;

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_max_completions_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_max_completions_check
  CHECK (max_completions IS NULL OR max_completions > 0);
