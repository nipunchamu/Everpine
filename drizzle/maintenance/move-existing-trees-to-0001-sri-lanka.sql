-- OPTIONAL, run once in the Supabase SQL editor.
-- Trees made BEFORE this update were sealed until midnight 25 Dec in their creator's own time zone.
-- This moves every still-sealed "Christmas morning" tree to 00:01 AM 25 Dec Sri Lanka time
-- (= 2026-12-24 18:31 UTC), so all trees open at the same moment.
-- Safe to run more than once. Trees set to "Open anytime" are not touched (their unlock time is in the past).

begin;

update public.trees
   set reveal_at = timestamptz '2026-12-24 18:31:00+00'
 where reveal_at > now()
   and reveal_at between timestamptz '2026-12-24 08:00:00+00'   -- earliest local midnight (UTC+14)
                     and timestamptz '2026-12-25 13:00:00+00'   -- latest local midnight (UTC-12)
returning slug, owner_name, reveal_at;

commit;
