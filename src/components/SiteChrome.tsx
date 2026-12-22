import { Check, Copy, Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { SITE_NAME } from "@/lib/tree-options";
import { cn } from "@/lib/utils";

/* ---------- Logo & Sparkle ---------- */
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
      <span className="font-display text-2xl font-medium tracking-wide text-ivory drop-shadow">
        {SITE_NAME}
      </span>
    </span>
  );
}

/* ---------- Copy Field ---------- */
export function CopyField({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Select the link and copy it manually.");
    }
  };
  return (
    <div className="text-left">
      <p className="eyebrow text-[0.62rem]">{label}</p>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-full border border-gold/35 bg-forest/75 py-1.5 pr-1.5 pl-4 backdrop-blur-md">
        <input
          readOnly
          value={value}
          aria-label={label}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 truncate bg-transparent text-sm text-ivory/95 outline-hidden"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-(image:--gradient-gold) text-primary-foreground transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      </div>
      {hint && <p className="mt-1.5 px-1 text-xs leading-relaxed text-ivory/65">{hint}</p>}
    </div>
  );
}

/* ---------- Snowfall ---------- */
type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; alpha: number };

export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const make = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -8,
        r: 0.7 + depth * 2.3,
        vy: 15 + depth * 36,
        sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + depth * 0.6,
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(130, Math.round((width * height) / (width < 768 ? 15000 : 10500)));
      flakes = Array.from({ length: count }, () => make(true));
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#fff";
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!f) continue;
        f.y += f.vy * dt;
        f.phase += dt * 0.7;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y > height + 8) flakes[i] = make(false);
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 size-full" />;
}

/* ---------- Music ---------- */
type MusicState = {
  playing: boolean;
  muted: boolean;
  started: boolean;
  toggle: () => void;
  toggleMute: () => void;
};

const MusicContext = createContext<MusicState | null>(null);
const PLAY_KEY = "everpine:music";
const MUTE_KEY = "everpine:music-muted";

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio("/media/winter-night-loop.mp3");
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.5;
      audio.addEventListener("play", () => setPlaying(true));
      audio.addEventListener("pause", () => setPlaying(false));
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const play = useCallback(async () => {
    const audio = getAudio();
    try {
      await audio.play();
      setStarted(true);
      sessionStorage.setItem(PLAY_KEY, "on");
    } catch {
      setPlaying(false);
    }
  }, [getAudio]);

  const toggle = useCallback(() => {
    const audio = getAudio();
    if (audio.paused) {
      void play();
    } else {
      audio.pause();
      sessionStorage.setItem(PLAY_KEY, "off");
    }
  }, [getAudio, play]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      getAudio().muted = next;
      sessionStorage.setItem(MUTE_KEY, next ? "1" : "0");
      return next;
    });
  }, [getAudio]);

  useEffect(() => {
    if (sessionStorage.getItem(MUTE_KEY) === "1") {
      setMuted(true);
      getAudio().muted = true;
    }
    if (sessionStorage.getItem(PLAY_KEY) !== "on") return;
    setStarted(true);
    const resume = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("[data-music-control]")) return;
      void play();
    };
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
  }, [getAudio, play]);

  useEffect(() => () => audioRef.current?.pause(), []);

  const value = useMemo(
    () => ({ playing, muted, started, toggle, toggleMute }),
    [playing, muted, started, toggle, toggleMute],
  );
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function MusicControl() {
  const ctx = useContext(MusicContext);
  if (!ctx) return null;
  const { playing, muted, started, toggle, toggleMute } = ctx;
  const live = playing && !muted;

  return (
    <div
      data-music-control
      className="glass fixed right-4 bottom-20 z-50 flex items-center gap-1 rounded-full p-1 shadow-(--shadow-deep) sm:right-6 sm:bottom-20"
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause music" : "Play Christmas music"}
        aria-pressed={playing}
        className="group flex h-10 cursor-pointer items-center gap-2.5 rounded-full pr-3.5 pl-1 text-sm text-ivory transition-colors hover:bg-gold/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
      >
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full bg-(image:--gradient-gold) text-primary-foreground transition-transform group-hover:scale-105",
            !started && "animate-ring",
          )}
        >
          {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 translate-x-px fill-current" />}
        </span>
        {started ? (
          <span className="flex h-3.5 items-end gap-[2.5px]" aria-hidden="true">
            {[0.9, 0.6, 1.1, 0.75].map((duration, i) => (
              <span
                key={i}
                className={cn("w-[3px] rounded-full bg-gold", live ? "animate-eq h-full" : "h-1")}
                style={{ "--eq-duration": `${duration}s`, "--eq-delay": `${-i * 0.23}s` } as CSSProperties}
              />
            ))}
          </span>
        ) : (
          <span className="text-xs font-medium tracking-wide whitespace-nowrap text-ivory">
            Music ♫
          </span>
        )}
      </button>
      {started && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Unmute music" : "Mute music"}
          aria-pressed={muted}
          className="grid size-10 cursor-pointer place-items-center rounded-full text-gold transition-colors hover:bg-gold/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      )}
    </div>
  );
}
