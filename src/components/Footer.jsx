import React from 'react';
import { Leaf, Twitter, Instagram, Facebook, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="pt-20 pb-10 border-t border-emerald-500/10">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                <Leaf className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                <span className="emerald-text">Pure</span> <span className="gold-text">Harvest</span>
              </span>
            </div>
            <p className="text-sm text-emerald-100/40 leading-relaxed">
              Resurrecting traditional farming wisdom for the modern world. Every grain we sell is a testament to purity and health.
            </p>
            <div className="flex items-center gap-4">
              {[Twitter, Instagram, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-emerald-400 hover:bg-emerald-500 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Quick Navigation</h4>
            <ul className="space-y-4">
              {['Home', 'Products', 'Benefits', 'Testimonials', 'About Us'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-emerald-100/40 hover:text-emerald-400 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Popular Grains</h4>
            <ul className="space-y-4">
              {['Finger Millet', 'Pearl Millet', 'Foxtail Millet', 'Kodo Millet', 'Little Millet'].map(item => (
                <li key={item}>
                  <a href="#" className="text-sm text-emerald-100/40 hover:text-emerald-400 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-lg font-bold text-white">Contact Info</h4>
            <div className="flex items-start gap-4 text-sm text-emerald-100/40">
              <MapPin className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>thulasipakala, chintur, asr dist, <br />Andhra Pradesh, India</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-emerald-100/40">
              <Phone className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>+91 76708 32267</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-emerald-100/40">
              <Mail className="w-5 h-5 text-emerald-500 shrink-0" />
              <span>pavankumar16261626@gmail.com</span>
            </div>
          </div>
        </div>

        <div className="pt-10 border-t border-emerald-500/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] text-emerald-100/30 uppercase tracking-[0.2em]">
            © 2026 Rajeswari’s Pure Harvest. All Rights Reserved.
          </p>
          <div className="flex gap-8 text-[10px] text-emerald-100/30 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-emerald-500">Privacy Policy</a>
            <a href="#" className="hover:text-emerald-500">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
