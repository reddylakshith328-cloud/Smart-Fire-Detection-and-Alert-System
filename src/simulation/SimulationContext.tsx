import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import {
  DEFAULT_POLICY,
  DEFAULT_THRESHOLDS,
  DEVICE_ID,
  EVENT_LIMIT,
  HISTORY_LIMIT,
  INITIAL_SENSORS,
  NOTIFICATION_LIMIT,
  SMOKE_RANGE,
  TEMP_RANGE,
  TICK_SECONDS,
} from "./config";
import { classify, deriveOutputs } from "./decision";
import { getPreset } from "./presets";
import type {
  DecisionPolicy,
  EventLogEntry,
  EventType,
  Notification,
  OutputState,
  ScenarioResult,
  SensorReading,
  SimulationState,
  SystemState,
  Thresholds,
} from "./types";

/* ------------------------------------------------------------------ */
/* Pure reducer                                                        */
/* ------------------------------------------------------------------ */

type Action =
  | { type: "TICK" }
  | { type: "STEP" }
  | { type: "SET_SENSOR"; key: keyof SensorReading; value: number }
  | { type: "APPLY_PRESET"; presetId: string }
  | { type: "SET_THRESHOLD"; key: keyof Thresholds; value: number }
  | { type: "SET_POLICY"; policy: DecisionPolicy }
  | { type: "TOGGLE_WARNING_BUZZER" }
  | { type: "TOGGLE_IOT" }
  | { type: "TOGGLE_SOUND" }
  | { type: "SET_RUNNING"; running: boolean }
  | { type: "RESET" }
  | { type: "CLEAR_HISTORY" }
  | { type: "RECORD_SCENARIO"; result: ScenarioResult };

const STORAGE_KEY = "ignition.config.v1";

interface PersistedConfig {
  thresholds: Thresholds;
  policy: DecisionPolicy;
  warningBuzzer: boolean;
  soundEnabled: boolean;
}

