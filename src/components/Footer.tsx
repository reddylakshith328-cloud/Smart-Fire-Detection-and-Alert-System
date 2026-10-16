import { Cpu } from "lucide-react";
import { SECTIONS } from "@/content/sections";

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-navy/40">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <div className="mb-3 flex items-center gap-2.5 text-silver">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-signal/40 bg-signal/10 text-signal">
                <Cpu className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold tracking-[0.25em]">IGNITION</span>
            </div>
            <p className="text-xs leading-relaxed text-steel">
              Smart Fire Detection &amp; Alert System Using STM32 — an interactive academic
              demonstration. Built with React, TypeScript and Tailwind CSS.
            </p>
          </div>

          <div>
            <p className="mb-3 text-[0.65rem] tracking-[0.2em] text-steel uppercase">Sections</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-xs text-steel transition-colors hover:text-signal">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-[0.7rem] leading-relaxed text-steel sm:flex-row sm:items-center sm:justify-between">
          <p>
            This is a <strong className="text-silver">software simulation</strong> — not a certified
            life-safety product. No physical hardware is connected and no real notifications are sent.
          </p>
          <p className="mono shrink-0">STM32 · Embedded C · STM32CubeIDE · HAL · ADC</p>
        </div>
      </div>
    </footer>
  );
}
