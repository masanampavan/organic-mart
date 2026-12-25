import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, MapPin, Star, Edit3, Plus, Trash2, CheckCircle, ChevronRight, MessageSquare, History, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Background3D from '../components/Background3D';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState(localStorage.getItem('userEmail') || '');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(!localStorage.getItem('userEmail'));
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Review Modal State
  const [reviewModal, setReviewModal] = useState({ open: false, product: null });
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

  // Address Modal State
  const [addressModal, setAddressModal] = useState({ open: false, index: -1 });
  const [addressData, setAddressData] = useState({ houseName: '', street: '', pincode: '' });

  useEffect(() => {
    if (email) {
      fetchProfile();
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [email]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name: email.split('@')[0] })
      });
      const data = await res.json();
      setUser(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/user/orders/${email}`);
      const data = await res.json();
      setOrders(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    localStorage.setItem('userEmail', email);
    setIsLoginModalOpen(false);
    setLoading(true);
    fetchProfile();
    fetchOrders();
  };

  const handleLogout = () => {
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    window.dispatchEvent(new Event('user-auth-change'));
    navigate('/', { replace: true });
  };

  const submitReview = async (e) => {
    e.preventDefault();
    const productId = reviewModal.product?.productId || reviewModal.product?._id;
    
    if (!productId) {
      alert('Cannot link review: Product ID missing in order record.');
      setReviewModal({ open: false, product: null });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: user?.name || email.split('@')[0],
          rating: reviewData.rating,
          comment: reviewData.comment
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit review');
      }
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setReviewModal({ open: false, product: null });
        setReviewData({ rating: 5, comment: '' });
      }, 1500);
    } catch (err) {
      console.error('Review Submission Error:', err);
      alert(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    let newAddresses = [...(user.addresses || [])];
    if (addressModal.index === -1) {
      newAddresses.push(addressData);
    } else {
      newAddresses[addressModal.index] = addressData;
    }

    try {
      const res = await fetch('/api/user/address', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, addresses: newAddresses })
      });
      const data = await res.json();
      setUser(data);
      setAddressModal({ open: false, index: -1 });
      setAddressData({ houseName: '', street: '', pincode: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const deleteAddress = async (index) => {
    const newAddresses = user.addresses.filter((_, i) => i !== index);
    try {
      const res = await fetch('/api/user/address', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, addresses: newAddresses })
      });
      const data = await res.json();
      setUser(data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
    </div>
  );

  return (
    <div className="relative min-h-screen pt-32 pb-20">
      <Background3D />
      <div className="relative z-10 container-custom">
        
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 to-gold-500 flex items-center justify-center text-3xl font-bold shadow-2xl shadow-emerald-500/20 capitalize">
              {user?.name?.[0] || 'U'}
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome, <span className="gold-text capitalize">{user?.name || 'User'}</span></h1>
              <p className="text-emerald-100/40 font-medium">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="px-6 py-2 rounded-full border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-all text-sm font-bold">
            Sign Out
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-8 border-b border-white/5 mb-12">
          {['orders', 'addresses'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-bold uppercase tracking-widest relative transition-colors ${
                activeTab === tab ? 'text-emerald-500' : 'text-emerald-100/40 hover:text-emerald-100'
              }`}
            >
              <div className="flex items-center gap-2">
                {tab === 'orders' ? <History size={18} /> : <MapPin size={18} />}
                {tab}
              </div>
              {activeTab === tab && (
                <motion.div layoutId="profileTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="min-h-[400px]">
          {activeTab === 'orders' ? (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <div className="text-center py-20 glass-card">
                  <Package size={48} className="mx-auto text-emerald-100/10 mb-4" />
                  <p className="text-emerald-100/40">No orders found yet. <Link to="/products" className="text-emerald-500 font-bold underline">Start shopping!</Link></p>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="glass-card overflow-hidden">
                    <div className="p-6 border-b border-white/5 bg-white/5 flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <p className="text-xs text-emerald-100/30 font-bold uppercase tracking-widest mb-1">Order ID</p>
                        <p className="font-mono text-emerald-500 text-sm">{order._id}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-emerald-100/30 font-bold uppercase tracking-widest mb-1">Status</p>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'Delivered' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                            order.status === 'Shipped' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                            'bg-gold-500/10 text-gold-500 border border-gold-500/20'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <button
                          onClick={() => navigate(`/track/${order._id}`)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all text-xs font-bold"
                        >
                          <Truck size={14} />
                          Track Delivery
                        </button>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="space-y-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-lg bg-dark-800 flex items-center justify-center overflow-hidden">
                                {item.image?.startsWith('/uploads/') ? (
                                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-xl">{item.image}</span>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-sm tracking-tight">{item.name}</p>
                                <p className="text-xs text-emerald-100/40">Qty: {item.quantity} × {item.price}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => setReviewModal({ open: true, product: item })}
                              className="flex items-center gap-2 text-xs font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
                            >
                              <MessageSquare size={14} /> Write Review
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="mt-6 pt-6 border-t border-white/5 flex justify-between items-center">
                         <p className="text-xs text-emerald-100/30">{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                         <p className="font-bold gold-text">Total: ₹{order.total.toFixed(2)}</p>
                      </div>
                      <p className="mt-3 text-xs text-emerald-100/50">
                        Payment: {order.paymentMethod === 'Demo' ? 'Online payment (simulated)' : order.paymentMethod === 'Razorpay' ? 'Online payment' : 'Cash on delivery'}
                        {' · '}{order.paymentStatus || 'Pay on delivery'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
               {(user?.addresses || []).map((addr, idx) => (
                 <div key={idx} className="glass-card p-6 border-emerald-500/10 relative group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <MapPin size={20} />
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setAddressData(addr);
                            setAddressModal({ open: true, index: idx });
                          }}
                          className="p-2 hover:bg-white/5 rounded-lg text-emerald-500"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => deleteAddress(idx)}
                          className="p-2 hover:bg-white/5 rounded-lg text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-bold text-lg mb-1">{addr.houseName}</h4>
                    <p className="text-emerald-100/60 text-sm leading-relaxed mb-4">{addr.street}</p>
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-100/30 uppercase tracking-widest">
                      <CheckCircle size={12} /> {addr.pincode}
                    </div>
                 </div>
               ))}
               <button 
                 onClick={() => {
                  setAddressData({ houseName: '', street: '', pincode: '' });
                  setAddressModal({ open: true, index: -1 });
                 }}
                 className="glass-card p-6 border-dashed border-emerald-500/30 flex flex-col items-center justify-center gap-4 hover:bg-emerald-500/5 transition-all group"
               >
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                    <Plus size={24} />
                  </div>
                  <span className="font-bold text-emerald-100/40">Add New Address</span>
               </button>
            </div>
          )}
        </div>
      </div>

      {/* Login Modal */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative bg-dark-900 border border-emerald-500/20 p-8 rounded-3xl w-full max-w-md shadow-2xl"
            >
              <h2 className="text-3xl font-bold mb-2">Access <span className="gold-text">Profile</span></h2>
              <p className="text-emerald-100/40 mb-8">Enter your email to view order history and saved addresses.</p>
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-emerald-500 mb-2">Email Address</label>
                  <input 
                    required
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 focus:border-emerald-500 outline-none transition-all"
                    placeholder="name@example.com"
                  />
                </div>
                <button type="submit" className="glow-btn w-full py-4 rounded-xl font-bold text-lg">
                  Continue
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {reviewModal.open && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setReviewModal({ open: false, product: null })} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative bg-dark-900 border border-emerald-500/20 p-8 rounded-3xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Star className="text-gold-500" fill="currentColor" /> 
                  Product Review
                </h2>
                <div className="flex items-center gap-4 mb-8 p-4 glass-card">
                   <div className="w-16 h-16 rounded-xl bg-dark-800 flex items-center justify-center overflow-hidden">
                     {reviewModal.product.image?.startsWith('/uploads/') ? (
                       <img src={reviewModal.product.image} alt={reviewModal.product.name} className="w-full h-full object-cover" />
                     ) : (
                       <span className="text-4xl">{reviewModal.product.image}</span>
                     )}
                   </div>
                   <p className="font-bold">{reviewModal.product.name}</p>
                </div>
                <form onSubmit={submitReview} className="space-y-6">
                   {showSuccess ? (
                     <motion.div 
                       initial={{ scale: 0.8, opacity: 0 }}
                       animate={{ scale: 1, opacity: 1 }}
                       className="py-12 flex flex-col items-center justify-center gap-4 text-emerald-500"
                     >
                       <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
                          <CheckCircle size={32} />
                       </div>
                       <p className="font-bold text-lg">Review Submitted!</p>
                     </motion.div>
                   ) : (
                     <>
                       <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-emerald-500 mb-2">Rating</label>
                          <div className="flex gap-4">
                            {[1, 2, 3, 4, 5].map(num => (
                              <button 
                                key={num}
                                type="button"
                                onClick={() => setReviewData({...reviewData, rating: num})}
                                className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-all ${reviewData.rating === num ? 'bg-gold-500 text-dark-900 scale-110 shadow-lg shadow-gold-500/20' : 'bg-white/5 text-gold-500 hover:bg-gold-500/10'}`}
                              >
                                {num}
                              </button>
                            ))}
                          </div>
                       </div>
                       <div>
                          <label className="block text-xs font-bold uppercase tracking-widest text-emerald-500 mb-2">Comment</label>
                          <textarea 
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 h-32 outline-none focus:border-emerald-500"
                            placeholder="Tell us what you liked..."
                            value={reviewData.comment}
                            onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
                          />
                       </div>
                       <button 
                         type="submit" 
                         disabled={isSubmitting}
                         className={`glow-btn w-full py-4 rounded-xl font-bold ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                       >
                         {isSubmitting ? 'Submitting...' : 'Submit Review'}
                       </button>
                     </>
                   )}
                </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Address Modal */}
      <AnimatePresence>
        {addressModal.open && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setAddressModal({ open: false, index: -1 })} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative bg-dark-900 border border-emerald-500/20 p-8 rounded-3xl w-full max-w-md">
                 <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
                   <MapPin className="text-emerald-500" /> 
                   {addressModal.index === -1 ? 'Add New Address' : 'Edit Address'}
                 </h2>
                 <form onSubmit={saveAddress} className="space-y-4">
                    <input 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-emerald-500" 
                      placeholder="House / Building Name"
                      value={addressData.houseName}
                      onChange={(e) => setAddressData({...addressData, houseName: e.target.value})}
                    />
                    <input 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-emerald-500" 
                      placeholder="Street Address"
                      value={addressData.street}
                      onChange={(e) => setAddressData({...addressData, street: e.target.value})}
                    />
                    <input 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-4 outline-none focus:border-emerald-500" 
                      placeholder="Pincode"
                      value={addressData.pincode}
                      onChange={(e) => setAddressData({...addressData, pincode: e.target.value})}
                    />
                    <button type="submit" className="glow-btn w-full py-4 rounded-xl font-bold mt-4">Save Address</button>
                 </form>
              </motion.div>
           </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Profile;
