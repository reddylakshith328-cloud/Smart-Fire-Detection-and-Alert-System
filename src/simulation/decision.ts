import type {
  DecisionPolicy,
  DecisionResult,
  LevelStatus,
  OutputState,
  RuleEvaluation,
  SystemState,
  Thresholds,
} from "./types";

/**
 * Pure, deterministic classification function for the IGNITION simulation.
 *
 * The same (temperature, smoke, thresholds, policy) input ALWAYS produces the
 * same classification. This mirrors the responsibility of the embedded
 * decision logic that would run on the STM32, but it is a demonstration
 * implementation — not the project's compiled firmware.
 *
 * State precedence is strictly enforced: FIRE > WARNING > NORMAL.
 */
export function classify(
  temperature: number,
  smoke: number,
  thresholds: Thresholds,
  policy: DecisionPolicy,
): DecisionResult {
  const isTempCritical = temperature >= thresholds.tempCritical;
  const isTempWarning = !isTempCritical && temperature >= thresholds.tempWarning;
  const isSmokeCritical = smoke >= thresholds.smokeCritical;
  const isSmokeWarning = !isSmokeCritical && smoke >= thresholds.smokeWarning;

  const tempStatus: LevelStatus = isTempCritical
    ? "critical"
    : isTempWarning
      ? "warning"
      : "normal";
  const smokeStatus: LevelStatus = isSmokeCritical
    ? "critical"
    : isSmokeWarning
      ? "warning"
      : "normal";

  const anyCritical = isTempCritical || isSmokeCritical;
  const bothCritical = isTempCritical && isSmokeCritical;
  const anyWarning = isTempWarning || isSmokeWarning;

  let state: SystemState;
  if (policy === "BOTH_CRITICAL") {
    // Combined-fire policy: require BOTH sensors critical for FIRE.
    // A single critical reading still raises a WARNING (not a FIRE).
    state = bothCritical
      ? "FIRE"
      : anyWarning || anyCritical
        ? "WARNING"
        : "NORMAL";
  } else {
    // Default policy: any single critical reading triggers FIRE.
    state = anyCritical ? "FIRE" : anyWarning ? "WARNING" : "NORMAL";
  }

  const rules: RuleEvaluation[] = [
    {
      id: "temp-warning",
      label: "Temperature ≥ warning threshold",
      detail: `${temperature.toFixed(1)} °C vs ${thresholds.tempWarning} °C`,
      outcome: temperature >= thresholds.tempWarning ? "pass" : "fail",
    },
    {
      id: "temp-critical",
      label: "Temperature ≥ critical threshold",
      detail: `${temperature.toFixed(1)} °C vs ${thresholds.tempCritical} °C`,
      outcome: isTempCritical ? "pass" : "fail",
    },
    {
      id: "smoke-warning",
      label: "Smoke/gas ≥ warning threshold",
      detail: `${smoke.toFixed(1)} % vs ${thresholds.smokeWarning} %`,
      outcome: smoke >= thresholds.smokeWarning ? "pass" : "fail",
    },
    {
      id: "smoke-critical",
      label: "Smoke/gas ≥ critical threshold",
      detail: `${smoke.toFixed(1)} % vs ${thresholds.smokeCritical} %`,
      outcome: isSmokeCritical ? "pass" : "fail",
    },
  ];

  const reason = buildReason({
    temperature,
    smoke,
    thresholds,
    policy,
    state,
    isTempCritical,
    isTempWarning,
    isSmokeCritical,
    isSmokeWarning,
    anyCritical,
  });

  return {
    state,
    reason,
    tempStatus,
    smokeStatus,
    inputs: { temperature, smoke },
    thresholds,
    policy,
    rules,
  };
}

interface ReasonInput {
  temperature: number;
  smoke: number;
  thresholds: Thresholds;
  policy: DecisionPolicy;
  state: SystemState;
  isTempCritical: boolean;
  isTempWarning: boolean;
  isSmokeCritical: boolean;
  isSmokeWarning: boolean;
  anyCritical: boolean;
}

function buildReason(i: ReasonInput): string {
  const { thresholds: th } = i;

  if (i.state === "NORMAL") {
    return "All simulated inputs are within the configured normal limits.";
  }

  if (i.state === "FIRE") {
    const causes: string[] = [];
    if (i.isTempCritical) {
      causes.push(
        `temperature ${i.temperature.toFixed(1)} °C ≥ critical ${th.tempCritical} °C`,
      );
    }
    if (i.isSmokeCritical) {
      causes.push(
        `smoke/gas ${i.smoke.toFixed(1)} % ≥ critical ${th.smokeCritical} %`,
      );
    }
    const joined = causes.join(" and ");
    return i.policy === "BOTH_CRITICAL"
      ? `FIRE: combined-critical policy satisfied — ${joined}.`
      : `FIRE: ${joined}.`;
  }

  // WARNING
  if (i.policy === "BOTH_CRITICAL" && i.anyCritical) {
    const single: string[] = [];
    if (i.isTempCritical) single.push("temperature");
    if (i.isSmokeCritical) single.push("smoke/gas");
    return `WARNING: ${single.join(
      " and ",
    )} exceeded the critical threshold, but the combined-fire policy requires both sensors to be critical before declaring FIRE.`;
  }

  const causes: string[] = [];
  if (i.isTempWarning) {
    causes.push(
      `temperature ${i.temperature.toFixed(1)} °C ≥ warning ${th.tempWarning} °C`,
    );
  }
  if (i.isSmokeWarning) {
    causes.push(
      `smoke/gas ${i.smoke.toFixed(1)} % ≥ warning ${th.smokeWarning} %`,
    );
  }
  return `WARNING: ${causes.join(" and ")}.`;
}

export interface OutputOptions {
  warningBuzzer: boolean;
  iotConnected: boolean;
}

/**
 * Maps a classification to simulated hardware outputs.
 * FIRE always activates the continuous buzzer and fire LED regardless of IoT
 * connectivity — the local alert path is independent of the optional remote
 * notification path.
 */
export function deriveOutputs(
  state: SystemState,
  opts: OutputOptions,
): OutputState {
  const led = { green: false, amber: false, red: false };
  let buzzer: OutputState["buzzer"] = "OFF";
  let iotNotification: OutputState["iotNotification"] = "NONE";

  if (state === "NORMAL") {
    led.green = true;
  } else if (state === "WARNING") {
    led.amber = true;
    buzzer = opts.warningBuzzer ? "INTERMITTENT" : "OFF";
  } else {
    led.red = true;
    buzzer = "CONTINUOUS";
    iotNotification = opts.iotConnected ? "SENT" : "DISABLED";
  }

  return { led, buzzer, iotNotification };
}
