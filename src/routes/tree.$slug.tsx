import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Lock, MailOpen, Palette, Plus, Share2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ShareTree } from "@/components/ShareTree";
import { CopyField, Logo } from "@/components/SiteChrome";
import { OrnamentIcon, TreeArt } from "@/components/TreeArt";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MESSAGE_MAX, NAME_MAX, OCCASIONS, ORNAMENT_COLORS, ORNAMENT_KINDS, SLOT_COUNT, backgroundById, readOwnerKey, saveOwnerKey, type Occasion, type OrnamentColor, type OrnamentKind, formatUnlockLabel } from "@/lib/tree-options";
import { addOrnament, getTree, getWishes, suggestWish } from "@/lib/trees.functions";
import { cn } from "@/lib/utils";

const treeQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tree", slug],
    queryFn: async () => {
      const tree = await getTree({ data: { slug } });
      if (!tree) throw notFound();
      return tree;
    },
    refetchInterval: 45_000,
  });

export const Route = createFileRoute("/tree/$slug")({
  validateSearch: (search): { key?: string } => {
    const key = search["key"];
    return typeof key === "string" && /^[a-z0-9]{32}$/.test(key) ? { key } : {};
  },
  loader: ({ context, params }) => context.queryClient.ensureQueryData(treeQuery(params.slug)),
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.ownerName}’s Christmas Tree — Everpine` : "Christmas Tree — Everpine" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TreePage,
  notFoundComponent: TreeNotFound,
  errorComponent: TreeError,
});

function FallbackShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col">
      <img src="/media/bg-midnight-pines.jpg" alt="" className="fixed inset-0 -z-20 size-full object-cover" />
      <div className="fixed inset-0 -z-10 bg-black/55" />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-5">
        <Link to="/"><Logo /></Link>
        <Link to="/create" className="btn-festive rounded-full px-5 py-2 text-sm font-semibold">
          Create your own
        </Link>
      </header>
      {children}
    </div>
  );
}

function TreeNotFound() {
  return (
    <FallbackShell>
      <main className="mx-auto max-w-md px-6 py-28 text-center">
        <h1 className="font-display text-5xl text-ivory">Tree not found.</h1>
        <Link to="/create" className="btn-festive mt-8 inline-flex rounded-full px-7 py-3 text-base font-semibold">
          Create your own tree
        </Link>
      </main>
    </FallbackShell>
  );
}

function TreeError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <FallbackShell>
      <main className="mx-auto max-w-md px-6 py-28 text-center">
        <h1 className="font-display text-5xl text-ivory">This tree didn’t load.</h1>
        <Button
          variant="gold"
          size="xl"
          className="mt-8"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      </main>
    </FallbackShell>
  );
}

function HangDialog({
  open,
  onOpenChange,
  slug,
  ownerName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  ownerName: string;
}) {
  const [kind, setKind] = useState<OrnamentKind>("bauble");
  const [color, setColor] = useState<OrnamentColor>("gold");
  const [fromName, setFromName] = useState("");
  const [message, setMessage] = useState("");
  const [occasion, setOccasion] = useState<Occasion>("christmas");
  const [variation, setVariation] = useState(0);

  const queryClient = useQueryClient();
  const hang = useServerFn(addOrnament);
  const suggest = useServerFn(suggestWish);

  const suggestion = useMutation({
    mutationFn: () => suggest({ data: { slug, occasion, variation } }),
    onSuccess: (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setMessage(result.message.slice(0, MESSAGE_MAX));
      setVariation((v) => v + 1);
    },
    onError: () => toast.error("Could not load a suggestion. Please try again."),
  });

  const mutation = useMutation({
    mutationFn: () => hang({ data: { slug, kind, color, fromName: fromName.trim(), message: message.trim() } }),
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["tree", slug] });
      await queryClient.invalidateQueries({ queryKey: ["wishes", slug] });
      toast.success(`Ornament hung on ${ownerName}’s tree!`);
      setMessage("");
      setVariation(0);
      onOpenChange(false);
    },
    onError: () => toast.error("Could not hang your ornament. Please try again."),
  });

  const valid = fromName.trim().length > 0 && message.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl border-white/20 bg-[#0b231d]/95 shadow-(--shadow-deep) backdrop-blur-xl sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-medium text-ivory">Hang an ornament</DialogTitle>
          <DialogDescription>Private wish for {ownerName}.</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid && !mutation.isPending) mutation.mutate();
          }}
        >
          <div role="radiogroup" aria-label="Ornament" className="grid grid-cols-6 gap-1.5">
            {ORNAMENT_KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={kind === k.id}
                onClick={() => setKind(k.id)}
                className={cn(
                  "cursor-pointer rounded-xl border p-1.5 transition-all hover:border-gold/60",
                  kind === k.id ? "border-gold-soft bg-gold/15" : "border-white/15 bg-black/20",
                )}
              >
                <OrnamentIcon kind={k.id} color={color} className="w-full" />
              </button>
            ))}
          </div>

          <div role="radiogroup" aria-label="Color" className="flex gap-3">
            {ORNAMENT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={color === c.id}
                aria-label={c.label}
                onClick={() => setColor(c.id)}
                className={cn(
                  "size-8 cursor-pointer rounded-full border-2 transition-transform hover:scale-110",
                  color === c.id ? "scale-110 border-white ring-2 ring-gold/50" : "border-transparent",
                  { gold: "bg-gold", ivory: "bg-ivory", emerald: "bg-emerald", berry: "bg-berry" }[c.id],
                )}
              />
            ))}
          </div>

          <input
            value={fromName}
            onChange={(e) => setFromName(e.target.value.slice(0, NAME_MAX))}
            maxLength={NAME_MAX}
            placeholder="Your name"
            aria-label="Your name"
            className="h-11 w-full rounded-xl border border-white/20 bg-black/30 px-4 text-ivory outline-hidden placeholder:text-white/40 focus:border-gold-soft"
          />

          <div className="rounded-xl border border-white/15 bg-white/5 p-2.5">
            <div className="flex flex-wrap gap-1.5">
              {OCCASIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOccasion(o.id)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 text-xs transition-colors",
                    occasion === o.id
                      ? "border-gold-soft bg-gold/20 text-white"
                      : "border-white/15 text-white/70 hover:border-white/35",
                  )}
                >
                  {o.label}
                </button>
              ))}
              <button
                type="button"
                disabled={suggestion.isPending}
                onClick={() => suggestion.mutate()}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-gold/20 px-3 py-1 text-xs font-medium text-gold-soft transition-colors hover:bg-gold/30"
              >
                {suggestion.isPending ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
                Suggest
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
              maxLength={MESSAGE_MAX}
              rows={3}
              placeholder="Write your wish…"
              aria-label="Your message"
              className="w-full resize-none rounded-xl border border-white/20 bg-black/30 p-3.5 pb-7 text-ivory outline-hidden placeholder:text-white/40 focus:border-gold-soft"
            />
            <span className="absolute right-3 bottom-2 text-xs text-white/50 tabular-nums">
              {message.length}/{MESSAGE_MAX}
            </span>
          </div>

          <button
            type="submit"
            disabled={!valid || mutation.isPending}
            className="btn-festive inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold"
          >
            {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            {mutation.isPending ? "Hanging…" : "Hang it on the tree"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TreePage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const { data: tree } = useSuspenseQuery(treeQuery(slug));

  const [ownerKey, setOwnerKey] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selectedId) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  }, [selectedId]);
  const [hangOpen, setHangOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const navigate = useNavigate();
  useEffect(() => {
    setOrigin(window.location.origin);
    if (search.key) {
      saveOwnerKey(slug, search.key);
      setOwnerKey(search.key);
      // M3: drop ?key= from the address bar/history, but only if it was really stored
      // (private browsing can block localStorage; then the URL is the only copy).
      if (readOwnerKey(slug) === search.key) {
        void navigate({ to: "/tree/$slug", params: { slug }, search: {}, replace: true });
      }
      return;
    }
    setOwnerKey(readOwnerKey(slug));
  }, [slug, search.key, navigate]);

  const loadWishes = useServerFn(getWishes);
  const wishes = useQuery({
    queryKey: ["wishes", slug, ownerKey],
    queryFn: () => loadWishes({ data: { slug, ownerKey: ownerKey ?? "" } }),
    enabled: ownerKey !== null,
    // While the wishes are still sealed, quietly re-check so they open by themselves
    // (without a reload) when the unlock moment passes. The server decides; this only asks again.
    refetchInterval: (query) => {
      const d = query.state.data;
      return d && d.owner && !d.revealed ? 30_000 : false;
    },
  });

  const owner = wishes.data && wishes.data.owner ? wishes.data : null;
  const selected = tree.ornaments.find((o) => o.id === selectedId) ?? null;
  const full = tree.ornaments.length >= SLOT_COUNT;
  const bg = backgroundById(tree.background);
  const revealLabel = owner ? formatUnlockLabel(owner.revealAt) : "";

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden">
      {/* Full-bleed chosen Christmas background */}
      <img src={bg.src} alt="" className="fixed inset-0 -z-20 size-full object-cover" />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-radial from-transparent via-black/15 to-black/55"
      />

      {/* Sleek floating top bar */}
      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-8">
        <Link to="/" aria-label="Everpine home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {owner && (
            <>
              <Link
                to="/create"
                search={ownerKey ? { edit: slug, key: ownerKey } : { edit: slug }}
                className="glass inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:text-sm"
              >
                <Palette className="size-4 text-gold-soft" />
                <span className="hidden sm:inline">Edit tree</span>
              </Link>
              <button
                type="button"
                aria-label="Share & Wishes"
                onClick={() => setPanelOpen(true)}
                className="glass inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:text-sm"
              >
                <Share2 className="size-4 text-gold-soft" />
                <span className="hidden sm:inline">Share & Wishes</span>
              </button>
            </>
          )}
          <Link
            to="/create"
            className="glass inline-flex h-10 items-center rounded-full px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/20 sm:text-sm"
          >
            Create yours
          </Link>
        </div>
      </header>

      {/* Main Centered Tree Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 pt-3 pb-24 text-center sm:pb-10">
        <h1 className="font-display animate-rise text-4xl leading-none text-white drop-shadow-[0_3px_18px_rgba(0,0,0,0.65)] sm:text-6xl">
          {tree.ownerName}’s <em className="text-gold-gradient italic">Christmas tree</em>
        </h1>
        {tree.greeting && (
          <p className="font-display mt-2 max-w-md text-xl text-white/90 italic drop-shadow">
            “{tree.greeting}”
          </p>
        )}

        <div className="mx-auto mt-3 w-full max-w-[min(360px,max(220px,calc((100svh_-_370px)*0.762)))] sm:max-w-[min(440px,max(240px,calc((100svh_-_340px)*0.762)))]">
          <TreeArt
            treeStyle={tree.treeStyle}
            topper={tree.topper}
            lightColor={tree.lightColor}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId((cur) => (cur === id ? null : id))}
            ornaments={tree.ornaments.map((o) => ({
              id: o.id,
              slot: o.slot,
              kind: o.kind,
              color: o.color,
              label: `Ornament from ${o.fromName}`,
              name: o.fromName,
            }))}
            title={`${tree.ownerName}’s tree with ${tree.ornaments.length} ornaments`}
          />
        </div>

        {/* Selected ornament floating wish card */}
        {selected && (
          <div ref={cardRef} className="panel animate-step mt-4 w-full max-w-sm rounded-3xl p-4 text-left">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <OrnamentIcon kind={selected.kind} color={selected.color} className="w-10 shrink-0" />
                <p className="font-display truncate text-2xl text-white">{selected.fromName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close wish"
                className="grid size-8 cursor-pointer place-items-center rounded-full text-white/70 hover:bg-white/15"
              >
                <X className="size-4" />
              </button>
            </div>
            {owner?.revealed ? (
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-white/90">
                {owner.messages[selected.id]}
              </p>
            ) : (
              <p className="mt-2.5 flex items-center gap-2 text-xs text-white/75">
                <Lock className="size-3.5 shrink-0 text-gold-soft" />
                {owner ? `Sealed until ${revealLabel}` : `Private for ${tree.ownerName}`}
              </p>
            )}
          </div>
        )}

        {/* Primary Action Button */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={full}
            onClick={() => setHangOpen(true)}
            className="btn-festive inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-8 text-base font-semibold"
          >
            <Plus className="size-5" />
            {full ? "Tree is full" : owner ? "Hang an ornament" : `Leave a wish for ${tree.ownerName}`}
          </button>
          <span className="glass rounded-full px-3.5 py-2 text-xs font-medium text-white/90 tabular-nums">
            {tree.ornaments.length} / {SLOT_COUNT}
          </span>
        </div>
      </main>

      {/* Owner Share & Wishes Dialog */}
      {owner && (
        <Dialog open={panelOpen} onOpenChange={setPanelOpen}>
          <DialogContent className="max-h-[88svh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl border-white/20 bg-[#0b231d]/95 shadow-(--shadow-deep) backdrop-blur-xl sm:rounded-3xl">
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2.5 text-3xl text-ivory">
                {owner.revealed ? <MailOpen className="size-6 text-gold" /> : <Lock className="size-6 text-gold" />}
                {owner.revealed ? "Your wishes" : `Sealed until ${revealLabel}`}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-5">
              <ShareTree
                url={`${origin}/tree/${slug}`}
                ownerName={tree.ownerName}
                background={tree.background}
                treeStyle={tree.treeStyle}
                topper={tree.topper}
                lightColor={tree.lightColor}
                ornaments={tree.ornaments.map((o) => ({ id: o.id, slot: o.slot, kind: o.kind, color: o.color, label: o.fromName, name: o.fromName }))}
              />
              <CopyField label="Share link" value={`${origin}/tree/${slug}`} />
              {tree.ornaments.length === 0 ? (
                <p className="text-sm text-white/65">No ornaments yet.</p>
              ) : (
                <ul className="divide-y divide-white/15">
                  {tree.ornaments.map((o) => (
                    <li key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-3">
                      <OrnamentIcon kind={o.kind} color={o.color} className="w-8 shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{o.fromName}</p>
                        {owner.revealed ? (
                          <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-white/85">
                            {owner.messages[o.id]}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-white/60">Sealed</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <HangDialog open={hangOpen} onOpenChange={setHangOpen} slug={slug} ownerName={tree.ownerName} />
    </div>
  );
}
