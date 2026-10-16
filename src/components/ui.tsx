import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Info } from "lucide-react";
import { cn } from "@/utils/cn";

/** Page-width section wrapper with consistent vertical rhythm. */
export function Section({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "relative mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-24",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  align = "left",
}: {
  index?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <header
      className={cn(
        "mb-10 max-w-3xl",
        align === "center" && "mx-auto text-center",
      )}
    >
      {(eyebrow || index) && (
        <div
          className={cn(
            "mb-3 flex items-center gap-3",
            align === "center" && "justify-center",
          )}
        >
          {index && (
            <span className="mono text-xs font-semibold tracking-[0.3em] text-signal">
              {index}
            </span>
          )}
          {eyebrow && (
            <span className="text-xs font-medium tracking-[0.22em] text-steel uppercase">
              {eyebrow}
            </span>
          )}
          <span className="h-px flex-1 bg-gradient-to-r from-line2 to-transparent" />
        </div>
      )}
      <h2 className="text-balance text-3xl font-bold text-silver sm:text-4xl md:text-[2.6rem] md:leading-[1.1]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-balance text-[0.98rem] leading-relaxed text-steel">
          {description}
        </p>
      )}
    </header>
  );
}

export function Panel({
  className,
  children,
  as: Tag = "div",
}: {
  className?: string;
  children: ReactNode;
  as?: "div" | "section" | "article" | "aside";
}) {
  return <Tag className={cn("panel p-5", className)}>{children}</Tag>;
}

export function PanelTitle({
  icon,
  title,
  hint,
  right,
  className,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-signal">{icon}</span>}
        <h3 className="text-sm font-semibold tracking-wide text-silver uppercase">
          {title}
        </h3>
        {hint && <Hint text={hint} />}
      </div>
      {right}
    </div>
  );
}

/** Small label + value technical readout. */
export function Readout({
  label,
  value,
  unit,
  tone = "default",
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  tone?: "default" | "signal" | "warn" | "alert" | "ok" | "cloud";
  className?: string;
}) {
  const toneClass =
    tone === "signal"
      ? "text-signal"
      : tone === "warn"
        ? "text-warn"
        : tone === "alert"
          ? "text-alert"
          : tone === "ok"
            ? "text-ok"
            : tone === "cloud"
              ? "text-cloud"
              : "text-silver";
  return (
    <div className={cn("flex flex-col", className)}>
      <span className="text-[0.65rem] tracking-[0.18em] text-steel uppercase">
        {label}
      </span>
      <span className={cn("mono text-lg font-semibold", toneClass)}>
        {value}
        {unit && <span className="ml-1 text-xs text-steel">{unit}</span>}
      </span>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "signal" | "warn" | "alert" | "ok" | "cloud";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "border-line2 text-steel",
    signal: "border-signal/40 text-signal bg-signal/5",
    warn: "border-warn/40 text-warn bg-warn/5",
    alert: "border-alert/40 text-alert bg-alert/5",
    ok: "border-ok/40 text-ok bg-ok/5",
    cloud: "border-cloud/40 text-cloud bg-cloud/5",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Accessible switch. */
export function Toggle({
  checked,
  onChange,
  label,
  hint,
  disabled,
  tone = "signal",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
  tone?: "signal" | "cloud";
}) {
  const on = tone === "cloud" ? "bg-cloud" : "bg-signal";
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 select-none">
      <span className="flex items-center gap-1.5 text-sm text-silver">
        {label}
        {hint && <Hint text={hint} />}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
          checked ? cn(on, "border-transparent") : "border-line2 bg-navy2",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0",
          )}
          style={{ height: 18, width: 18 }}
        />
      </button>
    </label>
  );
}

/** Hover / focus tooltip for technical terminology. */
export function Hint({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex">
      <Info
        className="h-3.5 w-3.5 text-steel transition-colors group-hover:text-signal"
        aria-hidden
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-lg border border-line2 bg-navy px-3 py-2 text-xs leading-relaxed text-silver opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

/** Collapsible panel with an animated chevron. */
export function Disclosure({
  title,
  children,
  defaultOpen = false,
  right,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  right?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="rounded-xl border border-line bg-navy/40">
      <div className="flex items-center justify-between gap-3 pr-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex flex-1 items-center gap-2 px-4 py-3 text-left text-sm font-medium text-silver"
        >
          <ChevronDown
            className={cn(
              "h-4 w-4 text-signal transition-transform duration-200",
              open && "rotate-180",
            )}
            aria-hidden
          />
          {title}
        </button>
        {right}
      </div>
      <div id={id} hidden={!open} className="px-4 pb-4">
        {children}
      </div>
    </div>
  );
}

/** Inline simulation disclaimer used across sections. */
export function SimNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-signal/20 bg-signal/[0.04] px-4 py-3 text-xs leading-relaxed text-steel">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden />
      <span>{children}</span>
    </div>
  );
}
