-- quest_is_verified was defined alongside the Daily Quest schema but is
-- referenced by no RLS policy and no application code: Discord eligibility is
-- enforced in the API layer, which reads roles from the session. Dropping it
-- removes a function that appears security-relevant but guards nothing.
DROP FUNCTION IF EXISTS public.quest_is_verified(uuid);
