import { useEffect, useState } from "react";
import { Cpu, Menu, X } from "lucide-react";
import { SECTIONS } from "@/content/sections";
import { cn } from "@/utils/cn";

function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.2, 0.5, 1] },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);
  return active;
}

export function Nav() {
  const ids = SECTIONS.map((s) => s.id);
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "border-b border-line bg-ink/85 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#overview" className="flex items-center gap-2.5 text-silver">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-signal/40 bg-signal/10 text-signal">
            <Cpu className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold tracking-[0.25em]">IGNITION</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium tracking-wide transition-colors",
                active === s.id ? "bg-signal/10 text-signal" : "text-steel hover:text-silver",
              )}
            >
              {s.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#simulation"
            className="hidden rounded-lg border border-signal/40 bg-signal/10 px-3.5 py-1.5 text-xs font-semibold text-signal transition-colors hover:bg-signal/20 sm:inline-block"
          >
            Live Simulation
          </a>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line2 text-steel lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="rise-in border-t border-line bg-ink/95 backdrop-blur-md lg:hidden">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 py-3 sm:px-6">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active === s.id ? "bg-signal/10 text-signal" : "text-steel hover:text-silver",
                )}
              >
                <span className="mono mr-2 text-[0.65rem] text-steel">{s.index}</span>
                {s.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
