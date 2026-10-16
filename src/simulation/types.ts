/**
 * IGNITION — typed state model for the smart fire detection simulation.
 *
 * All values here describe a SOFTWARE SIMULATION of an STM32-based fire
 * detection concept. Nothing in this model represents verified electrical
 * measurements from physical hardware.
 */

export type SystemState = "NORMAL" | "WARNING" | "FIRE";

export type DecisionPolicy =
  /** FIRE when any single sensor reaches its critical threshold. */
  | "EITHER_CRITICAL"
  /** FIRE only when both sensors are simultaneously critical (conservative). */
  | "BOTH_CRITICAL";

export type LevelStatus = "normal" | "warning" | "critical";

export type BuzzerState = "OFF" | "INTERMITTENT" | "CONTINUOUS";

export type IoTNotifState = "NONE" | "SENT" | "DISABLED";

export interface Thresholds {
  /** °C — illustrative warning threshold (NOT calibrated). */
  tempWarning: number;
  /** °C — illustrative critical threshold (NOT calibrated). */
  tempCritical: number;
  /** % — illustrative smoke/gas warning threshold (NOT calibrated). */
  smokeWarning: number;
  /** % — illustrative smoke/gas critical threshold (NOT calibrated). */
  smokeCritical: number;
}

export interface SensorReading {
  /** °C, simulation range 0–120. */
  temperature: number;
  /** normalized %, simulation range 0–100. */
  smoke: number;
}

export interface RuleEvaluation {
  id: string;
  label: string;
  detail: string;
  outcome: "pass" | "fail" | "info";
}

export interface DecisionResult {
  state: SystemState;
  reason: string;
  tempStatus: LevelStatus;
  smokeStatus: LevelStatus;
  inputs: SensorReading;
  thresholds: Thresholds;
  policy: DecisionPolicy;
  rules: RuleEvaluation[];
}

export interface OutputState {
  led: { green: boolean; amber: boolean; red: boolean };
  buzzer: BuzzerState;
  iotNotification: IoTNotifState;
}

export type EventType =
  | "STATE_CHANGE"
  | "OUTPUT"
  | "IOT"
  | "SYSTEM"
  | "SCENARIO"
  | "THRESHOLD";

export interface EventLogEntry {
  id: string;
  /** simulated elapsed seconds since reset. */
  t: number;
  type: EventType;
  message: string;
  state?: SystemState;
}

export interface Notification {
  id: string;
  t: number;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  /** Always "SIMULATED" — no real message is ever transmitted. */
  delivery: "SIMULATED";
}

export interface HistorySample {
  t: number;
  temperature: number;
  smoke: number;
  state: SystemState;
}

export type SimMode = "MANUAL" | "PRESET";

export interface ScenarioResult {
  id: string;
  name: string;
  passed: boolean;
  ranAt: number;
  summary: string;
}

export interface SimulationState {
  running: boolean;
  simTime: number;
  tickCount: number;
  sensors: SensorReading;
  mode: SimMode;
  activePresetId: string | null;
  thresholds: Thresholds;
  policy: DecisionPolicy;
  warningBuzzer: boolean;
  iot: { connected: boolean; deviceId: string };
  soundEnabled: boolean;
  decision: DecisionResult;
  outputs: OutputState;
  history: HistorySample[];
  events: EventLogEntry[];
  notifications: Notification[];
  scenarioResults: Record<string, ScenarioResult>;
  /** monotonically increasing id source for events/notifications. */
  seq: number;
}
