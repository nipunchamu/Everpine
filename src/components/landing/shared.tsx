import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { SITE_NAME } from "@/lib/tree-options";
import { cn } from "@/lib/utils";

/** Deterministic pseudo-random numbers, so server and browser render the same decoration. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8", className)} aria-hidden="true">
      <path
        d="M32 17 20 33h6l-9 12h30l-9-12h6z"
        fill="var(--pine)"
        stroke="var(--gold)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <rect x={29.5} y={45} width={5} height={6} rx={1} fill="var(--gold-muted)" />
      <path d="m32 5 2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2z" fill="var(--gold-soft)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-2xl tracking-wide text-ivory">{SITE_NAME}</span>
    </span>
  );
}

/** Small four-point star used as a decorative separator. */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-3 text-gold", className)} aria-hidden="true">
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4", className)} aria-hidden="true">
      <span className="hairline w-24 sm:w-40" />
      <Sparkle />
      <span className="hairline w-24 sm:w-40" />
    </div>
  );
}

/** Fades its content up as it scrolls into view. `delay` staggers siblings. */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "reveal",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  variant?: "reveal" | "reveal-image";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-visible={visible}
      className={cn(variant, className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
