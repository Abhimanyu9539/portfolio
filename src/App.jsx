import SmoothScroll from "./fx/SmoothScroll";
import Ambient from "./fx/Ambient";
import Cursor from "./fx/Cursor";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Marquee from "./components/Marquee";
import Work from "./components/Work";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Credentials from "./components/Credentials";
import Principles from "./components/Principles";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  return (
    <SmoothScroll>
      <Ambient />
      <Cursor />
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[110] focus:rounded-sm focus:bg-signal focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Marquee />
        <Work />
        <Experience />
        <Skills />
        <Credentials />
        <Principles />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
