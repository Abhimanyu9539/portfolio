import React from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Linkedin, Github } from 'lucide-react';

const Contact = () => {
  return (
    <section id="contact" className="py-20 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Build the Future?</h2>
          <div className="w-20 h-1 bg-accent mx-auto rounded-full"></div>
          <p className="mt-6 text-muted max-w-2xl mx-auto">
            I'm currently open to new opportunities for AI Engineer or Founding Engineer roles. 
            If you're looking for someone who can take AI from concept to production, let's connect.
          </p>
        </motion.div>

        <div className="flex flex-col md:flex-row gap-12 justify-center items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-primary p-8 rounded-3xl border border-gray-800 w-full max-w-md"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-accent">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted">Email</p>
                  <a href="mailto:jobsforabhi1@gmail.com" className="text-white hover:text-accent transition-colors">jobsforabhi1@gmail.com</a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-accent">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted">Phone</p>
                  <a href="tel:+917499412049" className="text-white hover:text-accent transition-colors">+91-7499412049</a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-accent">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-sm text-muted">Location</p>
                  <p className="text-white">Surat, Gujarat, India</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-800 flex justify-center gap-6">
              <a href="https://www.linkedin.com/in/abhimanyu-dasarwar/" target="_blank" rel="noopener noreferrer" className="p-3 bg-secondary rounded-full text-muted hover:text-white hover:bg-accent transition-all">
                <Linkedin size={24} />
              </a>
              <a href="https://github.com/Abhimanyu9539" target="_blank" rel="noopener noreferrer" className="p-3 bg-secondary rounded-full text-muted hover:text-white hover:bg-accent transition-all">
                <Github size={24} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
