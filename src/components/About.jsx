import React from 'react';
import { motion } from 'framer-motion';
import { Code, Database, Cloud, Cpu, Brain } from 'lucide-react';

const About = () => {
  const cards = [
    {
      icon: <Cpu className="w-8 h-8 text-accent" />,
      title: "LLM & GenAI",
      desc: "RAG, Agents, LangChain, LangGraph, CrewAI, AutoGen"
    },
    {
      icon: <Brain className="w-8 h-8 text-pink-500" />,
      title: "Machine Learning",
      desc: "Deep Learning, NLP, CNNs, TensorFlow, PyTorch, Scikit-learn"
    },
    {
      icon: <Code className="w-8 h-8 text-purple-400" />,
      title: "Development",
      desc: "Python, FastAPI, Flask, React, Next.js, REST APIs"
    },
    {
      icon: <Database className="w-8 h-8 text-green-400" />,
      title: "Data & Vector DBs",
      desc: "Postgres, MongoDB, MySQL, Pinecone, Qdrant, FAISS"
    },
    {
      icon: <Cloud className="w-8 h-8 text-orange-400" />,
      title: "DevOps & Cloud",
      desc: "AWS, Docker, Git, Linux, Airflow, CI/CD"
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
            I am a product-focused AI Engineer with over 6 years of experience in full-stack development and 2+ years dedicated to Generative AI. 
            My expertise lies in architecting <strong>production-grade LLM applications</strong> that solve complex enterprise problems. 
            From optimizing RAG pipelines for higher accuracy to deploying autonomous agents that handle multi-step workflows, I focus on building systems that are reliable, scalable, and cost-effective.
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
              <p className="text-muted text-sm">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
