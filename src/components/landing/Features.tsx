import { Copy, Lock } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { ORNAMENT_KINDS } from "@/lib/tree-options";
import { cn } from "@/lib/utils";
import { Reveal, Sparkle } from "@/components/landing/shared";
import { OrnamentIcon, TreeArt } from "@/components/TreeArt";

function Tile({
  n,
  title,
  text,
  className,
  children,
  delay = 0,
}: {
  n: string;
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  return (
    <Reveal
      delay={delay}
      className={cn(
        "lp-panel group relative flex flex-col overflow-hidden rounded-[2rem] p-7 max-md:w-[84%] max-md:shrink-0 max-md:snap-center transition-[translate,border-color] duration-500 ease-out hover:-translate-y-1.5 hover:border-gold/45 sm:p-9",
        className,
      )}
    >
      <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-gold/10 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-50" />
      <div className="relative flex min-h-56 flex-1 items-center justify-center py-4 md:min-h-64">{children}</div>
      <div className="relative mt-6">
        <p className="lp-eyebrow flex items-center gap-2 text-[0.65rem]">
          <Sparkle className="size-2" /> N° {n}
        </p>
        <h3 className="font-display mt-3 text-2xl leading-tight text-ivory md:text-3xl">{title}</h3>
        <p className="mt-2 max-w-md text-base leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </Reveal>
  );
}

const COLORS = ["gold", "ivory", "emerald", "berry", "gold", "ivory"] as const;

export function Features() {
  return (
    <section id="features" className="relative py-16 sm:py-24">
      <div className="grain absolute inset-0 -z-10 opacity-40" />
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <Reveal className="grid items-end gap-6 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="lp-eyebrow">The experience</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.05] text-balance text-ivory sm:text-5xl lg:text-6xl">
              A tree that fills up with the people you <em className="text-gold-gradient italic">love.</em>
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg md:justify-self-end md:pb-2">
            Everything you need to gather a season of wishes in one glowing place — yours to keep
            long after the last candle burns down.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-5 md:mt-14 md:grid-cols-12">
          {/* Phones: the five tiles sit side by side and are swiped through, instead of stacking into a very long page. */}
          <div
            role="group"
            aria-label="Features"
            className="[scrollbar-width:none] max-md:-mx-6 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:gap-4 max-md:overflow-x-auto max-md:px-6 md:contents"
          >
          <Tile
            n="01"
            title="Personalised Christmas Trees"
            text="Evergreen, frosted or midnight. Choose the topper, choose the glow, make it unmistakably yours."
            className="md:col-span-7"
          >
            <div className="flex w-full items-end justify-center sm:gap-1">
              <TreeArt treeStyle="frosted" topper="snowflake" lightColor="ivory" className="w-[28%] opacity-90" />
              <TreeArt treeStyle="evergreen" topper="star" lightColor="gold" className="w-[42%]" />
              <TreeArt treeStyle="midnight" topper="moon" lightColor="amber" className="w-[28%] opacity-90" />
            </div>
          </Tile>

          <Tile
            n="02"
            title="Interactive Christmas Ornaments"
            text="Baubles, bells, stars and hearts — every one hung by hand, every one opens to a name."
            className="md:col-span-5"
            delay={120}
          >
            <div className="w-full">
              <svg viewBox="0 0 300 40" className="w-full" aria-hidden="true">
                <path d="M0 6Q150 46 300 6" fill="none" stroke="var(--gold)" strokeWidth={1.5} strokeDasharray="0.1 7" strokeLinecap="round" />
              </svg>
              <div className="-mt-[9%] flex justify-between px-[1%]">
                {ORNAMENT_KINDS.map((k, i) => (
                  <div
                    key={k.id}
                    className="animate-sway w-[15.5%] transition-transform duration-300 hover:scale-125"
                    style={
                      {
                        marginTop: `${[2, 9, 13, 13, 9, 2][i]}%`,
                        "--sway-delay": `${-i * 0.7}s`,
                      } as CSSProperties
                    }
                  >
                    <OrnamentIcon kind={k.id} color={COLORS[i] ?? "gold"} className="w-full drop-shadow-[0_6px_14px_var(--forest)]" />
                  </div>
                ))}
              </div>
            </div>
          </Tile>

          <Tile
            n="03"
            title="Messages From Friends"
            text="A few warm lines from each person who stops by your tree."
            className="md:col-span-4"
            delay={0}
          >
            <div className="relative h-56 w-full max-w-72">
              {[
                { r: -7, y: 0, line: "You make every December brighter." },
                { r: 5, y: 58, line: "Save me a mince pie — see you soon!" },
                { r: -2, y: 116, line: "Merry Christmas, with all my love." },
              ].map((note, i) => (
                <div
                  key={i}
                  className="absolute inset-x-0 rounded-xl border border-gold/25 bg-ivory p-4 shadow-(--shadow-deep) transition-transform duration-500 group-hover:translate-x-1"
                  style={{ top: note.y, rotate: `${note.r}deg` }}
                >
                  <p className="font-display text-lg leading-snug text-primary-foreground italic">{note.line}</p>
                </div>
              ))}
            </div>
          </Tile>

          <Tile
            n="04"
            title="Secret Christmas Wishes"
            text="Keep every message sealed until Christmas morning, then open them all at once."
            className="md:col-span-4"
            delay={120}
          >
            <div className="relative w-full max-w-72">
              <div className="rounded-2xl border border-gold/30 bg-forest/70 p-5">
                {[92, 78, 85, 60].map((w, i) => (
                  <span key={i} className="mb-2.5 block h-2 rounded-full bg-ivory/25 blur-[3px]" style={{ width: `${w}%` }} />
                ))}
                <p className="mt-4 text-[0.65rem] tracking-[0.22em] text-gold uppercase">Opens 25 December</p>
              </div>
              <span className="animate-glow absolute -top-5 -right-4 grid size-14 place-items-center rounded-full bg-(image:--gradient-gold) text-primary-foreground shadow-(--shadow-gold)">
                <Lock className="size-5" />
              </span>
            </div>
          </Tile>

          <Tile
            n="05"
            title="Shareable Christmas Trees"
            text="One link, yours alone. Send it to the family chat, or to one person far away."
            className="md:col-span-4"
            delay={240}
          >
            <div className="w-full max-w-72">
              <div className="flex items-center gap-2 rounded-full border border-gold/35 bg-forest/70 py-2 pr-2 pl-5">
                <span className="min-w-0 flex-1 truncate text-sm text-ivory/85">your-tree-link</span>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(image:--gradient-gold) text-primary-foreground">
                  <Copy className="size-4" />
                </span>
              </div>
              <div className="mt-5 flex justify-center -space-x-2">
                {["M", "J", "A", "S"].map((c) => (
                  <span key={c} className="font-display grid size-10 place-items-center rounded-full border border-gold/50 bg-evergreen text-lg text-gold-soft">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </Tile>

          </div>
          <p className="-mt-2 text-center text-xs tracking-[0.18em] text-muted-foreground uppercase md:hidden">Swipe to see all five</p>

          <Reveal className="relative overflow-hidden rounded-[2rem] border border-gold/25 px-7 py-10 text-center md:col-span-12 sm:px-12 sm:py-16">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--gold)_16%,transparent),transparent_65%)]" />
            <p className="lp-eyebrow flex items-center justify-center gap-2 text-[0.65rem]">
              <Sparkle className="size-2" /> N° 06 · Special Christmas Memories
            </p>
            <p className="font-display mx-auto mt-6 max-w-3xl text-3xl leading-[1.1] text-balance text-ivory sm:text-4xl lg:text-5xl">
              Long after the lights come down, your tree stays{" "}
              <em className="text-gold-gradient italic">right where you left it.</em>
            </p>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted-foreground">
              Come back to your link whenever you like and read every wish again.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
