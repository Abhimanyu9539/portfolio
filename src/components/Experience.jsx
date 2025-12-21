import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';

const Experience = () => {
  const experiences = [
    {
      role: "AI Engineer",
      company: "AM/NS India",
      period: "05/2024 – Present",
      location: "Surat, India",
      description: [
        "Led enterprise-wide GenAI initiatives from architecture to production, developing two production LLM-powered chatbots supporting knowledge retrieval and automated customer-facing workflows.",
        "Built secure on-prem LLM infrastructure using Ollama, delivering sub-3-second response latency while meeting stringent data sovereignty requirements.",
        "Achieved 50% reduction in operational costs by automating manual processes through AI agents.",
        "Optimized LLM performance through systematic prompt engineering, improving response relevance by 35%.",
        "Implemented comprehensive observability using LangSmith for real-time monitoring.",
        "Designed and deployed RAG pipelines with optimized chunking and ranking strategies."
      ]
    },
    {
      role: "ML Engineer",
      company: "Primal Infosys",
      period: "01/2022 – 05/2024",
      location: "Pune, India",
      description: [
        "Designed and implemented ML/DL models for recommendation systems serving 10,000+ users.",
        "Conducted end-to-end data processing including cleaning, feature engineering, and standardization.",
        "Built and benchmarked regression and neural network models, improving baseline performance by 95%.",
        "Executed comprehensive EDA on large datasets for feature discovery."
      ]
    },
    {
      role: "Application Development Analyst",
      company: "Accenture",
      period: "06/2017 – 01/2020",
      location: "Pune, India",
      description: [
        "Designed interactive dashboards in Power BI for business intelligence insights.",
        "Collaborated with business stakeholders to gather requirements and deliver analytics solutions."
      ]
    }
  ];

  return (
    <section id="experience" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Professional Experience</h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
        </motion.div>

        <div className="relative border-l border-gray-700 ml-4 md:ml-8 space-y-12">
          {experiences.map((exp, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="relative pl-8 md:pl-12"
            >
              <div className="absolute -left-[10px] top-0 w-5 h-5 rounded-full bg-accent border-4 border-primary shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>
              
              <div className="bg-secondary/50 p-6 rounded-2xl border border-gray-800 hover:border-accent/30 transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                    <p className="text-accent font-medium">{exp.company}</p>
                  </div>
                  <div className="text-muted text-sm mt-2 md:mt-0 flex flex-col md:items-end">
                    <span>{exp.period}</span>
                    <span>{exp.location}</span>
                  </div>
                </div>
                
                <ul className="space-y-2">
                  {exp.description.map((item, i) => (
                    <li key={i} className="text-gray-400 text-sm flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-600 flex-shrink-0"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
