import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart } from 'lucide-react';

const FeaturedProducts = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data.slice(0, 4));
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching featured products:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="section-padding text-center">
      <div className="animate-pulse text-emerald-500 font-bold">Loading Curated Gems...</div>
    </div>
  );

  return (
    <section id="products" className="section-padding bg-dark-800/50">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h2 className="text-sm font-bold text-emerald-500 uppercase tracking-[0.3em] mb-4">Our Selection</h2>
            <h3 className="text-4xl md:text-5xl font-bold">Featured <span className="gold-text">Gems</span></h3>
          </div>
          <p className="text-emerald-100/40 max-w-md">
            Meticulously sourced from local organic farms that practice sustainable agriculture.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product, index) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="product-card p-6 flex flex-col group"
            >
              <div className="relative aspect-square mb-6 bg-dark-900/50 rounded-2xl flex items-center justify-center overflow-hidden transition-transform duration-500 group-hover:scale-110">
                {product.image?.startsWith('/uploads/') ? (
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-7xl">{product.image}</span>
                )}
                <div className="absolute top-2 right-2 flex flex-col gap-2">
                   <button className="w-8 h-8 rounded-full glass-card flex items-center justify-center text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors">
                     <Heart className="w-4 h-4" />
                   </button>
                </div>
              </div>
              
              <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-gold-500 text-gold-500' : 'text-dark-600'}`} />
                ))}
                <span className="text-[10px] text-emerald-100/40 ml-1">({product.rating})</span>
              </div>

              <Link to={`/product/${product._id}`}>
                <h4 className="text-lg font-bold mb-1 text-emerald-50 hover:text-emerald-400 transition-colors">{product.name}</h4>
              </Link>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-emerald-500">{product.category}</p>
                <p className="text-xs text-gold-500/60 font-medium">{product.weight || '500g'}</p>
              </div>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex flex-col">
                  {product.originalPrice && (
                    <span className="text-xs text-emerald-100/30 line-through">{product.originalPrice}</span>
                  )}
                  <span className="text-xl font-bold gold-text">{product.price}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.preventDefault();
                    addToCart(product);
                  }}
                  className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20"
                >
                  <ShoppingCart className="w-4 h-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
