import type { SensorReading } from "./types";

export interface Preset {
  id: string;
  name: string;
  blurb: string;
  /** target readings the simulation eases toward (or snaps to). */
  target: SensorReading;
  /** starting readings used when behaviour === "animate". */
  start?: SensorReading;
  behaviour: "instant" | "animate";
  /** fraction moved toward target per tick when animating (0..1). */
  rate?: number;
  tag: "SAFE" | "WATCH" | "CRITICAL" | "RECOVERY" | "CUSTOM";
}

/**
 * One-click demonstration scenarios. Values are chosen to be consistent with
 * the DEFAULT_THRESHOLDS (temp warn 50 / crit 80, smoke warn 40 / crit 75) so
 * that each preset reliably demonstrates a specific system state.
 */
export const PRESETS: Preset[] = [
  {
    id: "safe-room",
    name: "Safe Room",
    blurb: "Nominal indoor conditions. Expect NORMAL monitoring.",
    target: { temperature: 24, smoke: 4 },
    behaviour: "instant",
    tag: "SAFE",
  },
  {
    id: "rising-heat",
    name: "Rising Heat",
    blurb: "Temperature climbs while smoke stays low. Crosses WARNING.",
    target: { temperature: 68, smoke: 8 },
    start: { temperature: 24, smoke: 5 },
    behaviour: "animate",
    rate: 0.14,
    tag: "WATCH",
  },
  {
    id: "smoke-detected",
    name: "Smoke Detected",
    blurb: "Smoke/gas rises at normal temperature. Crosses WARNING.",
    target: { temperature: 30, smoke: 66 },
    start: { temperature: 26, smoke: 6 },
    behaviour: "animate",
    rate: 0.16,
    tag: "WATCH",
  },
  {
    id: "critical-heat",
    name: "Critical Heat",
    blurb: "Temperature exceeds the critical threshold. Declares FIRE.",
    target: { temperature: 96, smoke: 12 },
    behaviour: "instant",
    tag: "CRITICAL",
  },
  {
    id: "heavy-smoke",
    name: "Heavy Smoke",
    blurb: "Smoke/gas exceeds the critical threshold. Declares FIRE.",
    target: { temperature: 34, smoke: 90 },
    behaviour: "instant",
    tag: "CRITICAL",
  },
  {
    id: "combined-danger",
    name: "Combined Danger",
    blurb: "Both inputs critical simultaneously. Strongest FIRE signal.",
    target: { temperature: 98, smoke: 92 },
    behaviour: "instant",
    tag: "CRITICAL",
  },
  {
    id: "recovery",
    name: "Cooling & Recovery",
    blurb: "Conditions ease back to normal. Watch the system recover.",
    target: { temperature: 24, smoke: 4 },
    start: { temperature: 86, smoke: 62 },
    behaviour: "animate",
    rate: 0.12,
    tag: "RECOVERY",
  },
];

export const CUSTOM_PRESET_ID = "custom";

export function getPreset(id: string | null): Preset | null {
  if (!id) return null;
  return PRESETS.find((p) => p.id === id) ?? null;
}
