import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';

const orbitTransition = {
  repeat: Infinity,
  duration: 24,
  ease: "linear",
};

const capabilities = [
  { label: "RAG", color: "text-blue-400" },
  { label: "Agents", color: "text-purple-400" },
  { label: "Tools", color: "text-green-400" },
  { label: "MLOps", color: "text-blue-400" },
  { label: "LLMOps", color: "text-purple-400" },
  { label: "Agentic AI", color: "text-green-400" },
];

const Hero = () => {
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % capabilities.length);
    }, 3000); // change every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">

          {/* LEFT CONTENT */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center md:text-left"
          >
            <h2 className="text-accent font-medium mb-4 tracking-wide uppercase text-sm">
              AI Engineer • Agentic AI & RAG Systems
            </h2>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Building <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                Production-Grade AI Systems
              </span>
            </h1>

            <p className="text-muted text-lg md:text-xl mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed">
              I bridge the gap between research and production. Specializing in building secure,
              scalable <strong>Agentic RAG systems</strong> and <strong>Multi-Agent Workflows</strong>.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <a
                href="#projects"
                className="group px-8 py-3 bg-accent text-primary font-semibold rounded-full flex items-center gap-2 hover:bg-accent/90 transition-all"
              >
                View Work
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="/resume.pdf"
                className="px-8 py-3 border border-gray-700 text-white font-semibold rounded-full flex items-center gap-2 hover:bg-white/5 transition-all"
              >
                Download CV
                <Download size={18} />
              </a>
            </div>
          </motion.div>

          {/* RIGHT SYSTEM VISUAL */}
          <div className="flex-1 relative flex items-center justify-center">
            <div className="relative w-80 h-80 md:w-96 md:h-96">

              {/* OUTER ORBIT */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={orbitTransition}
                className="absolute inset-0 rounded-full border border-gray-700/40"
              />

              {/* INNER ORBIT */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ ...orbitTransition, duration: 32 }}
                className="absolute inset-8 rounded-full border border-gray-700/30"
              />

              {/* CENTRAL AI CORE */}
              <motion.div
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-24 bg-secondary border border-gray-700 rounded-2xl flex items-center justify-center shadow-2xl"
              >
                <span className="text-6xl">🤖</span>
              </motion.div>

              {/* SEQUENTIAL CAPABILITY BADGE */}
              <div className="absolute top-1/2 left-full ml-4 -translate-y-1/2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={capabilities[activeIndex].label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.5 }}
                    className={`bg-secondary/80 backdrop-blur px-4 py-2 text-sm rounded-full border border-gray-700 shadow-md ${capabilities[activeIndex].color}`}
                  >
                    {capabilities[activeIndex].label}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* STATUS METADATA */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                <span className="px-3 py-1 text-xs rounded-full bg-secondary border border-gray-700 text-accent">
                  6+ Years Experience
                </span>
                <span className="px-3 py-1 text-xs rounded-full bg-secondary border border-gray-700 text-green-400">
                  GenAI Specialist
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
