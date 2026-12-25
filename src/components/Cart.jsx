import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import OTPLoginModal from './OTPLoginModal';

const Cart = () => {
  const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, cartTotal } = useCart();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleCheckoutCheck = () => {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
      setIsLoginModalOpen(true);
    } else {
      setIsCartOpen(false);
      navigate('/checkout');
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000]"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-dark-900 border-l border-emerald-500/20 z-[1001] shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-emerald-500/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-emerald-500 w-6 h-6" />
                <h2 className="text-xl font-bold">Your <span className="gold-text">Cart</span></h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/5 flex items-center justify-center">
                    <ShoppingBag className="w-10 h-10 text-emerald-500/20" />
                  </div>
                  <p className="text-emerald-100/40">Your cart is empty</p>
                  <Link
                    to="/products"
                    onClick={() => setIsCartOpen(false)}
                    className="gold-btn px-6 py-2 rounded-full text-sm font-bold block"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item._id} className="flex gap-4 p-4 glass-card border-emerald-500/10">
                    <div className="w-20 h-20 bg-dark-800 rounded-xl flex items-center justify-center overflow-hidden">
                      {item.image?.startsWith('/uploads/') ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-4xl">{item.image}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-emerald-50">{item.name}</h4>
                      <p className="text-sm gold-text font-bold mb-3">{item.price}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 bg-dark-800 rounded-full px-3 py-1 border border-emerald-500/10">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            className="text-emerald-500 hover:text-emerald-400"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            className="text-emerald-500 hover:text-emerald-400"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="text-red-500/50 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-emerald-500/10 bg-emerald-500/5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100/60 font-medium">Subtotal</span>
                  <span className="text-2xl font-bold gold-text">₹{cartTotal.toFixed(2)}</span>
                </div>
                <p className="text-[10px] text-emerald-100/30 uppercase tracking-widest text-center">
                  Shipping and taxes calculated at checkout
                </p>
                <button 
                  onClick={handleCheckoutCheck}
                  className="glow-btn w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20"
                >
                  <span>Checkout Now</span>
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
      <OTPLoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLoginSuccess={(user) => {
          setIsCartOpen(false);
          navigate(user?.role === 'owner' ? '/admin' : '/checkout');
        }}
      />
    </AnimatePresence>
  );
};

export default Cart;
