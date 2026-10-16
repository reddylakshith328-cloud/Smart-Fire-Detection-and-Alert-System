import { useEffect, useRef, useState } from "react";
import { Cpu } from "lucide-react";

const LINES = [
  "IGNITION // SMART FIRE DETECTION — SYSTEM BOOT",
  "STM32 core .................... online",
  "GPIO configuration ............ ok",
  "ADC channels .................. armed",
  "Sensor bus .................... streaming",
  "Alert outputs ................. ready",
  "Telemetry ...................... active",
];

/**
 * Short, skippable initialization animation. Reduced-motion users are taken
 * straight to the content. Never blocks access for long.
 */
export function BootSequence({ onDone }: { onDone: () => void }) {
  const reduced =
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const [step, setStep] = useState(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (reduced) {
      onDoneRef.current();
      return;
    }
    if (step >= LINES.length) {
      const t = window.setTimeout(() => onDoneRef.current(), 620);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(
      () => setStep((s) => s + 1),
      step === 0 ? 380 : 235,
    );
    return () => window.clearTimeout(t);
  }, [step, reduced]);

  const progress = Math.min(100, Math.round((step / LINES.length) * 100));

  return (
    <div
      role="dialog"
      aria-label="System boot sequence"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink px-6"
    >
      <div className="grid-floor pointer-events-none absolute inset-0 opacity-60" />
      <div className="vignette pointer-events-none absolute inset-0" />

      <div className="mono relative w-full max-w-lg">
        <div className="mb-6 flex items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-signal/40 bg-signal/10 text-signal">
            <Cpu className="h-5 w-5" />
            <span className="pulse-ring absolute inset-0 rounded-lg border border-signal/40" />
          </span>
          <div>
            <p className="text-sm font-bold tracking-[0.3em] text-silver">
              IGNITION
            </p>
            <p className="text-[0.65rem] tracking-[0.2em] text-steel uppercase">
              Smart Fire Detection &amp; Alert System
            </p>
          </div>
        </div>

        <div className="min-h-[9.5rem] space-y-1.5 rounded-xl border border-line bg-navy/60 p-4">
          {LINES.slice(0, step).map((line, i) => (
            <p
              key={line}
              className="rise-in flex items-center gap-2 text-xs text-steel"
              style={{ animationDelay: `${i * 20}ms` }}
            >
              <span className="text-ok">›</span>
              {line}
            </p>
          ))}
          {step < LINES.length && (
            <span className="inline-block h-3.5 w-2 animate-pulse bg-signal align-middle" />
          )}
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-[0.65rem] tracking-[0.2em] text-steel uppercase">
            <span>Initializing</span>
            <span className="mono text-signal">{progress}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-gradient-to-r from-signal-dim to-signal transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDoneRef.current()}
          className="mt-6 text-xs tracking-[0.2em] text-steel uppercase underline decoration-line2 underline-offset-4 transition-colors hover:text-signal"
        >
          Skip intro →
        </button>
      </div>
    </div>
  );
}
