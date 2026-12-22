import { Reveal, Sparkle } from "@/components/landing/shared";

/** The cosy-room scene from the create page, with three of the real tree ornaments hanging in it. */
const room = { url: "/media/bg-cozy-room.jpg" };
const HANGING = [
  { src: "/media/orn-heart-berry.webp", left: "24%", thread: 16, width: "27%", delay: "0s" },
  { src: "/media/orn-bauble-gold.webp", left: "52%", thread: 34, width: "32%", delay: "-1.4s" },
  { src: "/media/orn-star-gold.webp", left: "79%", thread: 22, width: "25%", delay: "-2.6s" },
] as const;

export function Story() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="animate-glow absolute top-1/3 left-[8%] -z-10 size-[34rem] rounded-full bg-gold/10 blur-[120px]" />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="relative mx-auto w-full max-w-56 sm:max-w-md">
          <div className="absolute -inset-3 rounded-t-full rounded-b-[2rem] border border-gold/30" aria-hidden="true" />
          <Reveal variant="reveal-image" className="overflow-hidden">
            <div
              role="img"
              aria-label="Three ornaments hanging by golden threads in a cosy room, each one carrying a wish"
              className="relative aspect-4/5 w-full overflow-hidden"
            >
              <img src={room.url} alt="" width={1344} height={756} loading="lazy" className="absolute inset-0 size-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-b from-forest/75 via-forest/20 to-forest/65" />
              {HANGING.map((h) => (
                <div
                  key={h.src}
                  className="absolute top-0 -translate-x-1/2"
                  style={{ left: h.left, height: `${h.thread}%`, width: h.width }}
                >
                  <div className="animate-sway absolute inset-0 origin-top" style={{ animationDelay: h.delay }}>
                    <span className="absolute top-0 left-1/2 h-full w-px bg-gold/70" />
                    <img src={h.src} alt="" loading="lazy" className="absolute top-[98%] left-0 w-full drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]" />
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={400} className="lp-glass animate-float absolute -right-2 bottom-10 max-w-56 max-sm:hidden rounded-2xl p-5 sm:-right-10">
            <p className="font-display text-xl leading-snug text-ivory italic">
              “The year we all made it home.”
            </p>
            <p className="mt-2 text-[0.65rem] tracking-[0.22em] text-gold uppercase">An ornament’s note</p>
          </Reveal>
        </div>

        <div className="max-lg:text-center">
          <Reveal>
            <p className="lp-eyebrow">Why it matters</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.05] text-balance text-ivory sm:text-5xl lg:text-6xl">
              Every ornament tells a <em className="text-gold-gradient italic">story.</em>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="mt-7 max-w-lg text-base leading-relaxed sm:text-lg text-ivory/80 max-lg:mx-auto">
              Behind every little decoration is a person, a memory, or a message that makes
              Christmas special.
            </p>
          </Reveal>
          <Reveal delay={300} className="mt-7 flex items-center gap-4 sm:mt-10 max-lg:justify-center" >
            <Sparkle />
            <span className="hairline w-32" />
            <Sparkle className="size-2" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
