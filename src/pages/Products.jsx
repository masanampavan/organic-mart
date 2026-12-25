import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Search, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Background3D from '../components/Background3D';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  }, []);

  const categories = ['All', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="relative min-h-screen pt-24 pb-20">
      <Background3D />
      <div className="relative z-10 container-custom">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Our <span className="emerald-text">Organic</span> <span className="gold-text">Collections</span>
          </h1>
          
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500/50 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-dark-800/50 border border-emerald-500/20 rounded-full pl-12 pr-6 py-3 focus:outline-none focus:border-emerald-500/50"
              />
            </div>
            
            <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-2 rounded-full border transition-all whitespace-nowrap ${
                    selectedCategory === cat 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-emerald-500/20 hover:border-emerald-500/50 text-emerald-100/70'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="product-card p-6 flex flex-col group cursor-pointer"
              >
                <Link to={`/product/${product._id}`}>
                  <div className="relative aspect-square mb-6 bg-dark-900/50 rounded-2xl flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-500">
                    {product.image?.startsWith('/uploads/') ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-7xl">{product.image}</span>
                    )}
                  </div>
                </Link>
                
                <Link to={`/product/${product._id}`}>
                  <h4 className="text-lg font-bold mb-1 text-emerald-50 hover:text-emerald-400 transition-colors">{product.name}</h4>
                </Link>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-emerald-500">{product.category}</p>
                  <p className="text-xs text-gold-500/60 font-medium">{product.weight || '500g'}</p>
                </div>
                
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex flex-col">
                    {product.originalPrice && (
                      <span className="text-xs text-emerald-100/30 line-through">{product.originalPrice}</span>
                    )}
                    <span className="text-xl font-bold gold-text">{product.price}</span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product);
                    }}
                    className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 hover:scale-110 active:scale-95 transition-all"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
