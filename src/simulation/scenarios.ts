import { classify, deriveOutputs } from "./decision";
import type {
  DecisionPolicy,
  ScenarioResult,
  SensorReading,
  SystemState,
  Thresholds,
} from "./types";

export interface ScenarioDef {
  id: string;
  name: string;
  goal: string;
  /** Final readings applied when the scenario runs. */
  inputs: SensorReading;
  /** IoT connectivity assumed while the scenario runs. */
  iotConnected: boolean;
  expectedState: SystemState;
  expectedLed: "green" | "amber" | "red";
  /** For FIRE scenarios, the local buzzer must be CONTINUOUS. */
  expectContinuousBuzzer?: boolean;
  /** A simulated notification should be produced (requires FIRE + IoT on). */
  expectNotification?: boolean;
  explanation: string;
  assumptions: string;
}

/**
 * Planned test cases for the demonstration. Each scenario is executable and
 * its pass/fail is computed against the SAME pure decision logic that drives
 * the live simulation, so results reflect the software simulation only — not
 * completed physical hardware validation.
 */
export const SCENARIOS: ScenarioDef[] = [
  {
    id: "normal",
    name: "Normal Environment",
    goal: "Confirm NORMAL classification and quiet outputs in safe conditions.",
    inputs: { temperature: 24, smoke: 4 },
    iotConnected: true,
    expectedState: "NORMAL",
    expectedLed: "green",
    expectNotification: false,
    explanation:
      "Both readings sit below every warning threshold, so the controller keeps the green indicator lit, the buzzer off and continues monitoring.",
    assumptions: "Uses the current demonstration thresholds (defaults: 50/80 °C, 40/75 %).",
  },
  {
    id: "rising-temp",
    name: "Increasing Temperature",
    goal: "Confirm WARNING is raised when only temperature is elevated.",
    inputs: { temperature: 66, smoke: 6 },
    iotConnected: true,
    expectedState: "WARNING",
    expectedLed: "amber",
    expectNotification: false,
    explanation:
      "Temperature crosses the warning threshold while smoke stays low. The amber indicator lights and monitoring continues; no critical notification is emitted.",
    assumptions: "Warning-buzzer indication follows the settings panel; FIRE is not declared below critical.",
  },
  {
    id: "rising-smoke",
    name: "Increasing Smoke / Gas",
    goal: "Confirm WARNING is raised when only smoke/gas is elevated.",
    inputs: { temperature: 28, smoke: 64 },
    iotConnected: true,
    expectedState: "WARNING",
    expectedLed: "amber",
    expectNotification: false,
    explanation:
      "Smoke/gas crosses the warning threshold at normal temperature. Amber indication activates without declaring FIRE.",
    assumptions: "Uses the current demonstration thresholds.",
  },
  {
    id: "combined-danger",
    name: "Combined Dangerous Conditions",
    goal: "Confirm FIRE, red LED and continuous buzzer under critical inputs.",
    inputs: { temperature: 96, smoke: 90 },
    iotConnected: false,
    expectedState: "FIRE",
    expectedLed: "red",
    expectContinuousBuzzer: true,
    expectNotification: false,
    explanation:
      "Both inputs exceed their critical thresholds. The controller declares FIRE, lights the red fire LED and drives the buzzer continuously on the local path.",
    assumptions: "Local alert path is independent of IoT connectivity.",
  },
  {
    id: "iot-enabled",
    name: "IoT Notification Enabled",
    goal: "Confirm a simulated notification is produced when connected.",
    inputs: { temperature: 96, smoke: 90 },
    iotConnected: true,
    expectedState: "FIRE",
    expectedLed: "red",
    expectContinuousBuzzer: true,
    expectNotification: true,
    explanation:
      "With connectivity enabled, the FIRE event is also written to the simulated notification feed as a SIMULATED delivery alongside the local alarm.",
    assumptions: "Notification is simulated — no real SMS, email or push message is transmitted.",
  },
  {
    id: "iot-disabled",
    name: "IoT Notification Disabled",
    goal: "Confirm local alarms still fire when connectivity is off.",
    inputs: { temperature: 96, smoke: 90 },
    iotConnected: false,
    expectedState: "FIRE",
    expectedLed: "red",
    expectContinuousBuzzer: true,
    expectNotification: false,
    explanation:
      "Connectivity is disabled, so no remote notification is produced — yet the local buzzer and fire LED still activate. This demonstrates the independent local alert path.",
    assumptions: "Notification state reports DISABLED while local outputs remain active.",
  },
  {
    id: "recovery",
    name: "Continuous Monitoring & Recovery",
    goal: "Confirm the system returns to NORMAL after conditions clear.",
    inputs: { temperature: 24, smoke: 4 },
    iotConnected: true,
    expectedState: "NORMAL",
    expectedLed: "green",
    expectNotification: false,
    explanation:
      "Starting from an alarmed condition, easing both readings back to normal returns the controller to NORMAL with the green indicator and buzzer off. Monitoring continues throughout.",
    assumptions: "Recovery is driven by the easing preset; final classification is evaluated at normal readings.",
  },
];

export interface ScenarioCheck {
  scenario: ScenarioDef;
  actualState: SystemState;
  actualLed: "green" | "amber" | "red";
  actualBuzzer: string;
  notificationProduced: boolean;
  passed: boolean;
  summary: string;
  failedChecks: string[];
}

/** Pure evaluation of a scenario against the shared decision logic. */
export function checkScenario(
  scenario: ScenarioDef,
  thresholds: Thresholds,
  policy: DecisionPolicy,
): ScenarioCheck {
  const decision = classify(
    scenario.inputs.temperature,
    scenario.inputs.smoke,
    thresholds,
    policy,
  );
  const outputs = deriveOutputs(decision.state, {
    warningBuzzer: true,
    iotConnected: scenario.iotConnected,
  });

  const actualLed = outputs.led.red
    ? "red"
    : outputs.led.amber
      ? "amber"
      : "green";
  const notificationProduced = outputs.iotNotification === "SENT";

  const failedChecks: string[] = [];
  if (decision.state !== scenario.expectedState) {
    failedChecks.push(
      `Expected state ${scenario.expectedState}, got ${decision.state}`,
    );
  }
  if (actualLed !== scenario.expectedLed) {
    failedChecks.push(
      `Expected ${scenario.expectedLed} LED, got ${actualLed} LED`,
    );
  }
  if (scenario.expectContinuousBuzzer && outputs.buzzer !== "CONTINUOUS") {
    failedChecks.push(
      `Expected CONTINUOUS buzzer, got ${outputs.buzzer}`,
    );
  }
  if (
    scenario.expectNotification !== undefined &&
    notificationProduced !== scenario.expectNotification
  ) {
    failedChecks.push(
      scenario.expectNotification
        ? "Expected a simulated notification, none was produced"
        : "Expected no simulated notification, one was produced",
    );
  }

  const passed = failedChecks.length === 0;
  const summary = passed
    ? `PASS — ${scenario.name} behaved as expected (${decision.state}).`
    : `FAIL — ${failedChecks.join("; ")}.`;

  return {
    scenario,
    actualState: decision.state,
    actualLed,
    actualBuzzer: outputs.buzzer,
    notificationProduced,
    passed,
    summary,
    failedChecks,
  };
}

export function toScenarioResult(check: ScenarioCheck, ranAt: number): ScenarioResult {
  return {
    id: check.scenario.id,
    name: check.scenario.name,
    passed: check.passed,
    ranAt,
    summary: check.summary,
  };
}
