import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Layers, X } from 'lucide-react';
import docPortalArch from '../assets/Document Portal - System Architecture.png';

import ecommerceArch from '../assets/Ecommerce Product Assistant - Architecture.png';

const Projects = () => {
  const [selectedImage, setSelectedImage] = useState(null);

  const projects = [
    {
      title: "E-commerce Product Assistant",
      role: "Lead AI Engineer",
      problem: "Customers struggled to find relevant products using keyword search, leading to high bounce rates.",
      solution: "Architected a multi-agent system using LangGraph & FastAPI. Implemented hybrid search (keyword + vector) with Astra DB to understand user intent.",
      impact: "Reduced 'zero-result' queries by 40% and increased search-to-cart conversion by 25%.",
      tech: ["FastAPI", "LangGraph", "AWS EKS", "Docker", "Redis", "Astra DB"],
      link: "https://youtu.be/twwJIcAAuJU",
      github: "#",
      image: ecommerceArch
    },
    {
      title: "Document Portal",
      role: "Full Stack Developer",
      problem: "Legacy system couldn't handle high-volume document retrieval, causing 10s+ load times.",
      solution: "Rebuilt the core engine using Microservices. Decoupled indexing (Elasticsearch) from storage (PostgreSQL) and implemented async processing via RabbitMQ.",
      impact: "Cut document retrieval time to <200ms and scaled to support 50k+ concurrent users.",
      tech: ["React", "Node.js", "PostgreSQL", "Elasticsearch", "RabbitMQ", "Docker", "AWS"],
      link: "#",
      github: "#",
      image: docPortalArch
    },
    {
      title: "Complaint Management Agent",
      role: "AI Engineer",
      problem: "Support team was overwhelmed by repetitive queries, with 24h+ response times.",
      solution: "Developed a Domain-Specific Agentic RAG chatbot. Built a text-to-SQL agent for instant analytics on complaint trends.",
      impact: "Automated 60% of L1 support queries and reduced average resolution time by 50%.",
      tech: ["LangChain", "LangGraph", "Ollama", "Qdrant", "FastAPI"],
      link: "#",
      github: "#"
    },
    {
      title: "HR Policies Chatbot",
      role: "AI Engineer",
      problem: "Employees found it difficult to navigate 100+ pages of HR policy documents.",
      solution: "Built a retrieval-augmented generation (RAG) system with multi-agent capabilities for leave submission and policy Q&A.",
      impact: "Reduced HR helpdesk ticket volume by 50% in the first month.",
      tech: ["LangChain", "LangGraph", "OpenAI", "Pinecone", "FastAPI"],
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
