import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-primary py-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-muted text-sm">
          © {new Date().getFullYear()} Abhimanyu Dasarwar. All rights reserved.
        </p>
        <p className="text-xs text-gray-600 mt-2">
          Built with React, Tailwind CSS & Framer Motion
        </p>
      </div>
    </footer>
  );
};

export default Footer;
