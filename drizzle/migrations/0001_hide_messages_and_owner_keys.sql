REVOKE ALL ON public.trees, public.ornaments FROM anon, authenticated, PUBLIC;

GRANT SELECT (id, slug, owner_name, tree_style, topper, light_color, greeting, reveal_at, created_at) ON public.trees TO anon, authenticated;
GRANT INSERT ON public.trees TO anon, authenticated;
GRANT SELECT (id, tree_id, slot, kind, color, from_name, created_at) ON public.ornaments TO anon, authenticated;
GRANT INSERT ON public.ornaments TO anon, authenticated;

DROP POLICY "Anyone can view trees" ON public.trees;
DROP POLICY "Anyone can create a tree" ON public.trees;
DROP POLICY "Anyone can view ornaments" ON public.ornaments;
DROP POLICY "Anyone can hang an ornament" ON public.ornaments;
CREATE POLICY "Anyone can view trees" ON public.trees FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create a tree" ON public.trees FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can view ornaments" ON public.ornaments FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can hang an ornament" ON public.ornaments FOR INSERT TO anon, authenticated WITH CHECK (true);