import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Layers, X } from 'lucide-react';
import docPortalArch from '../assets/Document Portal - System Architecture.png';

import ecommerceArch from '../assets/Ecommerce Product Assistant - Architecture.png';

const Projects = () => {
  const [selectedImage, setSelectedImage] = useState(null);

  const projects = [
{
  title: "E-commerce Product Intelligence Assistant",
  role: "AI Engineer (Advanced Side Project)",
  problem: "Users often struggle to find accurate product information such as pricing, specifications, and reviews using traditional keyword-based search, especially when queries are ambiguous or conversational.",
  solution: "Designed and built an agentic AI assistant capable of answering natural-language product queries using Retrieval-Augmented Generation (RAG). Implemented a LangGraph-based agent system that dynamically routes queries between internal product knowledge (vector search via AstraDB) and external web search tools when information is missing or outdated.",
  impact: "Enabled accurate responses for a wide range of product-related queries across a catalog of several thousand products, reducing zero-result searches by approximately 40%. Around 20% of queries were successfully resolved via intelligent web-search fallback, improving answer completeness and reliability.",
  tech: ["LangGraph", "LangChain", "AstraDB", "RAG", "FastAPI", "Docker", "Web Search APIs"],
  link: "https://youtu.be/twwJIcAAuJU",
  github: "#",
  image: ecommerceArch
}
,
{
  title: "Enterprise Document Intelligence Portal",
  role: "AI Engineer (Enterprise GenAI System)",
  problem: "Enterprise teams struggled to quickly locate specific information across thousands of internal documents, policies, and reports, resulting in manual searches and dependency on subject-matter experts.",
  solution: "Designed and built an AI-powered document intelligence portal using Retrieval-Augmented Generation (RAG). Implemented LangGraph-based agent workflows to orchestrate semantic retrieval, contextual reasoning, and response generation. Integrated AstraDB to index and query over 5,000+ enterprise documents and LangChain for prompt management and tool execution.",
  impact: "Reduced document search and information retrieval time by approximately 65%, with average query response times under 4 seconds. Enabled natural-language access to enterprise knowledge across multiple teams, significantly improving productivity and knowledge accessibility.",
  tech: ["LangGraph", "LangChain", "AstraDB", "RAG", "FastAPI", "Docker"],
  link: "#",
  github: "#",
  image: docPortalArch
},


{
  title: "Complaint Management Intelligence Agent",
  role: "AI Engineer (Enterprise AI Automation)",
  problem: "Customer support teams faced a high volume of repetitive complaints, making it difficult to quickly identify trends and respond efficiently using manual workflows.",
  solution: "Built a domain-specific agentic AI system using LangGraph and LangChain to handle complaint classification, contextual retrieval, and analytics queries. Implemented a Retrieval-Augmented Generation (RAG) pipeline over historical complaint data and designed a text-to-SQL agent to enable natural-language querying of complaint trends.",
  impact: "Automated a significant portion of repetitive complaint analysis workflows and reduced manual effort for trend identification. Enabled faster insights into recurring issues, helping support teams respond more efficiently.",
  tech: ["LangGraph", "LangChain", "Ollama", "Qdrant", "FastAPI"],
  link: "#",
  github: "#"
},
{
  title: "HR Policy Knowledge Assistant",
  role: "AI Engineer (Enterprise Internal Tool)",
  problem: "Employees found it difficult to navigate and interpret extensive HR policy documents, resulting in frequent repetitive queries to HR teams.",
  solution: "Designed and implemented a Retrieval-Augmented Generation (RAG) based HR knowledge assistant using LangGraph and LangChain. The system enabled employees to ask natural-language questions about HR policies and guided them through common workflows such as leave-related queries using agent-based orchestration.",
  impact: "Improved accessibility of HR policy information and reduced dependency on manual HR responses for common questions, enabling HR teams to focus on more complex requests.",
  tech: ["LangGraph", "LangChain", "OpenAI", "Pinecone", "FastAPI"],
  link: "#",
  github: "#"
}

  ];

  return (
    <section id="projects" className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Projects</h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
          <p className="mt-4 text-muted">Selected case studies demonstrating end-to-end system design and impact.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-primary rounded-2xl overflow-hidden border border-gray-800 hover:border-accent/50 transition-all group flex flex-col"
            >
              {project.image && (
                <div 
                  className="h-64 overflow-hidden border-b border-gray-800 relative cursor-zoom-in"
                  onClick={() => setSelectedImage(project.image)}
                >
                  <div className="absolute inset-0 bg-accent/10 group-hover:bg-transparent transition-colors z-10" />
                  <img 
                    src={project.image} 
                    alt={project.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  />
                </div>
              )}
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold group-hover:text-accent transition-colors">{project.title}</h3>
                    <p className="text-sm text-accent font-medium mt-1">{project.role}</p>
                  </div>
                  <div className="flex gap-4">
                    <a href={project.github} className="text-muted hover:text-white transition-colors" title="View Code">
                      <Github size={20} />
                    </a>
                    <a href={project.link} className="text-muted hover:text-white transition-colors" title="View Live/Demo">
                      <ExternalLink size={20} />
                    </a>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-1">Problem</h4>
                    <p className="text-muted text-sm leading-relaxed">{project.problem}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-1">Solution</h4>
                    <p className="text-muted text-sm leading-relaxed">{project.solution}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-1">Impact</h4>
                    <p className="text-green-400 text-sm font-medium leading-relaxed">{project.impact}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-gray-800">
                  {project.tech.map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-secondary text-xs font-medium text-gray-300 rounded-full border border-gray-700">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-7xl max-h-[90vh] w-full rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-accent text-white rounded-full transition-colors z-20"
              >
                <X size={24} />
              </button>
              <img
                src={selectedImage}
                alt="Project Architecture"
                className="w-full h-full object-contain cursor-zoom-out"
                onClick={() => setSelectedImage(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
