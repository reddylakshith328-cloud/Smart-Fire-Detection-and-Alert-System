import { useCallback, useState } from "react";
import { SimulationProvider } from "@/simulation/SimulationContext";
import { BootSequence } from "@/components/BootSequence";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { SimulationLab } from "@/components/SimulationLab";
import { HardwareExplorer } from "@/components/HardwareExplorer";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FirmwareExplorer } from "@/components/FirmwareExplorer";
import { IoTMonitor } from "@/components/IoTMonitor";
import { TestingLab } from "@/components/TestingLab";
import { Documentation } from "@/components/Documentation";
import { Footer } from "@/components/Footer";

function Experience() {
  return (
    <>
      <a
        href="#simulation"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-lg focus:border focus:border-signal/50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-signal"
      >
        Skip to live simulation
      </a>
      <Nav />
      <main>
        <Hero />
        <SimulationLab />
        <HardwareExplorer />
        <ArchitectureDiagram />
        <FirmwareExplorer />
        <IoTMonitor />
        <TestingLab />
        <Documentation />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  const [booted, setBooted] = useState(false);
  const onDone = useCallback(() => setBooted(true), []);

  return (
    <SimulationProvider>
      <div className="relative min-h-screen bg-ink">
        {!booted && <BootSequence onDone={onDone} />}
        <Experience />
      </div>
    </SimulationProvider>
  );
}
