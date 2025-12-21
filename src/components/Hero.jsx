import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';

const Hero = () => {
  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden pt-20">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-center md:text-left"
          >
            <h2 className="text-accent font-medium mb-4 tracking-wide uppercase text-sm">AI Engineer specializing in Agentic AI & LLM Systems</h2>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Building Intelligent <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Autonomous Systems</span>
            </h1>
            <p className="text-muted text-lg md:text-xl mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed">
              I bridge the gap between research and production. Specializing in building secure, scalable <strong>Agentic RAG systems</strong> and <strong>Multi-Agent Workflows</strong> that drive real business value, not just hype.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
              <a 
                href="#projects"
                className="group px-8 py-3 bg-accent text-primary font-semibold rounded-full flex items-center gap-2 hover:bg-accent/90 transition-all shadow-[0_0_20px_rgba(56,189,248,0.3)] hover:shadow-[0_0_30px_rgba(56,189,248,0.5)]"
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

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 relative"
          >
            <div className="relative w-72 h-72 md:w-96 md:h-96 mx-auto">
              {/* Abstract representation of AI/Brain */}
              <div className="absolute inset-0 bg-gradient-to-tr from-accent to-purple-600 rounded-full opacity-20 animate-pulse blur-2xl"></div>
              <div className="absolute inset-4 bg-secondary rounded-2xl border border-gray-700 flex items-center justify-center overflow-hidden shadow-2xl rotate-3 hover:rotate-0 transition-all duration-500">
                 {/* Placeholder for profile image or 3D element */}
                 <div className="text-6xl">🤖</div>
              </div>
              
              {/* Floating Cards */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 bg-secondary/80 backdrop-blur-md p-4 rounded-xl border border-gray-700 shadow-xl"
              >
                <span className="text-accent font-bold">6+ Years</span>
                <p className="text-xs text-muted">Experience</p>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 10, 0] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-4 -left-4 bg-secondary/80 backdrop-blur-md p-4 rounded-xl border border-gray-700 shadow-xl"
              >
                <span className="text-green-400 font-bold">GenAI</span>
                <p className="text-xs text-muted">Specialist</p>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
