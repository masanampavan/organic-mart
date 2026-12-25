import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, ArrowLeft, ShieldCheck, Truck, RotateCcw, Package, MessageSquare, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Background3D from '../components/Background3D';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [userPincode, setUserPincode] = useState('');
  const [guestPincode, setGuestPincode] = useState('');

  // Store pincode (Hyderabad)
  const STORE_PINCODE = '500001';

  // On mount: try to get user's pincode from their last order
  useEffect(() => {
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
      fetch(`/api/user/orders/${userEmail}`)
        .then(res => res.json())
        .then(orders => {
          if (orders && orders.length > 0 && orders[0].customerInfo?.pincode) {
            setUserPincode(orders[0].customerInfo.pincode);
          }
        })
        .catch(() => {});
    }
  }, []);

  // Calculate delivery zone and expected date (min 3 days)
  const getDeliveryEstimate = (pincode) => {
    let days = 5; // default
    let zone = 'Standard';
    let color = 'text-gold-500';

    if (pincode) {
      const storePre3 = STORE_PINCODE.substring(0, 3);
      const storePre2 = STORE_PINCODE.substring(0, 2);
      const storeFirst = STORE_PINCODE[0];
      const custPre3 = pincode.substring(0, 3);
      const custPre2 = pincode.substring(0, 2);
      const custFirst = pincode[0];

      if (custPre3 === storePre3) { days = 3; zone = 'Local'; color = 'text-emerald-400'; }
      else if (custPre2 === storePre2) { days = 3; zone = 'Same Region'; color = 'text-emerald-500'; }
      else if (custFirst === storeFirst) { days = 4; zone = 'Nearby State'; color = 'text-gold-500'; }
      else if (Math.abs(parseInt(custFirst) - parseInt(storeFirst)) <= 2) { days = 5; zone = 'Interstate'; color = 'text-orange-400'; }
      else { days = 7; zone = 'Pan India'; color = 'text-red-400'; }
    }

    days = Math.max(3, days); // Minimum 3 days always
    const date = new Date();
    date.setDate(date.getDate() + days);
    const dateStr = date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    return { days, zone, color, dateStr };
  };

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching product:', err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
      <h2 className="text-4xl font-bold mb-4">Product <span className="gold-text">Not Found</span></h2>
      <button onClick={() => navigate('/products')} className="glow-btn px-8 py-3 rounded-full font-bold">Back to Shop</button>
    </div>
  );

  return (
    <div className="relative min-h-screen pt-32 pb-20">
      <Background3D />
      <div className="relative z-10 container-custom">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-emerald-500 font-bold mb-8 hover:text-emerald-400 transition-colors"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Product Image */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-12 aspect-square flex items-center justify-center border-emerald-500/20 sticky top-32 overflow-hidden"
          >
            <div className={`animate-float ${product.image?.startsWith('/uploads/') ? 'w-full h-full' : 'text-[10rem]'}`}>
              {product.image?.startsWith('/uploads/') ? (
                <img src={product.image} alt={product.name} className="w-full h-full object-contain" />
              ) : (
                product.image
              )}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div>
              <div className="flex items-center gap-4 mb-4">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold uppercase tracking-wider border border-emerald-500/20">
                  {product.category}
                </span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-gold-500 text-gold-500" />
                  <span className="text-sm font-bold text-emerald-50">{product.rating}</span>
                  <span className="text-xs text-emerald-100/30">({product.reviews?.length || 0} reviews)</span>
                </div>
              </div>
              
              <h1 className="text-5xl font-bold mb-4 leading-tight">{product.name}</h1>
              <div className="flex items-end gap-4 mb-6">
                <p className="text-4xl font-bold gold-text mb-2">₹{product.price.replace('₹', '')}</p>
                {product.originalPrice && (
                  <p className="text-emerald-100/40 line-through text-sm">₹{product.originalPrice.replace('₹', '')}</p>
                )}
                <span className="text-sm text-emerald-500 font-bold mb-1 ml-2 tracking-wide uppercase">{product.weight}</span>
              </div>
              
              <p className="text-emerald-100/60 leading-relaxed text-lg">
                {product.description || `Experience the pure essence of nature with our ${product.name}. Sourced with integrity, this premium ${product.category.toLowerCase()} offering is a testament to sustainable organic farming.`}
              </p>
            </div>

            {/* Tags & Benefits */}
            <div className="flex flex-wrap gap-3">
              {product.tags?.map((tag, i) => (
                <span key={i} className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-emerald-100/60">
                  {tag}
                </span>
              ))}
            </div>

            {/* Quick Benefits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {product.benefits?.slice(0, 4).map((benefit, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span className="text-sm text-emerald-100/80 font-medium">{benefit}</span>
                </div>
              ))}
            </div>

            {/* Purchase Options */}
            <div className="pt-8 border-t border-white/5 flex flex-wrap items-center gap-6">
              <div className="flex items-center bg-dark-800 rounded-full border border-emerald-500/30 p-1">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center text-emerald-500 hover:text-white transition-colors"
                >-</button>
                <span className="w-12 text-center font-bold text-white">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 flex items-center justify-center text-emerald-500 hover:text-white transition-colors"
                >+</button>
              </div>

              <button 
                onClick={() => {
                  addToCart(product, quantity);
                }}
                className="glow-btn flex-1 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-3"
              >
                <ShoppingCart size={22} />
                <span>Add to Cart</span>
              </button>
            </div>

            {/* Dynamic Delivery Estimate */}
            {(() => {
              const activePincode = userPincode || (guestPincode.length === 6 ? guestPincode : '');
              const est = activePincode ? getDeliveryEstimate(activePincode) : null;
              return (
                <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Truck size={16} className="text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-100/60 uppercase tracking-widest">Estimated Delivery</span>
                    {est && <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full border ${est.color} border-current bg-current/10`}>{est.zone}</span>}
                  </div>

                  {est ? (
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xl font-bold text-white">{est.dateStr}</p>
                        <p className="text-xs text-emerald-100/40 mt-0.5">{est.days} business days · PIN {activePincode}</p>
                      </div>
                      {!userPincode && (
                        <button
                          onClick={() => setGuestPincode('')}
                          className="text-xs text-emerald-500 underline hover:text-emerald-400"
                        >
                          Change
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-emerald-100/50">Enter your pincode to check delivery date</p>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" />
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="Enter 6-digit Pincode"
                            value={guestPincode}
                            onChange={(e) => setGuestPincode(e.target.value.replace(/\D/g, ''))}
                            className="w-full pl-8 pr-4 py-2.5 bg-dark-800/70 border border-emerald-500/20 rounded-xl text-sm text-white placeholder:text-emerald-100/30 focus:outline-none focus:border-emerald-500/50 tracking-widest"
                          />
                        </div>
                      </div>
                      {guestPincode.length > 0 && guestPincode.length < 6 && (
                        <p className="text-xs text-emerald-100/30">{6 - guestPincode.length} more digits needed</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Tabs */}
            <div className="pt-12">
              <div className="flex border-b border-white/5 gap-8">
                {['description', 'reviews'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${
                      activeTab === tab ? 'text-emerald-500' : 'text-emerald-100/40 hover:text-emerald-100'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
                    )}
                  </button>
                ))}
              </div>

              <div className="py-8">
                <AnimatePresence mode="wait">
                  {activeTab === 'description' ? (
                    <motion.div
                      key="desc"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      <h4 className="text-xl font-bold flex items-center gap-2">
                        <Package className="text-emerald-500" size={20} />
                        Product Deep-Dive
                      </h4>
                      <p className="text-emerald-100/60 leading-relaxed">
                        Our {product.name} is meticulously selected to ensure clinical-grade purity and peak nutritional density. 
                        Being an organic pioneer, Rajeswari’s Pure Harvest ensures that no synthetic pesticides or fertilizers ever touch our crops.
                      </p>
                      <ul className="grid grid-cols-2 gap-x-8 gap-y-4 pt-4">
                        {['100% Organic', 'No Added Preservatives', 'Rich in Micronutrients', 'Sustainably Farmed'].map((item, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm text-emerald-100/40">
                             <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
                             {item}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="reviews"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center justify-between">
                         <h4 className="text-xl font-bold flex items-center gap-2">
                          <MessageSquare className="text-emerald-500" size={20} />
                          Customer Stories
                        </h4>
                      </div>
                      
                      {product.reviews && product.reviews.length > 0 ? (
                        <div className="space-y-6">
                          <div className={`space-y-6 ${showAllReviews ? 'max-h-[500px] overflow-y-auto pr-4 custom-scrollbar' : ''}`}>
                            {(showAllReviews ? [...(product.reviews || [])].reverse() : [...(product.reviews || [])].reverse().slice(0, 3)).map((rev, i) => (
                              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold">
                                      {rev.user[0]}
                                    </div>
                                    <div>
                                      <p className="font-bold text-white">{rev.user}</p>
                                      <p className="text-[10px] text-emerald-100/30 uppercase tracking-widest">Verified Buyer</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, j) => (
                                      <Star key={j} className={`w-3 h-3 ${j < rev.rating ? 'fill-gold-500 text-gold-500' : 'text-white/10'}`} />
                                    ))}
                                  </div>
                                </div>
                                <p className="text-emerald-100/70 italic text-sm leading-relaxed">"{rev.comment}"</p>
                                <p className="text-[10px] text-white/10 mt-4 text-right">{new Date(rev.date).toLocaleDateString()}</p>
                              </div>
                            ))}
                          </div>
                          
                          {product.reviews.length > 3 && (
                            <button 
                              onClick={() => setShowAllReviews(!showAllReviews)}
                              className="w-full py-4 rounded-xl border border-dashed border-emerald-500/20 text-emerald-500 font-bold hover:bg-emerald-500/5 transition-colors"
                            >
                              {showAllReviews ? 'Show Less' : `More Reviews (${product.reviews.length - 3} more)`}
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
                          <MessageSquare className="mx-auto text-emerald-100/20 mb-4" size={40} />
                          <p className="text-emerald-100/40">No reviews yet. Be the first to share your experience!</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Value Props */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          {[
            { icon: Truck, title: 'Swift Farm Delivery', desc: 'Direct from field to kitchen within days.' },
            { icon: ShieldCheck, title: 'Purity Assured', desc: 'Rigorous testing for zero pesticide residue.' },
            { icon: RotateCcw, title: 'Quality Guarantee', desc: 'Not satisfied? We will make it right, naturally.' }
          ].map((item, i) => (
            <div key={i} className="glass-card p-8 border-emerald-500/10 text-center">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <item.icon className="text-emerald-500" size={24} />
              </div>
              <h4 className="font-bold mb-2">{item.title}</h4>
              <p className="text-sm text-emerald-100/40">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
