import type { CSSProperties, ReactNode } from "react";
import { Divider, LogoMark, Reveal, Sparkle } from "@/components/landing/shared";
import { OrnamentIcon, TreeArt } from "@/components/TreeArt";

function CreateArt() {
  return (
    <div className="relative mx-auto w-[64%]">
      <TreeArt treeStyle="evergreen" topper="star" lightColor="gold" />
      <div className="lp-glass absolute top-[18%] -right-[30%] flex gap-1.5 rounded-full p-1.5">
        {["bg-emerald", "bg-ivory", "bg-pine"].map((c, i) => (
          <span key={c} className={`size-4 rounded-full ${c} ${i === 0 ? "ring-2 ring-gold ring-offset-2 ring-offset-forest" : ""}`} />
        ))}
      </div>
    </div>
  );
}

function InviteArt() {
  const people = [
    { initial: "M", x: 14, y: 20 },
    { initial: "J", x: 84, y: 16 },
    { initial: "A", x: 8, y: 72 },
    { initial: "S", x: 90, y: 70 },
    { initial: "L", x: 50, y: 92 },
  ];
  return (
    <div className="relative mx-auto aspect-square w-[78%]">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
        {people.map((p) => (
          <line
            key={p.initial}
            x1={50}
            y1={50}
            x2={p.x}
            y2={p.y}
            stroke="var(--gold)"
            strokeWidth={0.5}
            strokeDasharray="1.5 2.5"
            opacity={0.7}
          />
        ))}
      </svg>
      <div className="animate-glow absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/25 blur-2xl" />
      <div className="lp-panel absolute top-1/2 left-1/2 grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full">
        <LogoMark className="size-14" />
      </div>
      {people.map((p, i) => (
        <span
          key={p.initial}
          className="font-display animate-float absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold/50 bg-evergreen text-xl text-gold-soft"
          style={
            { left: `${p.x}%`, top: `${p.y}%`, "--float-delay": `${-i * 1.7}s`, "--float-duration": "7s" } as CSSProperties
          }
        >
          {p.initial}
        </span>
      ))}
    </div>
  );
}

function CollectArt() {
  const hung = [
    { kind: "bauble", color: "gold", drop: 18 },
    { kind: "heart", color: "berry", drop: 44 },
    { kind: "star", color: "ivory", drop: 8 },
    { kind: "bell", color: "gold", drop: 52 },
    { kind: "snowflake", color: "ivory", drop: 26 },
  ] as const;
  return (
    <div className="relative mx-auto w-[86%] pt-2">
      <div className="hairline w-full" />
      <div className="flex justify-between px-3">
        {hung.map((o, i) => (
          <div key={o.kind} className="animate-sway flex flex-col items-center" style={{ "--sway-delay": `${-i * 0.8}s` } as CSSProperties}>
            <span className="w-px bg-gold-soft/60" style={{ height: o.drop }} />
            <OrnamentIcon kind={o.kind} color={o.color} className="-mt-1.5 w-12" />
          </div>
        ))}
      </div>
      <div className="lp-panel mt-4 -rotate-2 rounded-2xl p-4">
        <p className="font-display text-lg leading-snug text-ivory italic">
          “Thinking of you this Christmas…”
        </p>
        <p className="mt-2 text-[0.7rem] tracking-[0.2em] text-gold uppercase">from someone who loves you</p>
      </div>
    </div>
  );
}

const STEPS: { n: string; title: string; text: string; art: ReactNode }[] = [
  {
    n: "01",
    title: "Create Your Tree",
    text: "Choose your Christmas tree and personalise it.",
    art: <CreateArt />,
  },
  {
    n: "02",
    title: "Invite Your People",
    text: "Share your unique tree with friends and family.",
    art: <InviteArt />,
  },
  {
    n: "03",
    title: "Collect Their Wishes",
    text: "Receive beautiful ornaments, messages, and Christmas memories.",
    art: <CollectArt />,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-16 sm:py-24">

      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="lp-eyebrow">How it works</p>
          <h2 className="font-display mt-5 text-4xl leading-[1.05] text-balance text-ivory sm:text-5xl lg:text-6xl">
            Three little steps to a tree full of <em className="text-gold-gradient italic">love.</em>
          </h2>
        </Reveal>

        <ol className="relative mt-10 grid gap-8 md:mt-16 md:grid-cols-3 md:gap-8">
          <div className="hairline absolute top-[calc(50%-5.5rem)] right-[16%] left-[16%] hidden md:block" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 160} className="group relative text-center max-md:grid max-md:grid-cols-[7rem_minmax(0,1fr)] max-md:items-center max-md:gap-5 max-md:text-left">
              {/* On phones the illustration is the same drawing, shrunk to a thumbnail beside the text. */}
              <div className="max-md:size-28 max-md:shrink-0">
                <div className="relative mx-auto grid aspect-square w-72 place-items-center transition-transform duration-700 ease-out group-hover:-translate-y-2 max-md:origin-top-left max-md:scale-[0.389] md:w-full md:max-w-80">
                  <div className="absolute inset-[8%] rounded-full border border-gold/20 bg-forest/60" />
                  <div className="relative w-full">{s.art}</div>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-center gap-3 max-md:justify-start md:mt-8">
                  <Sparkle className="size-2.5" />
                  <span className="font-display text-gold-gradient text-3xl italic md:text-4xl">{s.n}</span>
                  <Sparkle className="size-2.5" />
                </div>
                <h3 className="font-display mt-1 text-2xl text-ivory md:mt-3 md:text-3xl">{s.title}</h3>
                <p className="mt-1 max-w-72 text-base leading-relaxed text-muted-foreground md:mx-auto md:mt-3">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        <Divider className="mt-12 md:mt-16" />
      </div>
    </section>
  );
}
