DROP POLICY "Anyone can view trees" ON public.trees;
DROP POLICY "Anyone can create a tree" ON public.trees;
DROP POLICY "Anyone can view ornaments" ON public.ornaments;
DROP POLICY "Anyone can hang an ornament" ON public.ornaments;

REVOKE ALL ON public.trees, public.ornaments FROM anon, authenticated, PUBLIC;
GRANT ALL ON public.trees, public.ornaments TO service_role;