import React from 'react';
import { motion } from 'framer-motion';

const Skills = () => {
  const skills = {
    "Programming": ["Python"],
    "Frameworks": ["LangChain", "LangGraph", "CrewAI", "AutoGen", "FastAPI", "Flask", "TensorFlow", "PyTorch"],
    "Databases & Vector DBs": ["MySQL", "Postgres", "MongoDB", "Pinecone", "Qdrant", "FAISS"],
    "DevOps & Tools": ["Docker", "Git", "Airflow", "Jupyter", "VSCode", "REST APIs", "Linux"],
    "Machine Learning": ["Regression", "Classification", "CNNs", "Deep Learning", "NLP", "Recommendation Systems"],
    "Cloud": ["AWS"]
  };

  return (
    <section id="skills" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Technical Skills</h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(skills).map(([category, items], index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-secondary/40 p-6 rounded-2xl border border-gray-800 hover:border-accent/30 transition-all"
            >
              <h3 className="text-xl font-semibold mb-4 text-accent">{category}</h3>
              <div className="flex flex-wrap gap-2">
                {items.map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-primary rounded-lg text-sm text-gray-300 border border-gray-700 hover:border-gray-500 transition-colors cursor-default">
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
