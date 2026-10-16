import { useState } from "react";
import JSZip from "jszip";
import { Check, Download, Loader2, TriangleAlert } from "lucide-react";
import { Panel, PanelTitle } from "./ui";
import { cn } from "@/utils/cn";

const README = `IGNITION — Smart Fire Detection & Alert System Using STM32
================================================================

WHAT THIS IS
------------
An interactive, self-contained web demonstration of an STM32-based smart
fire detection concept. This archive contains a single portable file,
index.html, which runs the entire experience with no build step, no server
and no network access.

HOW TO USE
----------
1. Extract the archive.
2. Open index.html in any modern browser (double-click works).
3. Explore the sections: Live Simulation, Hardware, Architecture,
   Firmware, IoT Monitor, Testing and Documentation.

IMPORTANT — SIMULATION NOTICE
-----------------------------
* All sensor readings are SIMULATED in software. No physical STM32 board,
  sensor or alert output is connected or measured by this website.
* Demonstration thresholds are configurable and are NOT calibrated or
  validated for real-world fire detection.
* A software "FIRE" state does not establish that an actual fire exists.
* IoT / notification behaviour is SIMULATED. No real SMS, email, push or
  cloud message is transmitted.
* Testing outcomes describe the software simulation only, not completed
  physical hardware validation.
* Hardware visualizations are original illustrative schematics. Exact part
  numbers, pin maps and protocols are intentionally left unspecified.

This is an academic engineering demonstration, not a certified life-safety
product.
`;

type Status = "idle" | "working" | "done" | "error";

export function DownloadSection() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleDownload() {
    setStatus("working");
    setMessage("");
    try {
      // The production build is a single self-contained HTML file, so the
      // current document source is exactly what we package.
      const res = await fetch(
        window.location.origin + window.location.pathname,
        { cache: "no-store" },
      );
      if (!res.ok) throw new Error("fetch failed");
      const html = await res.text();

      const zip = new JSZip();
      zip.file("index.html", html);
      zip.file("README.txt", README);
      const blob = await zip.generateAsync({ type: "blob" });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "IGNITION-Smart-Fire-Detection.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setStatus("done");
      setMessage(
        "Download started. The archive contains a self-contained index.html plus a README.",
      );
    } catch {
      setStatus("error");
      setMessage(
        "Automatic packaging was blocked by the browser. You can still save this page with your browser's “Save Page As…” (Web page, complete).",
      );
    }
  }

  return (
    <Panel className="overflow-hidden">
      <PanelTitle
        icon={<Download className="h-4 w-4" />}
        title="Download this website"
        hint="Packages the running, self-contained build into a .zip archive entirely in your browser."
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-sm leading-relaxed text-steel">
          Take the entire IGNITION demonstration with you. The button packages
          the current self-contained build into a <span className="mono text-silver">.zip</span>{" "}
          archive — nothing is uploaded; it is generated locally in your
          browser.
        </p>
        <button
          type="button"
          onClick={handleDownload}
          disabled={status === "working"}
          className={cn(
            "group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-signal/40 bg-signal/10 px-5 py-3 text-sm font-semibold text-signal transition-all hover:bg-signal/20 hover:shadow-[0_0_28px_-6px_rgba(34,211,238,0.6)] disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {status === "working" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : status === "done" ? (
            <Check className="h-4 w-4" />
          ) : (
            <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          )}
          {status === "working"
            ? "Packaging…"
            : status === "done"
              ? "Downloaded"
              : "Download .zip"}
        </button>
      </div>

      {message && (
        <p
          className={cn(
            "mt-4 flex items-start gap-2 text-xs leading-relaxed",
            status === "error" ? "text-warn" : "text-ok",
          )}
        >
          {status === "error" ? (
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {message}
        </p>
      )}
    </Panel>
  );
}
