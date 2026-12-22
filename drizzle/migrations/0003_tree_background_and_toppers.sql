-- L2: store background + full topper list in real columns instead of a "~bg:tp~" prefix in greeting.
-- Run BEFORE deploying the matching app code.

ALTER TABLE public.trees
  ADD COLUMN background text NOT NULL DEFAULT 'midnight-pines'
  CHECK (background IN ('cozy-room', 'midnight-pines', 'crimson-cabin', 'snowy-village', 'glass-conservatory', 'aurora-night'));

ALTER TABLE public.trees DROP CONSTRAINT trees_topper_check;
ALTER TABLE public.trees ADD CONSTRAINT trees_topper_check
  CHECK (topper IN ('star', 'santa', 'bow', 'heart', 'snowflake', 'bell', 'crown', 'angel', 'poinsettia', 'moon', 'northstar', 'snowglobe'));

-- Backfill existing rows from the legacy prefix, then strip it from greeting.
UPDATE public.trees SET
  background = CASE substring(greeting FROM 2 FOR 2)
    WHEN 'cr' THEN 'cozy-room'      WHEN 'mp' THEN 'midnight-pines'
    WHEN 'cc' THEN 'crimson-cabin'  WHEN 'sv' THEN 'snowy-village'
    WHEN 'gc' THEN 'glass-conservatory' WHEN 'an' THEN 'aurora-night'
    ELSE 'midnight-pines' END,
  topper = COALESCE(CASE substring(greeting FROM 5 FOR 2)
    WHEN 'st' THEN 'star'      WHEN 'sa' THEN 'santa'     WHEN 'bo' THEN 'bow'
    WHEN 'he' THEN 'heart'     WHEN 'sn' THEN 'snowflake' WHEN 'be' THEN 'bell'
    WHEN 'cr' THEN 'crown'     WHEN 'an' THEN 'angel'     WHEN 'po' THEN 'poinsettia'
    WHEN 'mo' THEN 'moon'      WHEN 'ns' THEN 'northstar' WHEN 'sg' THEN 'snowglobe'
    END, topper),
  greeting = btrim(regexp_replace(greeting, '^~[a-z]{2}:[a-z]{2}~', ''))
WHERE greeting ~ '^~[a-z]{2}:[a-z]{2}~';

-- Re-assert lockdown from 0002 (anon/authenticated have no access; server uses service_role).
REVOKE ALL ON public.trees, public.ornaments FROM anon, authenticated, PUBLIC;
GRANT ALL ON public.trees, public.ornaments TO service_role;
