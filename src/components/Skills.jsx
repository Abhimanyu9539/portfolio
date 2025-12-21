import React from 'react';
import { motion } from 'framer-motion';

const Skills = () => {
  const skills = {
    "Agentic AI Frameworks": [
      "LangGraph",
      "LangChain",
      "CrewAI",
      "AutoGen",
      "n8n (AI-driven workflows)"
    ],
    "Retrieval-Augmented Generation (RAG)": [
      "Semantic & Hybrid Search",
      "Chunking & Context Optimization",
      "Embedding Strategies",
      "Vector Databases (AstraDB, Pinecone, Qdrant, FAISS)"
    ],
    "LLM Engineering": [
      "Prompt Engineering & Structured Outputs",
      "Tool Calling & Function Routing",
      "Multi-step Reasoning",
      "Hallucination Mitigation"
    ],
    "Observability & Evaluation": [
      "LangSmith",
      "MLflow",
      "Prompt & Model Evaluation",
      "Latency & Cost Monitoring"
    ],
    "Backend & AI Infrastructure": [
      "FastAPI & REST APIs",
      "Async Processing",
      "Model Serving & Inference Pipelines",
      "Docker & Containerized Services"
    ],
    "Machine Learning & Deep Learning": [
      "PyTorch & TensorFlow",
      "NLP Pipelines",
      "CNNs & Deep Learning Models",
      "Classical ML (Regression, Classification)"
    ],
    "Cloud & DevOps": [
      "AWS (EC2, EKS, S3)",
      "GCP (Foundational Services)",
      "CI/CD Pipelines",
      "Linux-based Systems"
    ],
    "Workflow Automation": [
      "n8n",
      "Event-driven Automation",
      "API-based Integrations"
    ]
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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Technical Skills & Expertise
          </h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
          <p className="mt-6 text-muted max-w-3xl mx-auto">
            A structured overview of the technologies and system-level capabilities
            I use to design, build, and operate production-grade AI applications.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(skills).map(([category, items], index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-secondary/40 p-6 rounded-2xl border border-gray-800 hover:border-accent/30 transition-all"
            >
              <h3 className="text-lg font-semibold mb-4 text-accent">
                {category}
              </h3>
              <ul className="space-y-2">
                {items.map((skill, i) => (
                  <li
                    key={i}
                    className="text-sm text-gray-300 flex items-start gap-2"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-600 flex-shrink-0"></span>
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
