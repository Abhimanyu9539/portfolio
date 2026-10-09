import ScrollDirector from "./fx/ScrollDirector";
import LazyWorld from "./world/LazyWorld";
import Probe from "./fx/Probe";
import Boot from "./hud/Boot";
import Console from "./hud/Console";
import Hud from "./hud/Hud";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Marquee from "./components/Marquee";
import Work from "./components/Work";
import Pipeline from "./components/Pipeline";
import TrainingLog from "./components/TrainingLog";
import WeightMatrix from "./components/WeightMatrix";
import Checkpoints from "./components/Checkpoints";
import SystemPrompt from "./components/SystemPrompt";
import Output from "./components/Output";
import Footer from "./components/Footer";

/**
 * Order is a rhythm, not a list. Hero and the deck are the loud parts; the
 * strip and marquee are short beats between them; Checkpoints and the system prompt
 * are deliberately quiet so Skills and the output land after them.
 */
export default function App() {
  return (
    <ScrollDirector>
      <LazyWorld />
      <Probe />
      <Boot />
      <Console />
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[110] focus:rounded-sm focus:bg-signal focus:px-4 focus:py-2 focus:text-void"
      >
        Skip to content
      </a>
      <Hud />
      <main className="relative z-10">
        <Hero />
        <Stats />
        <Marquee />
        <Work />
        <Pipeline />
        <TrainingLog />
        <WeightMatrix />
        <Checkpoints />
        <SystemPrompt />
        <Output />
      </main>
      <Footer />
    </ScrollDirector>
  );
}
