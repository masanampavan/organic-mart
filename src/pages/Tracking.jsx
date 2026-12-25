import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, Clock, MapPin, ArrowLeft } from 'lucide-react';
import Background3D from '../components/Background3D';

const Tracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const loadOrder = () => {
      fetch(`/api/orders/${id}`)
        .then(res => {
          if (!res.ok) throw new Error('Order not found');
          return res.json();
        })
        .then(data => {
          if (active) {
            setOrder(data);
            setLoading(false);
            setError(null);
          }
        })
        .catch(err => {
          if (active) {
            setError(err.message);
            setLoading(false);
          }
        });
    };
    loadOrder();
    const interval = window.setInterval(loadOrder, 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [id]);

  const orderStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
  const currentStep = Math.max(0, orderStatuses.indexOf(order?.status));
  const steps = [
    { label: 'Order Placed', icon: Package },
    { label: 'Processing', icon: Clock },
    { label: 'Shipped', icon: Truck },
    { label: 'Delivered', icon: CheckCircle }
  ].map((step, index) => ({
    ...step,
    status: index <= currentStep ? 'completed' : index === currentStep + 1 ? 'current' : 'upcoming'
  }));

  // Store's pincode (Rajeswari's Pure Harvest — Hyderabad area)
  const STORE_PINCODE = '500001';

  // Estimate delivery days based on pincode distance zones
  const getDeliveryZone = (customerPincode) => {
    if (!customerPincode) return { days: 4, zone: 'Standard', color: 'text-gold-500' };

    const storePre3 = STORE_PINCODE.substring(0, 3);
    const storePre2 = STORE_PINCODE.substring(0, 2);
    const storeFirst = STORE_PINCODE[0];
    const custPre3 = customerPincode.substring(0, 3);
    const custPre2 = customerPincode.substring(0, 2);
    const custFirst = customerPincode[0];

    if (custPre3 === storePre3) {
      return { days: 1, zone: 'Local', color: 'text-emerald-400' };
    } else if (custPre2 === storePre2) {
      return { days: 2, zone: 'Same Region', color: 'text-emerald-500' };
    } else if (custFirst === storeFirst) {
      return { days: 4, zone: 'Nearby State', color: 'text-gold-500' };
    } else if (Math.abs(parseInt(custFirst) - parseInt(storeFirst)) <= 2) {
      return { days: 5, zone: 'Interstate', color: 'text-orange-400' };
    } else {
      return { days: 7, zone: 'Pan India', color: 'text-red-400' };
    }
  };

  const getEstimatedDate = (created, pincode) => {
    const zone = getDeliveryZone(pincode);
    const date = new Date(created);
    date.setDate(date.getDate() + zone.days);
    return {
      dateStr: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      zone: zone.zone,
      days: zone.days,
      color: zone.color
    };
  };

  if (loading) return <div className="min-h-screen pt-32 text-center text-emerald-500">Locating your order...</div>;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="glass-card p-12 text-center space-y-4 border-red-500/20">
        <h2 className="text-2xl font-bold text-red-400">Oops! {error}</h2>
        <button onClick={() => navigate('/products')} className="emerald-btn px-6 py-2 rounded-full">Explore Catalog</button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen pt-32 pb-20">
      <Background3D />
      <div className="relative z-10 container-custom max-w-4xl">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-emerald-100/40 hover:text-emerald-400 transition-colors mb-8"
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="glass-card p-8 border-emerald-500/20 overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
            <div>
              <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Order Tracking</p>
              <h1 className="text-2xl font-bold">ID: <span className="gold-text uppercase">{id.slice(-8)}</span></h1>
            </div>
            {/* Dynamic Delivery Estimate */}
            {(() => {
              const est = getEstimatedDate(order.createdAt, order.customerInfo?.pincode);
              return (
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <Truck size={14} className="text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-100/60 uppercase tracking-wider">Expected Delivery</span>
                    <span className="text-sm font-bold text-white">{est.dateStr}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className={`font-bold ${est.color}`}>{est.zone}</span>
                    <span className="text-emerald-100/30">·</span>
                    <span className="text-emerald-100/50">{est.days === 1 ? '1 business day' : `${est.days} business days`}</span>
                    {order.customerInfo?.pincode && (
                      <>
                        <span className="text-emerald-100/30">·</span>
                        <span className="text-emerald-100/40">PIN {order.customerInfo.pincode}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Tracking Timeline */}
          <div className="relative mb-16 px-4">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-dark-700 -translate-y-1/2 hidden md:block"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
              {steps.map((step, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${
                    step.status === 'completed' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 
                    step.status === 'current' ? 'bg-gold-500 text-dark-900 animate-pulse' : 
                    'bg-dark-700 text-emerald-100/20'
                  }`}>
                    <step.icon size={20} />
                  </div>
                  <p className={`text-xs font-bold uppercase tracking-tight text-center ${
                    step.status !== 'upcoming' ? 'text-white' : 'text-emerald-100/20'
                  }`}>{step.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 border-t border-emerald-500/10 pt-8">
            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2"><MapPin size={16} className="text-emerald-500" /> Shipping To</h3>
              <div className="text-sm text-emerald-100/60 leading-relaxed">
                <p className="font-bold text-white">{order.customerInfo.name}</p>
                <p>{order.customerInfo.houseName}</p>
                <p>{order.customerInfo.address}</p>
                <p>PIN: {order.customerInfo.pincode}</p>
                <p className="mt-2">Phone: {order.customerInfo.phone}</p>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-bold">Order Summary</h3>
              <div className="space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-emerald-100/60">{item.name} x {item.quantity}</span>
                    <span className="font-bold text-white">{item.price}</span>
                  </div>
                ))}
                <div className="border-t border-emerald-500/10 mt-2 pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="gold-text">₹{order.total.toFixed(2)}</span>
                </div>
                <div className="pt-3 text-xs text-emerald-100/60">
                  <p>Payment: {order.paymentMethod === 'Demo' ? 'Online payment (simulated)' : order.paymentMethod === 'Razorpay' ? 'Online payment' : 'Cash on delivery'}</p>
                  <p>Payment status: {order.paymentStatus || 'Pay on delivery'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tracking;
