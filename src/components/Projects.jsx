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
      tech: ["FastAPI", "LangGraph", "AWS", "Docker", "Kubernetes", "Redis", "Astra DB"],
      description: "A comprehensive e-commerce assistant featuring a microservices architecture. Integrates LangGraph for agentic workflows, vector search for product retrieval, and is deployed on AWS EKS.",
      link: "https://youtu.be/twwJIcAAuJU",
      github: "#",
      image: ecommerceArch
    },
    {
      title: "Document Portal",
      tech: ["React", "Node.js", "PostgreSQL", "Redis", "Elasticsearch", "RabbitMQ", "Nginx", "Docker", "AWS"],
      description: "A scalable document management system designed for high-volume storage and retrieval. Features a microservices architecture with dedicated services for authentication, document processing, and search indexing.",
      link: "#",
      github: "#",
      image: docPortalArch
    },
    {
      title: "Complaint Management System Agentic Chatbot",
      tech: ["LangChain", "LangGraph", "Ollama", "Qdrant", "FastAPI"],
      description: "Developed a domain-specific Agentic RAG chatbot for complaint management using open-source LLMs. Built a text-to-SQL agent for instant analytics and integrated various open-source models (Llama, Gemma, Qwen) for optimal performance.",
      link: "#",
      github: "#"
    },
    {
      title: "HR Policies Chatbot",
      tech: ["LangChain", "LangGraph", "LangSmith", "OpenAI", "Pinecone", "FastAPI"],
      description: "Built an enterprise HR Policy chatbot reducing helpdesk volume by 50%. Implemented multi-agent capabilities for leave submission and approvals. Designed retrieval pipelines using OpenAI embeddings and Pinecone.",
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
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                  className="h-48 overflow-hidden border-b border-gray-800 relative cursor-zoom-in"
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
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-secondary rounded-xl text-accent">
                    <Layers size={24} />
                  </div>
                  <div className="flex gap-4">
                    <a href={project.github} className="text-muted hover:text-white transition-colors">
                      <Github size={20} />
                    </a>
                    <a href={project.link} className="text-muted hover:text-white transition-colors">
                      <ExternalLink size={20} />
                    </a>
                  </div>
                </div>

                <h3 className="text-2xl font-bold mb-3 group-hover:text-accent transition-colors">{project.title}</h3>
                <p className="text-muted mb-6 leading-relaxed line-clamp-3">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tech.map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-secondary text-xs font-medium text-accent rounded-full border border-gray-700">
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
