CREATE TABLE public.trees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]{10}$'),
  owner_key_hash text NOT NULL CHECK (owner_key_hash ~ '^[a-f0-9]{64}$'),
  owner_name text NOT NULL CHECK (char_length(owner_name) BETWEEN 1 AND 30),
  tree_style text NOT NULL CHECK (tree_style IN ('evergreen', 'frosted', 'midnight')),
  topper text NOT NULL CHECK (topper IN ('star', 'snowflake', 'moon')),
  light_color text NOT NULL CHECK (light_color IN ('gold', 'ivory', 'amber')),
  greeting text NOT NULL DEFAULT '' CHECK (char_length(greeting) <= 160),
  reveal_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.ornaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id uuid NOT NULL REFERENCES public.trees(id) ON DELETE CASCADE,
  slot smallint NOT NULL CHECK (slot BETWEEN 0 AND 35),
  kind text NOT NULL CHECK (kind IN ('bauble', 'star', 'bell', 'heart', 'snowflake', 'gift')),
  color text NOT NULL CHECK (color IN ('gold', 'ivory', 'emerald', 'berry')),
  from_name text NOT NULL CHECK (char_length(from_name) BETWEEN 1 AND 30),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 300),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tree_id, slot)
);

GRANT SELECT (id, slug, owner_name, tree_style, topper, light_color, greeting, reveal_at, created_at) ON public.trees TO anon;
GRANT INSERT ON public.trees TO anon;
GRANT SELECT (id, tree_id, slot, kind, color, from_name, created_at) ON public.ornaments TO anon;
GRANT INSERT ON public.ornaments TO anon;
GRANT ALL ON public.trees, public.ornaments TO service_role;

ALTER TABLE public.trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ornaments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trees" ON public.trees FOR SELECT TO anon USING (true);
CREATE POLICY "Anyone can create a tree" ON public.trees FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anyone can view ornaments" ON public.ornaments FOR SELECT TO anon USING (true);
CREATE POLICY "Anyone can hang an ornament" ON public.ornaments FOR INSERT TO anon WITH CHECK (true);