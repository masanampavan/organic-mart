import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, User, Menu, X, Leaf } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const { cartCount, setIsCartOpen } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const checkAdminSession = async () => {
      try {
        const response = await fetch('/api/admin/session');
        if (isMounted) setIsAdminAuthenticated(response.ok);
      } catch {
        if (isMounted) setIsAdminAuthenticated(false);
      }
    };

    checkAdminSession();
    window.addEventListener('admin-auth-change', checkAdminSession);
    return () => {
      isMounted = false;
      window.removeEventListener('admin-auth-change', checkAdminSession);
    };
  }, []);

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'py-3 bg-dark-900/80 backdrop-blur-md border-b border-emerald-500/20 shadow-lg shadow-emerald-500/5' : 'py-6 bg-transparent'
      }`}
    >
      <div className="container-custom flex items-center justify-between">
        <Link to="/">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-gold-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              <span className="emerald-text">Pure</span> <span className="gold-text">Harvest</span>
            </span>
          </motion.div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-emerald-100/70 hover:text-emerald-400 transition-colors">Home</Link>
          <Link to="/products" className="text-sm font-medium text-emerald-100/70 hover:text-emerald-400 transition-colors">Products</Link>
          <a href="/#benefits" className="text-sm font-medium text-emerald-100/70 hover:text-emerald-400 transition-colors">Benefits</a>
          <a href="/#testimonials" className="text-sm font-medium text-emerald-100/70 hover:text-emerald-400 transition-colors">Testimonials</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsCartOpen(true)}
            className="p-2 text-emerald-100/70 hover:text-emerald-400 relative"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold-500 text-dark-900 text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-dark-900 animate-pulse-glow">
                {cartCount}
              </span>
            )}
          </motion.button>

          <Link to="/profile">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 text-gold-500 hover:text-gold-400"
            >
              <User className="w-5 h-5" />
            </motion.button>
          </Link>

          {isAdminAuthenticated && (
            <Link to="/admin" className="p-2 text-emerald-100/30 hover:text-emerald-400 transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-widest">Admin</span>
            </Link>
          )}
          
          <Link to="/products">
            <motion.button className="glow-btn px-6 py-2 rounded-full font-semibold text-sm">
              <span>Shop Now</span>
            </motion.button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-emerald-100"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="md:hidden bg-dark-800 border-b border-emerald-500/20"
        >
          <div className="flex flex-col p-4 gap-4">
            {['Home', 'Products', 'Benefits', 'Testimonials', 'About'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`}
                className="text-lg font-medium text-emerald-100 py-2 border-b border-emerald-500/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;
