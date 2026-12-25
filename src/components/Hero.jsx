import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, Play } from 'lucide-react';

const Hero = () => {
  const [stats, setStats] = useState({ happyCustomers: 0, productCount: 0 });

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error('Error fetching stats:', err));
  }, []);

  return (
    <section id="home" className="min-h-screen flex items-center pt-20">
      <div className="container-custom grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6"
          >
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">100% Pure & Organic</span>
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
            Rajeswari’s <br />
            <span className="emerald-text">Pure</span> <span className="gold-text">Harvest</span>
          </h1>
          
          <p className="text-lg text-emerald-100/60 mb-8 max-w-xl leading-relaxed">
            Experience the essence of nature with our meticulously curated organic selection. 
            From heirloom millets to sun-kissed honey, we bring the farm's finest directly to your doorstep.
          </p>
          
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/products">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="glow-btn px-8 py-4 rounded-full font-bold flex items-center gap-2"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
          </div>

          <div className="mt-16 flex items-center gap-12">
            {[
              { label: 'Happy Customers', value: stats.happyCustomers > 0 ? `${stats.happyCustomers}+` : '-' },
              { label: 'Organic Products', value: stats.productCount > 0 ? `${stats.productCount}` : '-' },
              { label: 'Farm Partners', value: '50+' }
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-emerald-100/40 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 1, ease: "easeOut" }}
           className="relative hidden md:block"
        >
          <div className="relative z-10 animate-float">
            <div className="w-full aspect-square glass-card border-gold-500/20 p-8 flex items-center justify-center">
               <div className="text-center">
                  <div className="text-8xl mb-4">🍯</div>
                  <h3 className="text-3xl font-bold gold-text">Pure Wild Honey</h3>
                  <p className="text-emerald-100/40 mt-2">Special harvest from Eastern Ghats</p>
               </div>
            </div>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gold-500/10 rounded-full blur-3xl"></div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
