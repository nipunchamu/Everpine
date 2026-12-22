import { useMutation } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShareTree } from "@/components/ShareTree";
import { CopyField } from "@/components/SiteChrome";
import { TreeArt } from "@/components/TreeArt";
import { TopperGraphic } from "@/components/Toppers";
import {
  BACKGROUNDS,
  GREETING_MAX,
  LIGHT_COLORS,
  NAME_MAX,
  REVEAL_MODES,
  TOPPERS,
  TREE_STYLES,
  backgroundById,
  readOwnerKey,
  saveOwnerKey,
  type BackgroundId,
  type LightColor,
  type RevealMode,
  type Topper,
  type TreeStyle,
} from "@/lib/tree-options";
import { createTree, getTree, updateTree } from "@/lib/trees.functions";
import { cn } from "@/lib/utils";

const TITLE = "Build your tree — Everpine";

export const Route = createFileRoute("/create")({
  validateSearch: (search): { edit?: string; key?: string } => {
    const edit = typeof search["edit"] === "string" && /^[a-z0-9]{10}$/.test(search["edit"]) ? search["edit"] : undefined;
    const key = typeof search["key"] === "string" && /^[a-z0-9]{32}$/.test(search["key"]) ? search["key"] : undefined;
    return { ...(edit ? { edit } : {}), ...(key ? { key } : {}) };
  },
  head: () => ({
    meta: [{ title: TITLE }],
  }),
  component: CreatePage,
});

const TOTAL = 4;

const LIGHT_DOT: Record<LightColor, string> = {
  gold: "bg-amber-200 shadow-[0_0_12px_rgba(253,230,138,0.9)]",
  ivory: "bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]",
  amber: "bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.9)]",
};

function CreatePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const isEdit = Boolean(search.edit);

  const [step, setStep] = useState(isEdit ? 3 : 1);
  const [name, setName] = useState("");
  const [greeting, setGreeting] = useState("");
  const [revealMode, setRevealMode] = useState<RevealMode>("christmas");
  const [treeStyle, setTreeStyle] = useState<TreeStyle>("evergreen");
  const [lightColor, setLightColor] = useState<LightColor>("gold");
  const [topper, setTopper] = useState<Topper>("star");
  const [background, setBackground] = useState<BackgroundId>("midnight-pines");
  const [ownerKey, setOwnerKey] = useState<string | null>(search.key ?? null);
  const [loadingEdit, setLoadingEdit] = useState(isEdit);
  const [done, setDone] = useState<{ slug: string; ownerKey: string; origin: string } | null>(null);

  const loadTree = useServerFn(getTree);
  const createFn = useServerFn(createTree);
  const updateFn = useServerFn(updateTree);

  useEffect(() => {
    if (!search.edit) return;
    const key = search.key ?? readOwnerKey(search.edit);
    if (key) {
      saveOwnerKey(search.edit, key);
      setOwnerKey(key);
      // M3: same as the tree page - keep the owner key out of the address bar once stored.
      if (search.key && readOwnerKey(search.edit) === search.key) {
        void navigate({ to: "/create", search: { edit: search.edit }, replace: true });
      }
    }
    void loadTree({ data: { slug: search.edit } })
      .then((t) => {
        if (!t) return;
        setName(t.ownerName);
        setGreeting(t.greeting);
        setTreeStyle(t.treeStyle);
        setLightColor(t.lightColor);
        setTopper(t.topper);
        setBackground(t.background);
      })
      .finally(() => setLoadingEdit(false));
  }, [search.edit, search.key, loadTree, navigate]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (isEdit) {
        // H1: never fall through to createTree while editing.
        if (!search.edit || !ownerKey) {
          return {
            mode: "update" as const,
            res: { ok: false as const, error: "Open your private owner link to edit this tree." },
          };
        }
        const res = await updateFn({
          data: {
            slug: search.edit,
            ownerKey,
            ownerName: name.trim(),
            treeStyle,
            topper,
            background,
            lightColor,
            greeting: greeting.trim(),
          },
        });
        return { mode: "update" as const, res };
      }
      const res = await createFn({
        data: {
          ownerName: name.trim(),
          treeStyle,
          topper,
          background,
          lightColor,
          greeting: greeting.trim(),
          revealMode,
        },
      });
      return { mode: "create" as const, res };
    },
    onSuccess: (payload) => {
      if (!payload.res.ok) {
        toast.error(payload.res.error);
        return;
      }
      if (payload.mode === "create" && "ownerKey" in payload.res) {
        saveOwnerKey(payload.res.slug, payload.res.ownerKey);
        setDone({ slug: payload.res.slug, ownerKey: payload.res.ownerKey, origin: window.location.origin });
      } else {
        toast.success("Changes saved!");
        void navigate({
          to: "/tree/$slug",
          params: { slug: payload.res.slug },
          search: ownerKey ? { key: ownerKey } : {},
        });
      }
    },
    onError: () => toast.error("Could not save. Please check your connection and try again."),
  });

  const bg = backgroundById(background);
  const treeIdx = TREE_STYLES.findIndex((s) => s.id === treeStyle);
  const topperIdx = TOPPERS.findIndex((t) => t.id === topper);
  const bgIdx = BACKGROUNDS.findIndex((b) => b.id === background);

  const cycleTree = (dir: number) => {
    const next = TREE_STYLES[(treeIdx + dir + TREE_STYLES.length) % TREE_STYLES.length]!;
    setTreeStyle(next.id);
  };
  const cycleTopper = (dir: number) => {
    const next = TOPPERS[(topperIdx + dir + TOPPERS.length) % TOPPERS.length]!;
    setTopper(next.id);
  };
  const cycleBg = (dir: number) => {
    const next = BACKGROUNDS[(bgIdx + dir + BACKGROUNDS.length) % BACKGROUNDS.length]!;
    setBackground(next.id);
  };

  const canContinue = step !== 1 || name.trim().length > 0;
  const handleNext = () => {
    if (!canContinue || saveMutation.isPending) return;
    if (step < TOTAL) setStep(step + 1);
    else saveMutation.mutate();
  };

  if (loadingEdit) {
    return (
      <div className="relative flex min-h-svh items-center justify-center">
        <img src={bg.src} alt="" className="fixed inset-0 -z-20 size-full object-cover" />
        <Loader2 className="size-8 animate-spin text-gold-soft" />
      </div>
    );
  }

  if (done) {
    return (
      <main className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 py-10">
        <img src={bg.src} alt="" className="fixed inset-0 -z-20 size-full object-cover" />
        <div className="fixed inset-0 -z-10 bg-black/50" />
        <div className="panel animate-step relative z-10 w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto w-44">
            <TreeArt treeStyle={treeStyle} topper={topper} lightColor={lightColor} />
          </div>
          <h1 className="font-display mt-3 text-4xl text-ivory">Your tree is ready</h1>
          <div className="mt-6 space-y-4">
            <ShareTree
              url={`${done.origin}/tree/${done.slug}`}
              ownerName={name.trim()}
              background={background}
              treeStyle={treeStyle}
              topper={topper}
              lightColor={lightColor}
            />
            <CopyField label="Share link" value={`${done.origin}/tree/${done.slug}`} />
            <CopyField
              label="Private owner link"
              value={`${done.origin}/tree/${done.slug}?key=${done.ownerKey}`}
              hint="Keep this link to open your wishes and edit your tree."
            />
          </div>
          <Link
            to="/tree/$slug"
            params={{ slug: done.slug }}
            search={{ key: done.ownerKey }}
            className="btn-festive mt-7 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full text-base font-semibold"
          >
            Open my tree <ArrowRight className="size-5" />
          </Link>
        </div>
      </main>
    );
  }

  const stepMeta =
    step === 1
      ? { title: "Name your tree", sub: "" }
      : step === 2
        ? { title: "Choose your tree", sub: `${TREE_STYLES[treeIdx]?.label} · ${treeIdx + 1} / ${TREE_STYLES.length}` }
        : step === 3
          ? { title: "Choose a tree topper", sub: `${TOPPERS[topperIdx]?.label} · ${topperIdx + 1} / ${TOPPERS.length}` }
          : { title: "Pick a background", sub: `${bg.label} · ${bgIdx + 1} / ${BACKGROUNDS.length}` };

  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden">
      {/* Full-bleed scenic Christmas background */}
      <img
        key={bg.id}
        src={bg.src}
        alt=""
        className="fixed inset-0 -z-20 size-full object-cover transition-opacity duration-500"
      />
      <div
        aria-hidden="true"
        className={cn(
          "fixed inset-0 -z-10 transition-colors duration-500",
          step === 4
            ? "bg-radial from-transparent via-black/15 to-black/55"
            : "bg-radial from-black/25 via-black/40 to-black/68",
        )}
      />

      {/* Minimal Top Bar */}
      <header className="relative z-30 mx-auto grid w-full max-w-6xl grid-cols-[2.75rem_1fr_2.75rem] items-center px-4 pt-4 sm:px-6">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            aria-label="Previous step"
            className="grid size-10 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="size-5" />
          </button>
        ) : (
          <Link
            to="/"
            aria-label="Back home"
            className="grid size-10 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="size-5" />
          </Link>
        )}

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-semibold tracking-wide text-white drop-shadow">
            {isEdit ? "Edit tree" : "New tree"}
          </p>
          <div className="flex items-center gap-2.5">
            <div className="flex gap-1.5">
              {Array.from({ length: TOTAL }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 w-9 rounded-full transition-all duration-300",
                    i < step ? "bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.8)]" : "bg-white/25",
                  )}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-white/80 tabular-nums">
              {step} / {TOTAL}
            </span>
          </div>
        </div>

        {isEdit && search.edit ? (
          <Link
            to="/tree/$slug"
            params={{ slug: search.edit }}
            search={ownerKey ? { key: ownerKey } : {}}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15"
          >
            <X className="size-5" />
          </Link>
        ) : (
          <Link
            to="/"
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15"
          >
            <X className="size-5" />
          </Link>
        )}
      </header>

      {/* Main Step Area */}
      <form
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-4 pb-6 sm:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          handleNext();
        }}
      >
        {/* Title */}
        <div key={`head-${step}`} className="animate-step text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)] sm:text-4xl">
            {stepMeta.title}
          </h1>
          {stepMeta.sub && (
            <p className="mt-1.5 text-sm font-medium text-white/80 drop-shadow">{stepMeta.sub}</p>
          )}
        </div>

        {/* Center Preview / Form */}
        <div key={`body-${step}`} className="animate-step flex flex-1 flex-col items-center justify-center py-4">
          {step === 1 && (
            <div className="panel w-full max-w-md space-y-5 rounded-3xl p-6 sm:p-7">
              <div>
                <label htmlFor="owner-name" className="text-xs font-semibold tracking-widest text-gold-soft uppercase">
                  Your name
                </label>
                <div className="relative mt-2">
                  <input
                    id="owner-name"
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
                    maxLength={NAME_MAX}
                    placeholder="Enter your name"
                    className="h-12 w-full rounded-2xl border border-white/25 bg-black/35 px-4 pr-14 text-base text-white outline-hidden placeholder:text-white/40 focus:border-gold-soft"
                  />
                  <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-white/55 tabular-nums">
                    {name.length}/{NAME_MAX}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="greeting-note" className="text-xs font-semibold tracking-widest text-gold-soft uppercase">
                  Short note (optional)
                </label>
                <div className="relative mt-2">
                  <textarea
                    id="greeting-note"
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value.slice(0, GREETING_MAX))}
                    maxLength={GREETING_MAX}
                    rows={2}
                    placeholder="Leave me a Christmas wish!"
                    className="w-full resize-none rounded-2xl border border-white/25 bg-black/35 p-3.5 pb-7 text-sm text-white outline-hidden placeholder:text-white/40 focus:border-gold-soft"
                  />
                  <span className="absolute right-3.5 bottom-2 text-[0.7rem] text-white/55 tabular-nums">
                    {greeting.length}/{GREETING_MAX}
                  </span>
                </div>
              </div>

              {!isEdit && (
                <div>
                  <p className="text-xs font-semibold tracking-widest text-gold-soft uppercase">Open wishes</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {REVEAL_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setRevealMode(m.id)}
                        className={cn(
                          "cursor-pointer rounded-2xl border px-3 py-2.5 text-left transition-all",
                          revealMode === m.id
                            ? "border-gold-soft bg-white/15 text-white shadow-[0_0_16px_rgba(253,230,138,0.25)]"
                            : "border-white/20 bg-black/25 text-white/75 hover:border-white/40",
                        )}
                      >
                        <p className="text-sm font-semibold">{m.label}</p>
                        <p className="mt-0.5 text-[0.7rem] text-white/65">{m.note}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="relative flex w-full max-w-2xl items-center justify-center">
              <button
                type="button"
                onClick={() => cycleTree(-1)}
                aria-label="Previous tree"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="mx-auto w-full max-w-[270px] sm:max-w-[330px]">
                <TreeArt treeStyle={treeStyle} topper={topper} lightColor={lightColor} />
              </div>
              <button
                type="button"
                onClick={() => cycleTree(1)}
                aria-label="Next tree"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="relative flex w-full max-w-2xl items-center justify-center py-1">
              <button
                type="button"
                onClick={() => cycleTopper(-1)}
                aria-label="Previous topper"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="mx-auto w-full max-w-[min(460px,50svh)]">
                <TreeArt treeStyle={treeStyle} topper={topper} lightColor={lightColor} highlightTopper />
              </div>
              <button
                type="button"
                onClick={() => cycleTopper(1)}
                aria-label="Next topper"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="relative flex w-full max-w-3xl items-center justify-center">
              <button
                type="button"
                onClick={() => cycleBg(-1)}
                aria-label="Previous background"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="mx-auto w-full max-w-[300px] sm:max-w-[380px]">
                <TreeArt treeStyle={treeStyle} topper={topper} lightColor={lightColor} />
              </div>
              <button
                type="button"
                onClick={() => cycleBg(1)}
                aria-label="Next background"
                className="glass z-20 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-105 hover:bg-white/20"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Option Strip + Primary Action */}
        <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center gap-4 pb-16 sm:pb-4">
          {step === 2 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {TREE_STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTreeStyle(s.id)}
                  className={cn(
                    "glass flex cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium text-white transition-all",
                    treeStyle === s.id
                      ? "border-gold-soft bg-white/20 shadow-[0_0_20px_rgba(253,230,138,0.4)]"
                      : "border-white/20 opacity-85 hover:opacity-100",
                  )}
                >
                  <img src={s.src} alt="" className="size-9 object-contain" />
                  <span>{s.label}</span>
                </button>
              ))}
              <div className="glass flex items-center gap-2 rounded-full px-3 py-2">
                {LIGHT_COLORS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLightColor(l.id)}
                    aria-label={l.label}
                    title={l.label}
                    className={cn(
                      "size-6 cursor-pointer rounded-full border-2 transition-transform hover:scale-110",
                      LIGHT_DOT[l.id],
                      lightColor === l.id ? "scale-110 border-white" : "border-transparent opacity-70",
                    )}
                  />
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex max-w-full items-center gap-2 overflow-x-auto px-2 py-1 [scrollbar-width:none]">
              {TOPPERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopper(t.id)}
                  title={t.label}
                  aria-label={t.label}
                  className={cn(
                    "grid size-14 shrink-0 cursor-pointer place-items-center rounded-2xl border-2 p-1.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 sm:size-[4.5rem]",
                    topper === t.id
                      ? "border-amber-300 bg-white/22 shadow-[0_0_22px_rgba(253,230,138,0.55)]"
                      : "border-white/20 bg-[#0d2420]/65 hover:border-white/50",
                  )}
                >
                  <TopperGraphic topper={t.id} className="size-full" />
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="flex max-w-full items-center gap-2.5 overflow-x-auto px-2 py-1 [scrollbar-width:none]">
              {BACKGROUNDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setBackground(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={cn(
                    "relative h-14 w-22 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition-all duration-200 hover:-translate-y-0.5 sm:h-16 sm:w-26",
                    background === item.id
                      ? "border-amber-300 shadow-[0_0_24px_rgba(253,230,138,0.65)]"
                      : "border-white/30 opacity-85 hover:opacity-100",
                  )}
                >
                  <img src={item.src} alt={item.label} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={!canContinue || saveMutation.isPending}
            className="btn-festive inline-flex h-13 w-full max-w-xs cursor-pointer items-center justify-center gap-2 rounded-2xl text-base font-semibold"
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="size-5 animate-spin" /> Saving…
              </>
            ) : step < TOTAL ? (
              <>
                Next <ArrowRight className="size-5" />
              </>
            ) : isEdit ? (
              <>
                Save changes <ArrowRight className="size-5" />
              </>
            ) : (
              <>
                Create my tree <ArrowRight className="size-5" />
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}
