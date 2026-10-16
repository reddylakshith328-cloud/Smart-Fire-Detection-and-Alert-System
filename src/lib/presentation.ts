import type { BuzzerState, IoTNotifState, LevelStatus, SystemState } from "@/simulation/types";

/** Tailwind text color for a system state. */
export function stateText(s: SystemState): string {
  return s === "FIRE"
    ? "text-alert"
    : s === "WARNING"
      ? "text-warn"
      : "text-ok";
}

/** Tailwind border color for a system state. */
export function stateBorder(s: SystemState): string {
  return s === "FIRE"
    ? "border-alert/60"
    : s === "WARNING"
      ? "border-warn/60"
      : "border-ok/50";
}

/** CSS color value for a system state (for SVG / inline styles). */
export function stateHex(s: SystemState): string {
  return s === "FIRE" ? "#ff4d4d" : s === "WARNING" ? "#f5a524" : "#35d399";
}

export function stateLabel(s: SystemState): string {
  return s === "FIRE" ? "FIRE" : s === "WARNING" ? "WARNING" : "NORMAL";
}

export function levelText(l: LevelStatus): string {
  return l === "critical" ? "text-alert" : l === "warning" ? "text-warn" : "text-ok";
}

export function levelLabel(l: LevelStatus): string {
  return l === "critical" ? "CRITICAL" : l === "warning" ? "WARNING" : "NORMAL";
}

export function levelHex(l: LevelStatus): string {
  return l === "critical" ? "#ff4d4d" : l === "warning" ? "#f5a524" : "#35d399";
}

export function buzzerLabel(b: BuzzerState): string {
  return b === "CONTINUOUS"
    ? "CONTINUOUS"
    : b === "INTERMITTENT"
      ? "INTERMITTENT"
      : "OFF";
}

export function buzzerHex(b: BuzzerState): string {
  return b === "CONTINUOUS" ? "#ff4d4d" : b === "INTERMITTENT" ? "#f5a524" : "#3a4a63";
}

export function notifLabel(n: IoTNotifState): string {
  return n === "SENT" ? "SIMULATED" : n === "DISABLED" ? "DISABLED" : "NONE";
}

export function notifHex(n: IoTNotifState): string {
  return n === "SENT" ? "#a78bfa" : n === "DISABLED" ? "#6b7a94" : "#3a4a63";
}

/** Format simulated elapsed seconds as mm:ss. */
export function formatSimTime(t: number): string {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
