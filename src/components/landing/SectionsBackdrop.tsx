import type { CSSProperties, ReactNode } from "react";
import { seeded } from "@/components/landing/shared";

const backdrop = { url: "/media/bg-aurora-night.jpg" };

const STARS = (() => {
  const rand = seeded(1912);
  return Array.from({ length: 30 }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    size: 2 + rand() * 4,
    delay: -rand() * 6,
    duration: 2.5 + rand() * 4,
  }));
})();

/**
 * One winter-night scene behind several landing sections. It stays in view while the
 * sections scroll over it, with slow drifting light so the page feels alive.
 */
export function SectionsBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-svh overflow-hidden">
          <img
            src={backdrop.url}
            alt=""
            width={1344}
            height={756}
            loading="lazy"
            decoding="async"
            className="animate-drift absolute inset-0 size-full object-cover"
          />
          {/* calm, darker middle so the words stay easy to read */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--forest)_88%,transparent)_0%,color-mix(in_oklab,var(--forest)_70%,transparent)_55%,color-mix(in_oklab,var(--forest)_20%,transparent)_100%)]" />
          {/* slow northern-lights glow */}
          <div className="animate-mist absolute -top-[20%] left-[5%] h-[60%] w-[70%] rounded-[100%] bg-emerald/20 blur-[110px]" />
          <div className="animate-glow absolute right-[-10%] bottom-[-10%] size-[55vmax] rounded-full bg-gold/12 blur-[120px]" />
          {/* faint turning rays from above */}
          <div className="absolute top-0 left-1/2 size-[150vmax] -translate-x-1/2 -translate-y-1/2 opacity-40 [mask-image:radial-gradient(circle,black_0%,transparent_55%)]">
            <div className="animate-rays size-full bg-[repeating-conic-gradient(from_0deg,color-mix(in_oklab,var(--gold)_14%,transparent)_0deg_2deg,transparent_2deg_16deg)]" />
          </div>
          {STARS.map((s, i) => (
            <span
              key={i}
              className="animate-twinkle absolute rounded-full bg-[radial-gradient(circle_closest-side,var(--snow)_0%,var(--gold-soft)_40%,transparent_100%)]"
              style={
                {
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: `${s.size * 2}px`,
                  height: `${s.size * 2}px`,
                  "--twinkle-delay": `${s.delay}s`,
                  "--twinkle-duration": `${s.duration}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-background to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-background to-transparent" />
      </div>
      {children}
    </div>
  );
}
