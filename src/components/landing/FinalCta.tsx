import { Link } from "@tanstack/react-router";
import { ArrowRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CREATOR_GITHUB, CREATOR_NAME } from "@/lib/tree-options";
import { Logo, Reveal, Sparkle } from "@/components/landing/shared";

const closing = { url: "/media/bg-snowy-village.jpg" };

export function FinalCta() {
  return (
    <section className="relative isolate overflow-hidden">
      <img
        src={closing.url}
        alt=""
        width={1344}
        height={756}
        loading="lazy"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-background via-forest/55 to-forest/88" />
      <div className="animate-glow absolute top-1/2 left-1/2 -z-10 size-[40rem] max-w-none -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-[120px]" />

      <div className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-44">
        <Reveal>
          <Sparkle className="mx-auto size-5" />
          <h2 className="font-display mt-6 text-4xl leading-none text-balance text-ivory sm:text-7xl">
            Bring a little more magic to <em className="text-gold-gradient italic">Christmas.</em>
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-ivory/85">
            Create your tree, invite your favourite people, and make memories together.
          </p>
        </Reveal>
        <Reveal delay={300}>
          <Button asChild variant="gold" size="xl" className="mt-10">
            <Link to="/create">
              Start Your Christmas Tree <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative border-t border-border bg-forest">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-10 pb-24 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10 md:py-14 md:pb-28 lg:px-8">
        <div className="max-md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A Christmas tree for the people who matter most — decorated together, one wish at a time.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="lp-eyebrow text-[0.65rem]">Explore</p>
          <ul className="mt-4 space-y-3 text-ivory/80">
            <li><Link to="/" hash="top" className="transition-colors hover:text-gold">Home</Link></li>
            <li><Link to="/" hash="how-it-works" className="transition-colors hover:text-gold">How It Works</Link></li>
            <li><Link to="/" hash="features" className="transition-colors hover:text-gold">Features</Link></li>
          </ul>
        </nav>
        <div className="text-sm">
          <p className="lp-eyebrow text-[0.65rem]">Begin</p>
          <ul className="mt-4 space-y-3 text-ivory/80">
            <li><Link to="/create" className="transition-colors hover:text-gold">Create Your Tree</Link></li>
          </ul>
        </div>
      </div>
      <div className="hairline" />
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-6 py-6 text-center text-xs tracking-wide text-muted-foreground">
        <p>© {new Date().getFullYear()} Everpine. Made with warmth for the season.</p>
        <a
          href={CREATOR_GITHUB}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-gold"
        >
          <Github className="size-3.5" />
          Built by {CREATOR_NAME}
        </a>
      </div>
    </footer>
  );
}
