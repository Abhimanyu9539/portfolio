import React from 'react';
import { motion } from 'framer-motion';
import { Code, Database, Cloud, Cpu, Brain } from 'lucide-react';

const About = () => {
  const cards = [
    {
      icon: <Cpu className="w-8 h-8 text-accent" />,
      title: "Agentic AI & LLM Systems",
      desc: "Designing agentic workflows, retrieval-augmented generation (RAG) pipelines, and multi-step reasoning systems for real-world use cases."
    },
    {
      icon: <Brain className="w-8 h-8 text-pink-500" />,
      title: "Machine Learning",
      desc: "Building and deploying machine learning and deep learning solutions, with a focus on NLP pipelines and model inference."
    },
    {
      icon: <Code className="w-8 h-8 text-purple-400" />,
      title: "Backend Engineering",
      desc: "Developing scalable, API-driven services that integrate AI systems into production applications."
    },
    {
      icon: <Database className="w-8 h-8 text-green-400" />,
      title: "Data & Information Retrieval",
      desc: "Structuring and retrieving data using relational databases and vector-based semantic search."
    },
    {
      icon: <Cloud className="w-8 h-8 text-orange-400" />,
      title: "Cloud & Deployment",
      desc: "Deploying containerized AI systems with a focus on reliability, security, and operational efficiency."
    }
  ];

  return (
    <section id="about" className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">About Me</h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
          <p className="mt-6 text-muted max-w-3xl mx-auto leading-relaxed">
            I am a product-focused AI Engineer with over 6 years of experience in software development and more than 2 years dedicated to building Generative AI systems. 
            My work centers on designing <strong>production-grade AI applications</strong> that bridge the gap between research and real-world deployment.
            <br /><br />
            I specialize in building reliable, scalable agentic systems that help teams access information, automate workflows, and make better decisions — with a strong emphasis on system design, maintainability, and measurable impact.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-secondary p-6 rounded-2xl border border-gray-800 hover:border-accent/50 transition-all hover:shadow-lg group"
            >
              <div className="bg-primary/50 w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {card.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
              <p className="text-muted text-sm leading-relaxed">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
