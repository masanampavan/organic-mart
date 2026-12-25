import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';

const reviews = [
  {
    name: 'Anjali Sharma',
    role: 'Nutritionist',
    text: 'The quality of millets from Rajeswari’s Pure Harvest is unparalleled. I always recommend their products to my clients seeking authentic organic grains.',
    avatar: '👨‍⚕️'
  },
  {
    name: 'Vikram Reddy',
    role: 'Organic Food Blogger',
    text: 'Truly farm-to-table. The wild forest honey has a depth of flavor that you just can\'t find in commercial brands. Simply brilliant.',
    avatar: '🧔'
  },
  {
    name: 'Sneha Kapur',
    role: 'Home Cook',
    text: 'No chemicals, pure taste. My family has noticed a huge difference in vitality since we switched to their heirloom spices and grains.',
    avatar: '👩‍🍳'
  }
];

const Testimonials = () => {
  const [index, setIndex] = useState(0);

  const next = () => setIndex((index + 1) % reviews.length);
  const prev = () => setIndex((index - 1 + reviews.length) % reviews.length);

  return (
    <section id="testimonials" className="section-padding overflow-hidden">
      <div className="container-custom">
        <div className="flex flex-col items-center text-center mb-16">
          <h2 className="text-sm font-bold text-emerald-500 uppercase tracking-[0.3em] mb-4">Our Community</h2>
          <h3 className="text-4xl md:text-5xl font-bold">What People <span className="gold-text">Say</span></h3>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <div className="absolute -top-10 -left-10 text-emerald-500 opacity-10">
            <Quote size={120} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass-card p-12 md:p-16 border-emerald-500/20 text-center relative z-10"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 mx-auto mb-8 flex items-center justify-center text-4xl">
                {reviews[index].avatar}
              </div>
              <p className="text-xl md:text-2xl font-medium text-emerald-50 mb-8 italic leading-relaxed">
                "{reviews[index].text}"
              </p>
              <div>
                <h4 className="text-lg font-bold gold-text">{reviews[index].name}</h4>
                <p className="text-sm text-emerald-100/40 uppercase tracking-widest">{reviews[index].role}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-4 mt-8">
            <button 
              onClick={prev}
              className="w-12 h-12 rounded-full border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/10 transition-colors"
            >
              <ChevronLeft />
            </button>
            <button 
              onClick={next}
              className="w-12 h-12 rounded-full border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/10 transition-colors"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
