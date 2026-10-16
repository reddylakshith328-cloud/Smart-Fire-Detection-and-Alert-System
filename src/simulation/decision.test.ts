import { describe, expect, it } from "vitest";
import { classify, deriveOutputs } from "./decision";
import { DEFAULT_THRESHOLDS } from "./config";
import { SCENARIOS, checkScenario } from "./scenarios";
import type { DecisionPolicy } from "./types";

const TH = DEFAULT_THRESHOLDS; // warn 50 / crit 80 °C, warn 40 / crit 75 %

function run(
  temp: number,
  smoke: number,
  policy: DecisionPolicy = "EITHER_CRITICAL",
) {
  return classify(temp, smoke, TH, policy);
}

describe("classify — NORMAL / WARNING / FIRE precedence", () => {
  it("classifies safe readings as NORMAL", () => {
    expect(run(24, 4).state).toBe("NORMAL");
    expect(run(49.9, 39.9).state).toBe("NORMAL");
  });

  it("classifies an elevated temperature as WARNING", () => {
    const d = run(60, 4);
    expect(d.state).toBe("WARNING");
    expect(d.tempStatus).toBe("warning");
    expect(d.smokeStatus).toBe("normal");
  });

  it("classifies an elevated smoke/gas level as WARNING", () => {
    const d = run(24, 55);
    expect(d.state).toBe("WARNING");
    expect(d.smokeStatus).toBe("warning");
  });

  it("declares FIRE when temperature alone is critical", () => {
    const d = run(85, 4);
    expect(d.state).toBe("FIRE");
    expect(d.tempStatus).toBe("critical");
  });

  it("declares FIRE when smoke/gas alone is critical", () => {
    const d = run(24, 80);
    expect(d.state).toBe("FIRE");
    expect(d.smokeStatus).toBe("critical");
  });

  it("enforces FIRE precedence over WARNING", () => {
    // temperature critical AND smoke warning → still FIRE, never WARNING.
    expect(run(85, 50).state).toBe("FIRE");
  });
});

describe("classify — threshold boundaries (>= semantics)", () => {
  it("treats exactly the warning threshold as WARNING", () => {
    expect(run(50, 0).state).toBe("WARNING");
    expect(run(0, 40).state).toBe("WARNING");
  });

  it("treats exactly the critical threshold as FIRE", () => {
    expect(run(80, 0).state).toBe("FIRE");
    expect(run(0, 75).state).toBe("FIRE");
  });

  it("treats just below the warning threshold as NORMAL", () => {
    expect(run(49.9, 0).state).toBe("NORMAL");
    expect(run(0, 39.9).state).toBe("NORMAL");
  });
});

describe("classify — decision policies", () => {
  it("EITHER_CRITICAL: a single critical reading is FIRE", () => {
    expect(run(85, 4, "EITHER_CRITICAL").state).toBe("FIRE");
    expect(run(24, 80, "EITHER_CRITICAL").state).toBe("FIRE");
  });

  it("BOTH_CRITICAL: a single critical reading is only WARNING", () => {
    const d = run(85, 4, "BOTH_CRITICAL");
    expect(d.state).toBe("WARNING");
    expect(d.reason.toLowerCase()).toContain("combined-fire policy");
  });

  it("BOTH_CRITICAL: both sensors critical is FIRE", () => {
    expect(run(85, 80, "BOTH_CRITICAL").state).toBe("FIRE");
  });

  it("BOTH_CRITICAL: warning-only readings stay WARNING", () => {
    expect(run(60, 4, "BOTH_CRITICAL").state).toBe("WARNING");
  });
});

describe("classify — determinism & explanations", () => {
  it("is deterministic for identical inputs", () => {
    const a = run(72, 61);
    const b = run(72, 61);
    expect(a).toEqual(b);
  });

  it("explains a FIRE classification with the offending threshold", () => {
    const d = run(90, 10);
    expect(d.state).toBe("FIRE");
    expect(d.reason).toContain("critical");
    expect(d.reason).toContain("80");
  });

  it("exposes the evaluated rules for the decision trace", () => {
    const d = run(85, 4);
    expect(d.rules).toHaveLength(4);
    expect(d.rules.find((r) => r.id === "temp-critical")?.outcome).toBe("pass");
    expect(d.rules.find((r) => r.id === "smoke-critical")?.outcome).toBe("fail");
  });
});

describe("deriveOutputs — simulated hardware outputs", () => {
  it("NORMAL → green LED, buzzer OFF, no notification", () => {
    const o = deriveOutputs("NORMAL", { warningBuzzer: true, iotConnected: true });
    expect(o.led).toEqual({ green: true, amber: false, red: false });
    expect(o.buzzer).toBe("OFF");
    expect(o.iotNotification).toBe("NONE");
  });

  it("WARNING → amber LED, intermittent buzzer when enabled", () => {
    const on = deriveOutputs("WARNING", { warningBuzzer: true, iotConnected: true });
    expect(on.led.amber).toBe(true);
    expect(on.buzzer).toBe("INTERMITTENT");

    const off = deriveOutputs("WARNING", { warningBuzzer: false, iotConnected: true });
    expect(off.buzzer).toBe("OFF");
  });

  it("FIRE → red LED and CONTINUOUS buzzer regardless of connectivity", () => {
    const connected = deriveOutputs("FIRE", { warningBuzzer: true, iotConnected: true });
    const offline = deriveOutputs("FIRE", { warningBuzzer: true, iotConnected: false });
    for (const o of [connected, offline]) {
      expect(o.led.red).toBe(true);
      expect(o.buzzer).toBe("CONTINUOUS");
    }
    // Local alert path is independent of the optional remote notification.
    expect(connected.iotNotification).toBe("SENT");
    expect(offline.iotNotification).toBe("DISABLED");
  });
});

describe("scenario checker — matches the shared decision logic", () => {
  it("every planned scenario passes under default thresholds", () => {
    for (const scenario of SCENARIOS) {
      const check = checkScenario(scenario, DEFAULT_THRESHOLDS, "EITHER_CRITICAL");
      expect(check.passed, `${scenario.id}: ${check.summary}`).toBe(true);
    }
  });

  it("IoT-disabled FIRE keeps local alarm but emits no notification", () => {
    const s = SCENARIOS.find((x) => x.id === "iot-disabled")!;
    const check = checkScenario(s, DEFAULT_THRESHOLDS, "EITHER_CRITICAL");
    expect(check.actualBuzzer).toBe("CONTINUOUS");
    expect(check.notificationProduced).toBe(false);
  });

  it("IoT-enabled FIRE emits a simulated notification", () => {
    const s = SCENARIOS.find((x) => x.id === "iot-enabled")!;
    const check = checkScenario(s, DEFAULT_THRESHOLDS, "EITHER_CRITICAL");
    expect(check.notificationProduced).toBe(true);
  });
});
