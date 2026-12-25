import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Truck, FlaskConical, HeartPulse } from 'lucide-react';

const benefits = [
  {
    title: '100% Organic',
    desc: 'Certified organic products directly from trusted farms.',
    icon: <ShieldCheck className="w-8 h-8" />,
    color: 'emerald'
  },
  {
    title: 'Farm Fresh',
    desc: 'Harvested at peak ripeness and delivered within 48 hours.',
    icon: <Truck className="w-8 h-8" />,
    color: 'gold'
  },
  {
    title: 'No Chemicals',
    desc: 'Strictly zero pesticides, chemicals, or artificial preservatives.',
    icon: <FlaskConical className="w-8 h-8" />,
    color: 'emerald'
  },
  {
    title: 'Healthy Living',
    desc: 'Wholesome nutrition to power your modern lifestyle.',
    icon: <HeartPulse className="w-8 h-8" />,
    color: 'gold'
  }
];

const Benefits = () => {
  return (
    <section id="benefits" className="section-padding">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h2 className="text-sm font-bold text-gold-500 uppercase tracking-[0.3em] mb-4">Why Choose Us</h2>
          <h3 className="text-4xl font-bold">Nature's <span className="emerald-text">Promise</span></h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="glass-card p-8 border-emerald-500/10 hover:border-emerald-500/30 transition-all group"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 ${
                benefit.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-gold-500/10 text-gold-500'
              }`}>
                {benefit.icon}
              </div>
              <h4 className="text-xl font-bold mb-3">{benefit.title}</h4>
              <p className="text-sm text-emerald-100/50 leading-relaxed">
                {benefit.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;
