import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { TreeArt, type TreeOrnament } from "@/components/TreeArt";
import { seeded } from "@/components/landing/shared";
import { SLOT_COUNT, type OrnamentColor, type OrnamentKind } from "@/lib/tree-options";

/** The same painted night scene people pick on the create page. */
const scene = { url: "/media/bg-midnight-pines.jpg" };

/** A tree that already holds a few wishes, drawn by the same component as the real tree page. */
const SAMPLE: [number, OrnamentKind, OrnamentColor, string][] = [
  [1, "star", "gold", "Dad"],
  [2, "heart", "berry", "Nethmi"],
  [7, "bauble", "gold", "Mum"],
  [9, "bell", "gold", "Amaya"],
  [12, "gift", "emerald", "Ruwan"],
  [16, "snowflake", "ivory", "Dilini"],
  [20, "star", "ivory", "Sahan"],
  [24, "bauble", "berry", "Kavi"],
  [31, "heart", "gold", "Nila"],
];
const HERO_ORNAMENTS: TreeOrnament[] = SAMPLE.map(([slot, kind, color, name], i) => ({
  id: `hero-${i}`,
  slot: Math.min(SLOT_COUNT - 1, slot),
  kind,
  color,
  label: `${kind} from ${name}`,
  name,
}));

/** Slow gold dust drifting through the scene. */
const DUST = (() => {
  const rand = seeded(7);
  return Array.from({ length: 14 }, () => ({
    left: rand() * 100,
    top: 10 + rand() * 80,
    size: 2 + rand() * 3,
    delay: -rand() * 9,
    duration: 7 + rand() * 8,
  }));
})();

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        section.style.setProperty("--px", ((e.clientX - rect.left) / rect.width - 0.5).toFixed(3));
        section.style.setProperty("--py", ((e.clientY - rect.top) / rect.height - 0.5).toFixed(3));
      });
    };
    section.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
      style={{ "--px": 0, "--py": 0 } as CSSProperties}
    >
      {/* The painted night scene, drifting very slowly */}
      <div
        className="absolute -inset-6 -z-30 transition-transform duration-700 ease-out"
        style={{ transform: "translate3d(calc(var(--px) * 12px), calc(var(--py) * 8px), 0)" }}
      >
        <img
          src={scene.url}
          alt=""
          width={1344}
          height={756}
          fetchPriority="high"
          className="animate-drift absolute inset-0 size-full object-cover"
        />
      </div>

      {/* Light and atmosphere */}
      <div className="absolute inset-0 -z-20 bg-linear-to-r from-forest/95 via-forest/60 to-transparent max-lg:bg-linear-to-b max-lg:from-forest/90 max-lg:via-forest/45 max-lg:to-forest/10" />
      <div className="absolute inset-x-0 bottom-0 -z-20 h-56 bg-linear-to-t from-background to-transparent" />
      <div className="animate-mist absolute inset-x-[-10%] bottom-[8%] -z-20 h-64 rounded-[100%] bg-ivory/10 blur-3xl" />
      <div className="animate-glow absolute top-[18%] right-[6%] -z-20 size-[46vmax] rounded-full bg-gold/15 blur-[110px] max-lg:top-[42%] max-lg:right-[-10%]" />

      {/* The tree */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-3%] left-1/2 -z-10 aspect-[400/525] h-[48svh] -translate-x-1/2 transition-transform duration-700 ease-out sm:h-[66svh] lg:right-[6%] lg:bottom-[-2%] lg:left-auto lg:h-[92svh] lg:translate-x-0"
      >
        <div
          className="absolute inset-0 transition-transform duration-700 ease-out"
          style={{ transform: "translate3d(calc(var(--px) * -22px), calc(var(--py) * -12px), 0)" }}
        >
          <div className="absolute top-[14%] left-1/2 size-[130%] -translate-x-1/2 -translate-y-1/2 [mask-image:radial-gradient(circle,black_0%,transparent_62%)]">
            <div className="animate-rays size-full bg-[repeating-conic-gradient(from_0deg,color-mix(in_oklab,var(--gold)_22%,transparent)_0deg_3deg,transparent_3deg_18deg)]" />
          </div>
          <TreeArt treeStyle="frosted" topper="star" lightColor="gold" ornaments={HERO_ORNAMENTS} className="relative" />
        </div>
      </div>

      {/* Gold dust */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {DUST.map((d, i) => (
          <span
            key={i}
            className="animate-float absolute rounded-full bg-gold-soft/70 blur-[1px]"
            style={
              {
                left: `${d.left}%`,
                top: `${d.top}%`,
                width: `${d.size}px`,
                height: `${d.size}px`,
                "--float-delay": `${d.delay}s`,
                "--float-duration": `${d.duration}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Words */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-24 pb-[46svh] sm:pt-32 max-lg:items-center max-lg:text-center sm:pb-[62svh] lg:justify-center lg:px-8 lg:pt-28 lg:pb-28">
        <div className="max-w-xl">
          <p className="lp-eyebrow animate-rise flex items-center gap-4 max-lg:justify-center">
            <span className="hairline hidden w-10 sm:block" />
            The Magic of Christmas
          </p>
          <h1
            className="font-display animate-rise mt-6 text-[clamp(3.1rem,8.2vw,6.6rem)] leading-[0.95] text-balance text-ivory"
            style={{ "--rise-delay": "0.15s" } as CSSProperties}
          >
            Make this Christmas <em className="text-gold-gradient pr-2 italic">unforgettable.</em>
          </h1>
          <p
            className="animate-rise mt-7 max-w-md text-base leading-relaxed text-ivory/80 max-lg:mx-auto sm:text-lg"
            style={{ "--rise-delay": "0.3s" } as CSSProperties}
          >
            Create a Christmas tree filled with love, memories, and wishes from the people who matter
            most.
          </p>
          <div
            className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row max-lg:justify-center"
            style={{ "--rise-delay": "0.45s" } as CSSProperties}
          >
            <Button asChild variant="gold" size="xl">
              <Link to="/create">
                Create Your Christmas Tree <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outlineGold" size="xl">
              <Link to="/" hash="how-it-works">
                Discover the Magic
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <Link
        to="/"
        hash="how-it-works"
        aria-label="Scroll to how it works"
        className="animate-float absolute bottom-6 left-1/2 hidden size-11 -translate-x-1/2 place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold/10 lg:left-8 lg:grid lg:translate-x-0"
      >
        <ArrowDown className="size-4" />
      </Link>
    </section>
  );
}
