import React from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';

const Newsletter = () => {
  return (
    <section className="section-padding bg-dark-800/80">
      <div className="container-custom">
        <div className="glass-card p-12 md:p-20 border-gold-500/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold-500/5 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px]"></div>
          
          <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-4xl font-bold mb-4">Get Healthy <br /><span className="emerald-text">Living Tips</span></h3>
              <p className="text-emerald-100/50">
                Join our community of over 10,000+ conscious eaters. Receive exclusive recipes, nutrition tips, and early access to new harvests.
              </p>
            </div>
            
            <div>
              <div className="flex flex-col sm:flex-row gap-4">
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="flex-1 bg-dark-900/50 border border-emerald-500/20 rounded-full px-6 py-4 focus:outline-none focus:border-emerald-500/50 transition-all text-white"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="glow-btn px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2"
                >
                  <span>Subscribe</span>
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
              <p className="text-[10px] text-emerald-100/30 mt-4 text-center sm:text-left uppercase tracking-widest">
                By subscribing, you agree to our Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
