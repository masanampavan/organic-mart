import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowRight, Package, MapPin, Edit3, ChevronDown, ChevronUp } from 'lucide-react';
import Background3D from '../components/Background3D';

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail') || '';

  const [formData, setFormData] = useState({
    name: '',
    email: userEmail,
    houseName: '',
    address: '',
    pincode: '',
    phone: ''
  });
  const [savedAddress, setSavedAddress] = useState(null);
  const [isChangingAddress, setIsChangingAddress] = useState(false);
  const [isOrdered, setIsOrdered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingAddress, setFetchingAddress] = useState(!!userEmail);
  const [shippingFee, setShippingFee] = useState(40);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [demoPaymentsEnabled, setDemoPaymentsEnabled] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [demoPaymentOrder, setDemoPaymentOrder] = useState(null);

  const itemsTotal = cartTotal;
  const finalTotal = itemsTotal + parseFloat(shippingFee);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load payment options.');
        return res.json();
      })
      .then((config) => {
        setRazorpayEnabled(config.razorpayEnabled);
        setDemoPaymentsEnabled(config.demoPaymentsEnabled);
      })
      .catch((error) => console.error('Failed to load payment options:', error));

    fetch('/api/settings')
      .then(res => res.json())
      .then(settings => {
        if (settings.shippingFee) setShippingFee(parseFloat(settings.shippingFee) || 0);
      })
      .catch(err => console.error('Failed to fetch shipping fee:', err));
  }, []);

  // On mount: if user is logged in, try to fetch their last order's address
  useEffect(() => {
    if (!userEmail) {
      setFetchingAddress(false);
      return;
    }
    fetch(`/api/user/orders/${userEmail}`)
      .then(res => res.json())
      .then(orders => {
        if (orders && orders.length > 0) {
          const last = orders[0].customerInfo;
          setSavedAddress(last);
          setFormData({
            name: last.name || '',
            email: last.email || userEmail,
            houseName: last.houseName || '',
            address: last.address || '',
            pincode: last.pincode || '',
            phone: last.phone || ''
          });
        } else {
          // First order, no saved address – show form immediately
          setIsChangingAddress(true);
        }
        setFetchingAddress(false);
      })
      .catch(() => {
        setIsChangingAddress(true);
        setFetchingAddress(false);
      });
  }, [userEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem('userEmail')) {
      navigate('/', { replace: true });
      return;
    }

    setLoading(true);
    setCheckoutError('');
    const orderDetails = {
      items: cartItems.map(item => ({
        productId: item._id,
        quantity: item.quantity
      })),
      customerInfo: formData
    };
    let externalPaymentStarted = false;
    try {
      if (paymentMethod === 'Demo') {
        const response = await fetch('/api/payments/demo/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderDetails)
        });
        const paymentOrder = await response.json();
        if (!response.ok) throw new Error(paymentOrder.error || 'Could not start demo payment.');
        setDemoPaymentOrder(paymentOrder);
        setLoading(false);
        externalPaymentStarted = true;
        return;
      }

      if (paymentMethod === 'Razorpay') {
        const response = await fetch('/api/payments/razorpay/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderDetails)
        });
        const paymentOrder = await response.json();
        if (!response.ok) throw new Error(paymentOrder.error || 'Could not start online payment.');

        if (!window.Razorpay) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Could not load the secure payment form.'));
            document.body.appendChild(script);
          });
        }

        const checkout = new window.Razorpay({
          key: paymentOrder.keyId,
          amount: paymentOrder.amount,
          currency: paymentOrder.currency,
          name: "Rajeswari's Pure Harvest",
          description: 'Order payment',
          order_id: paymentOrder.razorpayOrderId,
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone
          },
          theme: { color: '#10b981' },
          handler: async (paymentResult) => {
            try {
              const verifyResponse = await fetch('/api/payments/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: paymentOrder.orderId,
                  ...paymentResult
                })
              });
              const verification = await verifyResponse.json();
              if (!verifyResponse.ok) throw new Error(verification.error || 'Payment verification failed.');
              setPlacedOrderId(verification.orderId);
              setIsOrdered(true);
              clearCart();
            } catch (error) {
              setCheckoutError(`${error.message} If money was deducted, contact support with order ${paymentOrder.orderId}.`);
            } finally {
              setLoading(false);
            }
          },
          modal: {
            ondismiss: () => setLoading(false)
          }
        });
        checkout.on('payment.failed', (event) => {
          setCheckoutError(event.error?.description || 'Payment failed. Please try again.');
          setLoading(false);
        });
        checkout.open();
        externalPaymentStarted = true;
        return;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderDetails)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to place order.');
      if (response.ok) {
        setPlacedOrderId(data._id);
        setIsOrdered(true);
        clearCart();
      }
    } catch (error) {
      console.error('Order submission failed:', error);
      setCheckoutError(error.message || 'Failed to place order. Please try again.');
    } finally {
      if (!externalPaymentStarted) setLoading(false);
    }
  };

  const completeDemoPayment = async (outcome) => {
    if (!demoPaymentOrder) return;
    setLoading(true);
    setCheckoutError('');
    try {
      const response = await fetch('/api/payments/demo/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: demoPaymentOrder.orderId, outcome })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not complete demo payment.');
      if (outcome === 'success') {
        setPlacedOrderId(result.orderId);
        setIsOrdered(true);
        clearCart();
      } else {
        setCheckoutError(
          outcome === 'cancelled'
            ? 'Demo checkout was canceled. No money was charged. You can try again or choose another payment method.'
            : 'Demo payment failed (simulated). No money was charged. You can try again or choose another payment method.'
        );
      }
      setDemoPaymentOrder(null);
    } catch (error) {
      setCheckoutError(error.message || 'Could not complete demo payment.');
    } finally {
      setLoading(false);
    }
  };

  if (!userEmail) return <Navigate to="/" replace />;

  if (isOrdered) {
    return (
      <div className="relative min-h-screen flex items-center justify-center p-6">
        <Background3D />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 glass-card p-12 max-w-lg w-full text-center space-y-6 border-emerald-500/30"
        >
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-emerald-500" />
          </div>
          <h2 className="text-4xl font-bold">Order <span className="gold-text">Placed!</span></h2>
          <p className="text-emerald-100/60 leading-relaxed">
            Thank you for choosing Rajeswari's Pure Harvest. Your order is recorded and ready to track.
          </p>
          {paymentMethod === 'Demo' && (
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              Demo checkout: payment was simulated. No money was charged.
            </p>
          )}
          {paymentMethod === 'COD' && (
            <p className="text-sm text-emerald-100/50">Payment method: Cash on delivery</p>
          )}
          <div className="flex flex-col gap-4">
            <button onClick={() => navigate(`/track/${placedOrderId}`)} className="glow-btn px-8 py-3 rounded-full font-bold inline-flex items-center gap-2 justify-center">
              <span>Track My Order</span>
              <Package size={18} />
            </button>
            <button onClick={() => navigate('/')} className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const inputCls = "w-full bg-dark-800/50 border border-emerald-500/20 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 text-white transition-colors";
  const labelCls = "text-xs font-bold text-emerald-500 uppercase tracking-widest mb-2 block";

  return (
    <div className="relative min-h-screen pt-32 pb-20">
      <Background3D />
      <div className="relative z-10 container-custom max-w-6xl">
        <h1 className="text-4xl font-bold mb-12">Complete Your <span className="gold-text">Order</span></h1>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Order Summary */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Package className="text-emerald-500" /> Order Summary
            </h3>
            <div className="glass-card border-emerald-500/10 divide-y divide-emerald-500/10 overflow-hidden">
              {cartItems.map((item) => (
                <div key={item._id} className="p-4 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-dark-800 flex items-center justify-center overflow-hidden">
                      {item.image?.startsWith('/uploads/') ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl">{item.image}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-emerald-50">{item.name}</h4>
                      <p className="text-xs text-emerald-100/40">Quantity: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold gold-text">₹{(parseFloat(item.price.replace(/[₹$]/g, '')) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-4 border-t border-white/5 space-y-2">
                <div className="flex justify-between text-emerald-100/60 text-sm">
                  <span>Items Total</span><span>₹{itemsTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-100/60 text-sm">
                  <span>Shipping Fee</span><span>₹{parseFloat(shippingFee).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mt-6 pt-6 border-t border-white/10 items-center">
                  <span className="text-lg font-bold">Total</span>
                  <div className="text-right">
                    <span className="text-3xl font-bold gold-text">₹{finalTotal.toFixed(2)}</span>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest mt-1">Order Summary</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Details */}
          <form onSubmit={handleSubmit} className="glass-card p-8 border-emerald-500/20 space-y-6">
            <h3 className="text-xl font-bold">Delivery Details</h3>

            {fetchingAddress ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500" />
              </div>
            ) : (
              <>
                {/* Show saved address card if user has previous orders */}
                {savedAddress && (
                  <div className="rounded-2xl border border-emerald-500/20 overflow-hidden">
                    <div className="p-5 bg-emerald-500/5 flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex-shrink-0 flex items-center justify-center text-emerald-500 mt-0.5">
                          <MapPin size={18} />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-widest text-emerald-500 mb-1">Delivering To</p>
                          <p className="font-bold text-emerald-50">{formData.name}</p>
                          <p className="text-sm text-emerald-100/60">{formData.houseName}, {formData.address}</p>
                          <p className="text-sm text-emerald-100/60">Pincode: {formData.pincode}</p>
                          <p className="text-sm text-emerald-100/60">{formData.phone}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsChangingAddress(v => !v)}
                        className="flex items-center gap-1.5 text-xs font-bold text-gold-500 hover:text-gold-400 transition-colors whitespace-nowrap flex-shrink-0 mt-1"
                      >
                        <Edit3 size={13} />
                        {isChangingAddress ? 'Cancel' : 'Change'}
                        {isChangingAddress ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>

                    {/* Expandable change address form */}
                    <AnimatePresence>
                      {isChangingAddress && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="p-5 border-t border-emerald-500/10 space-y-4">
                            <AddressFields formData={formData} setFormData={setFormData} inputCls={inputCls} labelCls={labelCls} required={isChangingAddress} />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* First-time user: show full form */}
                {!savedAddress && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelCls}>Full Name</label>
                      <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className={inputCls} placeholder="Enter your name" />
                    </div>
                    <div>
                      <label className={labelCls}>Email Address</label>
                      <input required type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className={inputCls} placeholder="your@email.com" />
                    </div>
                    <AddressFields formData={formData} setFormData={setFormData} inputCls={inputCls} labelCls={labelCls} />
                  </div>
                )}
              </>
            )}

            <fieldset className="space-y-3">
              <legend className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-3">Payment Method</legend>
              <label className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${paymentMethod === 'COD' ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-emerald-500/15'}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-emerald-500"
                />
                <span>
                  <span className="block font-semibold">Cash on delivery</span>
                  <span className="text-xs text-emerald-100/50">Pay when your order arrives</span>
                </span>
              </label>
              {demoPaymentsEnabled && (
                <label className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${paymentMethod === 'Demo' ? 'border-amber-500/50 bg-amber-500/10' : 'border-emerald-500/15'}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Demo"
                    checked={paymentMethod === 'Demo'}
                    onChange={() => setPaymentMethod('Demo')}
                    className="accent-emerald-500"
                  />
                  <span>
                    <span className="block font-semibold">Online payment (demo)</span>
                    <span className="text-xs text-amber-200/70">Simulate success or failure. No real payment is processed.</span>
                  </span>
                </label>
              )}
              {razorpayEnabled && (
                <label className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${paymentMethod === 'Razorpay' ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-emerald-500/15'}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Razorpay"
                    checked={paymentMethod === 'Razorpay'}
                    onChange={() => setPaymentMethod('Razorpay')}
                    className="accent-emerald-500"
                  />
                  <span>
                    <span className="block font-semibold">Pay online with Razorpay</span>
                    <span className="text-xs text-emerald-100/50">Razorpay test/live mode depends on configured account keys</span>
                  </span>
                </label>
              )}
              {!demoPaymentsEnabled && !razorpayEnabled && (
                <p className="text-xs text-emerald-100/50">Online payments are unavailable. Select cash on delivery.</p>
              )}
            </fieldset>

            {checkoutError && (
              <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {checkoutError}
              </p>
            )}

            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading || cartItems.length === 0 || fetchingAddress}
              className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg ${
                loading ? 'opacity-70 cursor-not-allowed' : 'glow-btn shadow-emerald-500/20'
              }`}
            >
              <span>{loading ? 'Processing...' : paymentMethod === 'COD' ? 'Place order' : 'Continue to payment'}</span>
            </motion.button>
          </form>
        </div>
      </div>
      {demoPaymentOrder && (
        <div className="fixed inset-0 z-[2100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="demo-payment-title" className="glass-card w-full max-w-md space-y-6 border-amber-500/30 p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Portfolio demo · no real transaction</p>
              <h2 id="demo-payment-title" className="mt-2 text-2xl font-bold">Simulated payment</h2>
              <p className="mt-2 text-sm text-emerald-100/60">Choose an outcome to demonstrate the payment and order flow. Amount: ₹{demoPaymentOrder.amount.toFixed(2)}. No money will be charged.</p>
            </div>
            <div className="grid gap-3">
              <button type="button" disabled={loading} onClick={() => completeDemoPayment('success')} className="glow-btn rounded-xl px-5 py-3 font-bold disabled:opacity-50">
                {loading ? 'Processing...' : 'Simulate successful payment'}
              </button>
              <button type="button" disabled={loading} onClick={() => completeDemoPayment('failure')} className="rounded-xl border border-red-400/30 px-5 py-3 font-semibold text-red-200 hover:bg-red-500/10 disabled:opacity-50">
                Simulate payment failure
              </button>
              <button type="button" disabled={loading} onClick={() => completeDemoPayment('cancelled')} className="rounded-xl px-5 py-2 text-sm text-emerald-100/50 hover:text-white disabled:opacity-50">
                Cancel and return to checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Reusable address fields sub-component (no required attr to avoid hidden-field validation blocking)
const AddressFields = ({ formData, setFormData, inputCls, labelCls, required = true }) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className={labelCls}>House / Building Name</label>
        <input required={required} type="text" value={formData.houseName} onChange={(e) => setFormData({...formData, houseName: e.target.value})} className={inputCls} placeholder="Flat/House No." />
      </div>
      <div>
        <label className={labelCls}>Pincode</label>
        <input required={required} type="text" inputMode="numeric" pattern="[0-9]{6}" value={formData.pincode} onChange={(e) => setFormData({...formData, pincode: e.target.value})} className={inputCls} placeholder="6-digit Pincode" />
      </div>
    </div>
    <div>
      <label className={labelCls}>Street / Area Address</label>
      <textarea required={required} rows="2" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className={inputCls} placeholder="Street name, Area, City" />
    </div>
    <div>
      <label className={labelCls}>Phone Number</label>
      <input required={required} type="tel" pattern="[+]?[0-9 ()-]{10,16}" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className={inputCls} placeholder="+91 XXXXX XXXXX" />
    </div>
  </>
);

export default Checkout;
