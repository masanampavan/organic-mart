import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const BestSellers = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/products/best-sellers')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching best sellers:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return null;

  return (
    <section id="bestsellers" className="section-padding bg-dark-900 overflow-hidden">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-xl">
            <h2 className="text-sm font-bold text-emerald-500 uppercase tracking-[0.3em] mb-4">Customer Favorites</h2>
            <h3 className="text-4xl md:text-5xl font-bold italic mb-6">Best <span className="gold-text">Sellers</span></h3>
            <p className="text-emerald-100/50 leading-relaxed">
              Discover the products our community loves most. These staples are high in demand and consistently rated 5 stars for purity and taste.
            </p>
          </div>
          <Link to="/products">
            <button className="gold-btn px-8 py-4 rounded-full font-bold text-sm flex items-center gap-3 group whitespace-nowrap">
              View All Products
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="glass-card-gold p-6 group cursor-pointer border-gold-500/10 hover:border-gold-500/30 flex flex-col h-full"
              onClick={() => navigate(`/product/${item._id}`)}
            >
              <div className="relative aspect-square mb-6 bg-gold-500/5 rounded-2xl flex items-center justify-center overflow-hidden group-hover:bg-gold-500/10 transition-colors">
                {item.image?.startsWith('/uploads/') ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                ) : (
                  <span className="text-6xl group-hover:scale-110 transition-transform duration-500">{item.image}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {(item.tags || []).slice(0, 2).map(tag => (
                  <span key={tag} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-gold-500/10 text-gold-500 border border-gold-500/20 uppercase tracking-wider">
                    {tag}
                  </span>
                ))}
              </div>
              <h4 className="text-lg font-bold mb-4 line-clamp-2 text-emerald-50 h-[3.5rem]">{item.name}</h4>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xl font-bold gold-text">{item.price}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(item);
                  }}
                  className="p-3 rounded-xl bg-gold-500 text-dark-900 hover:bg-white hover:text-gold-600 transition-all shadow-lg shadow-gold-500/20 active:scale-95"
                >
                  <ShoppingCart className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BestSellers;