function loadConfig(): Partial<PersistedConfig> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedConfig>;
    return {
      thresholds: parsed.thresholds,
      policy: parsed.policy,
      warningBuzzer: parsed.warningBuzzer,
      soundEnabled: parsed.soundEnabled,
    };
  } catch {
    return {};
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function ease(cur: number, target: number, rate: number, max: number): number {
  const next = cur + (target - cur) * rate;
  if (Math.abs(target - next) < 0.3) return round1(target);
  return round1(clamp(next, 0, max));
}

function describeOutputs(o: OutputState): string {
  const led = o.led.red ? "RED fire LED" : o.led.amber ? "AMBER LED" : "GREEN LED";
  return `Outputs updated — ${led} on, buzzer ${o.buzzer.toLowerCase()}.`;
}

function withEvent(
  state: SimulationState,
  type: EventType,
  message: string,
  st?: SystemState,
): SimulationState {
  const entry: EventLogEntry = {
    id: `evt-${state.seq}`,
    t: state.simTime,
    type,
    message,
    state: st,
  };
  return {
    ...state,
    seq: state.seq + 1,
    events: [entry, ...state.events].slice(0, EVENT_LIMIT),
  };
}

function withNotification(
  state: SimulationState,
  severity: Notification["severity"],
  title: string,
  message: string,
): SimulationState {
  const entry: Notification = {
    id: `ntf-${state.seq}`,
    t: state.simTime,
    severity,
    title,
    message,
    delivery: "SIMULATED",
  };
  return {
    ...state,
    seq: state.seq + 1,
    notifications: [entry, ...state.notifications].slice(0, NOTIFICATION_LIMIT),
  };
}

/**
 * Recompute decision + outputs from the current sensors and configuration.
 * Handles state-transition events and IoT notifications. Does NOT append a
 * telemetry history sample (used for pure configuration changes).
 */
function refresh(prev: SimulationState): SimulationState {
  const decision = classify(
    prev.sensors.temperature,
    prev.sensors.smoke,
    prev.thresholds,
    prev.policy,
  );
  const outputs = deriveOutputs(decision.state, {
    warningBuzzer: prev.warningBuzzer,
    iotConnected: prev.iot.connected,
  });

  let s: SimulationState = { ...prev, decision, outputs };
  const prevState = prev.decision.state;
  const nextState = decision.state;

  if (nextState !== prevState) {
    s = withEvent(
      s,
      "STATE_CHANGE",
      `State changed ${prevState} → ${nextState}. ${decision.reason}`,
      nextState,
    );
    s = withEvent(s, "OUTPUT", describeOutputs(outputs), nextState);
    if (nextState === "FIRE") {
      if (prev.iot.connected) {
        s = withNotification(s, "CRITICAL", "FIRE DETECTED", decision.reason);
        s = withEvent(
          s,
          "IOT",
          "Simulated notification dispatched (SIMULATED delivery).",
          nextState,
        );
      } else {
        s = withEvent(
          s,
          "IOT",
          "Local fire alert active — IoT notification disabled (offline).",
          nextState,
        );
      }
    } else if (prevState === "FIRE" && prev.iot.connected) {
      s = withNotification(
        s,
        "INFO",
        "Conditions Normalized",
        `System recovered to ${nextState}. ${decision.reason}`,
      );
    }
  }
  return s;
}

/** Like refresh() but also appends a bounded telemetry sample. */
function recompute(prev: SimulationState, sensors: SensorReading): SimulationState {
  const refreshed = refresh({ ...prev, sensors });
  const sample = {
    t: prev.simTime,
    temperature: sensors.temperature,
    smoke: sensors.smoke,
    state: refreshed.decision.state,
  };
  return {
    ...refreshed,
    history: [...refreshed.history, sample].slice(-HISTORY_LIMIT),
  };
}

function doTick(state: SimulationState): SimulationState {
  const newTime = round1(state.simTime + TICK_SECONDS);
  let sensors = state.sensors;

  if (state.mode === "PRESET" && state.activePresetId) {
    const preset = getPreset(state.activePresetId);
    if (preset && preset.behaviour === "animate") {
      const rate = preset.rate ?? 0.15;
      sensors = {
        temperature: ease(
          state.sensors.temperature,
          preset.target.temperature,
          rate,
          TEMP_RANGE.max,
        ),
        smoke: ease(
          state.sensors.smoke,
          preset.target.smoke,
          rate,
          SMOKE_RANGE.max,
        ),
      };
    }
  }

  return recompute(
    { ...state, simTime: newTime, tickCount: state.tickCount + 1 },
    sensors,
  );
}

function createInitialState(cfg: Partial<PersistedConfig>): SimulationState {
  const thresholds = cfg.thresholds ?? DEFAULT_THRESHOLDS;
  const policy = cfg.policy ?? DEFAULT_POLICY;
  const warningBuzzer = cfg.warningBuzzer ?? true;
  const soundEnabled = cfg.soundEnabled ?? false;
  const sensors: SensorReading = { ...INITIAL_SENSORS };
  const decision = classify(sensors.temperature, sensors.smoke, thresholds, policy);
  const outputs = deriveOutputs(decision.state, {
    warningBuzzer,
    iotConnected: false,
  });

  return {
    running: false,
    simTime: 0,
    tickCount: 0,
    sensors,
    mode: "MANUAL",
    activePresetId: null,
    thresholds,
    policy,
    warningBuzzer,
    iot: { connected: false, deviceId: DEVICE_ID },
    soundEnabled,
    decision,
    outputs,
    history: [
      { t: 0, temperature: sensors.temperature, smoke: sensors.smoke, state: decision.state },
    ],
    events: [
      {
        id: "evt-init",
        t: 0,
        type: "SYSTEM",
        message:
          "Simulation initialized — software simulation mode, no physical hardware connected.",
      },
    ],
    notifications: [],
    scenarioResults: {},
    seq: 1,
  };
}

function reducer(state: SimulationState, action: Action): SimulationState {
  switch (action.type) {
    case "TICK":
      return state.running ? doTick(state) : state;

    case "STEP":
      return doTick(state);

    case "SET_SENSOR": {
      const max = action.key === "temperature" ? TEMP_RANGE.max : SMOKE_RANGE.max;
      const min = action.key === "temperature" ? TEMP_RANGE.min : SMOKE_RANGE.min;
      const value = round1(clamp(action.value, min, max));
      const sensors = { ...state.sensors, [action.key]: value };
      return recompute(
        { ...state, mode: "MANUAL", activePresetId: null },
        sensors,
      );
    }

    case "APPLY_PRESET": {
      const preset = getPreset(action.presetId);
      if (!preset) return state;
      const sensors: SensorReading =
        preset.behaviour === "instant"
          ? { ...preset.target }
          : preset.start
            ? { ...preset.start }
            : state.sensors;
      return recompute(
        { ...state, mode: "PRESET", activePresetId: preset.id, running: true },
        sensors,
      );
    }

    case "SET_THRESHOLD": {
      const thresholds = { ...state.thresholds, [action.key]: action.value };
      const next = refresh({ ...state, thresholds });
      return withEvent(
        next,
        "THRESHOLD",
        `Threshold updated — ${action.key} = ${action.value}.`,
      );
    }

    case "SET_POLICY": {
      const next = refresh({ ...state, policy: action.policy });
      return withEvent(
        next,
        "SYSTEM",
        `Decision policy set to ${
          action.policy === "BOTH_CRITICAL" ? "combined-critical" : "either-critical"
        }.`,
      );
    }

    case "TOGGLE_WARNING_BUZZER": {
      const warningBuzzer = !state.warningBuzzer;
      const next = refresh({ ...state, warningBuzzer });
      return withEvent(
        next,
        "SYSTEM",
        `Warning buzzer indication ${warningBuzzer ? "enabled" : "disabled"}.`,
      );
    }

    case "TOGGLE_IOT": {
      const connected = !state.iot.connected;
      let next = refresh({ ...state, iot: { ...state.iot, connected } });
      next = withEvent(
        next,
        "IOT",
        connected
          ? "Connectivity enabled — simulated remote monitoring active."
          : "Connectivity disabled — operating on the local alert path only.",
      );
      // Enabling connectivity while already in FIRE emits the pending alert.
      if (connected && next.decision.state === "FIRE") {
        next = withNotification(next, "CRITICAL", "FIRE DETECTED", next.decision.reason);
      }
      return next;
    }

    case "TOGGLE_SOUND":
      return withEvent(
        { ...state, soundEnabled: !state.soundEnabled },
        "SYSTEM",
        `Alert tones ${!state.soundEnabled ? "enabled" : "muted"}.`,
      );

    case "SET_RUNNING": {
      if (state.running === action.running) return state;
      return withEvent(
        { ...state, running: action.running },
        "SYSTEM",
        action.running ? "Monitoring started." : "Monitoring paused.",
      );
    }

    case "RESET": {
      const fresh = createInitialState({
        thresholds: state.thresholds,
        policy: state.policy,
        warningBuzzer: state.warningBuzzer,
        soundEnabled: state.soundEnabled,
      });
      const resetEvent: EventLogEntry = {
        id: `evt-${fresh.seq}`,
        t: 0,
        type: "SYSTEM",
        message:
          "Simulation reset to initial state (Safe Room). Configuration preserved.",
      };
      return {
        ...fresh,
        scenarioResults: state.scenarioResults,
        events: [resetEvent, ...fresh.events].slice(0, EVENT_LIMIT),
        seq: fresh.seq + 1,
      };
    }

    case "CLEAR_HISTORY": {
      const next: SimulationState = { ...state, history: [] };
      return withEvent(next, "SYSTEM", "Telemetry chart cleared.");
    }

    case "RECORD_SCENARIO":
      return {
        ...state,
        scenarioResults: {
          ...state.scenarioResults,
          [action.result.id]: action.result,
        },
      };

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

export interface SimulationApi {
  setSensor: (key: keyof SensorReading, value: number) => void;
  applyPreset: (presetId: string) => void;
  setThreshold: (key: keyof Thresholds, value: number) => void;
  setPolicy: (policy: DecisionPolicy) => void;
  toggleWarningBuzzer: () => void;
  toggleIot: () => void;
  toggleSound: () => void;
  setRunning: (running: boolean) => void;
  step: () => void;
  reset: () => void;
  clearHistory: () => void;
  recordScenario: (result: ScenarioResult) => void;
  playTone: (kind: "warning" | "fire" | "test") => void;
  previewTone: () => void;
}

interface SimulationContextValue {
  state: SimulationState;
  api: SimulationApi;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState(loadConfig()),
  );

  // Persist user configuration (never connectivity) locally.
  useEffect(() => {
    try {
      const cfg: PersistedConfig = {
        thresholds: state.thresholds,
        policy: state.policy,
        warningBuzzer: state.warningBuzzer,
        soundEnabled: state.soundEnabled,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      /* ignore storage failures */
    }
  }, [state.thresholds, state.policy, state.warningBuzzer, state.soundEnabled]);

  // Simulation clock.
  useEffect(() => {
    if (!state.running) return;
    const id = window.setInterval(() => dispatch({ type: "TICK" }), 500);
    return () => window.clearInterval(id);
  }, [state.running]);

  // Audio (opt-in, user-initiated only — never autoplayed without a gesture).
  const audioRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(state.soundEnabled);
  soundRef.current = state.soundEnabled;
  const prevStateRef = useRef<SystemState>(state.decision.state);

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    if (audioRef.current && audioRef.current.state === "suspended") {
      void audioRef.current.resume();
    }
    return audioRef.current;
  }, []);

  const beep = useCallback(
    (freq: number, duration: number, type: OscillatorType, gain = 0.05) => {
      const ctx = ensureAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration + 0.02);
    },
    [ensureAudio],
  );

  const playTone = useCallback(
    (kind: "warning" | "fire" | "test") => {
      if (!soundRef.current) return;
      if (kind === "fire") {
        beep(880, 0.18, "square", 0.05);
        window.setTimeout(() => beep(660, 0.22, "square", 0.05), 200);
      } else if (kind === "warning") {
        beep(520, 0.12, "triangle", 0.04);
      } else {
        beep(700, 0.1, "sine", 0.05);
      }
    },
    [beep],
  );

  // Explicit, user-initiated preview — always audible (bypasses the mute).
  const previewTone = useCallback(() => {
    beep(700, 0.12, "sine", 0.05);
    window.setTimeout(() => beep(520, 0.1, "triangle", 0.04), 130);
  }, [beep]);

  // Opt-in alert tone on entering FIRE (sound must be enabled by the user).
  useEffect(() => {
    const cur = state.decision.state;
    const prev = prevStateRef.current;
    prevStateRef.current = cur;
    if (cur === "FIRE" && prev !== "FIRE" && soundRef.current) {
      playTone("fire");
    }
  }, [state.decision.state, playTone]);

  const api = useMemo<SimulationApi>(
    () => ({
      setSensor: (key, value) => dispatch({ type: "SET_SENSOR", key, value }),
      applyPreset: (presetId) => dispatch({ type: "APPLY_PRESET", presetId }),
      setThreshold: (key, value) =>
        dispatch({ type: "SET_THRESHOLD", key, value }),
      setPolicy: (policy) => dispatch({ type: "SET_POLICY", policy }),
      toggleWarningBuzzer: () => dispatch({ type: "TOGGLE_WARNING_BUZZER" }),
      toggleIot: () => dispatch({ type: "TOGGLE_IOT" }),
      toggleSound: () => dispatch({ type: "TOGGLE_SOUND" }),
      setRunning: (running) => dispatch({ type: "SET_RUNNING", running }),
      step: () => dispatch({ type: "STEP" }),
      reset: () => dispatch({ type: "RESET" }),
      clearHistory: () => dispatch({ type: "CLEAR_HISTORY" }),
      recordScenario: (result) => dispatch({ type: "RECORD_SCENARIO", result }),
      playTone,
      previewTone,
    }),
    [playTone, previewTone],
  );

  const value = useMemo(() => ({ state, api }), [state, api]);

  return (
    <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>
  );
}

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error("useSimulation must be used within a SimulationProvider");
  }
  return ctx;
}
