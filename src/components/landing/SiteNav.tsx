import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/landing/shared";

const LINKS = [
  { label: "Home", hash: "top" },
  { label: "How It Works", hash: "how-it-works" },
  { label: "Features", hash: "features" },
] as const;

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto max-w-6xl rounded-3xl border border-transparent px-4 transition-all duration-500 sm:px-6",
          scrolled || open ? "lp-glass shadow-(--shadow-deep)" : "bg-transparent",
        )}
      >
        <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" hash="top" aria-label="Everpine home" className="justify-self-start">
            <Logo />
          </Link>
          <ul className="hidden items-center gap-9 md:flex">
            {LINKS.map((l) => (
              <li key={l.hash}>
                <Link
                  to="/"
                  hash={l.hash}
                  className="relative text-sm tracking-wide text-ivory/80 transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:text-ivory hover:after:scale-x-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 justify-self-end">
            <Button asChild variant="gold" className="hidden h-10 px-5 sm:inline-flex">
              <Link to="/create">Create Your Tree</Link>
            </Button>
            <button
              type="button"
              className="grid size-11 cursor-pointer place-items-center rounded-full text-ivory transition-colors hover:bg-gold/10 md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="animate-step border-t border-border pt-2 pb-5 md:hidden">
            <ul>
              {LINKS.map((l) => (
                <li key={l.hash}>
                  <Link
                    to="/"
                    hash={l.hash}
                    onClick={() => setOpen(false)}
                    className="font-display block py-3 text-3xl text-ivory"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild variant="gold" size="xl" className="mt-3 w-full">
              <Link to="/create">Create Your Tree</Link>
            </Button>
          </div>
        )}
      </nav>
    </header>
  );
}
