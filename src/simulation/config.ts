import type { SensorReading, Thresholds } from "./types";

/** Simulation range for the temperature input (°C). */
export const TEMP_RANGE = { min: 0, max: 120 } as const;
/** Simulation range for the normalized smoke/gas input (%). */
export const SMOKE_RANGE = { min: 0, max: 100 } as const;

/**
 * Demonstration default thresholds.
 * These are ILLUSTRATIVE values for the website simulation and are
 * explicitly NOT calibrated or validated for real-world fire safety.
 */
export const DEFAULT_THRESHOLDS: Thresholds = {
  tempWarning: 50,
  tempCritical: 80,
  smokeWarning: 40,
  smokeCritical: 75,
};

export const DEFAULT_POLICY = "EITHER_CRITICAL" as const;

/** Wall-clock interval between simulation ticks. */
export const TICK_MS = 500;
/** Simulated seconds advanced per tick. */
export const TICK_SECONDS = 1;
/** Maximum retained history samples (bounded to avoid unbounded growth). */
export const HISTORY_LIMIT = 140;
/** Maximum retained general event-log entries. */
export const EVENT_LIMIT = 140;
/** Maximum retained IoT notification entries. */
export const NOTIFICATION_LIMIT = 60;

/** Initial (reset) sensor readings — a safe room. */
export const INITIAL_SENSORS: SensorReading = { temperature: 24, smoke: 4 };

/** Identifier for the simulated device unit (not a real cloud device). */
export const DEVICE_ID = "IGNITION-SIM-UNIT-01";
