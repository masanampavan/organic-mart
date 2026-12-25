import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Edit2, Save, X, Trash2, Package, List, CheckCircle, Clock, Truck, LogOut, Settings as SettingsIcon } from 'lucide-react';

const Admin = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: '', category: '', originalPrice: '', weight: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    originalPrice: '',
    category: '',
    image: '📦',
    description: '',
    weight: '500g',
    tags: [],
    benefits: []
  });
  const [uploading, setUploading] = useState(false);
  const [settings, setSettings] = useState({ shippingFee: '40' });
  const [savingSettings, setSavingSettings] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [adminLoginStep, setAdminLoginStep] = useState('phone');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminOtp, setAdminOtp] = useState('');
  const [verifiedOwner, setVerifiedOwner] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/admin/session')
      .then((res) => {
        if (!res.ok) throw new Error('Owner sign-in required.');
        if (isMounted) setIsAdminAuthenticated(true);
      })
      .catch(() => {
        if (isMounted) setIsAdminAuthenticated(false);
      })
      .finally(() => {
        if (isMounted) setIsCheckingAdmin(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isAdminAuthenticated) return;
    fetchProducts();
    fetchOrders();
    fetchSettings();
  }, [isAdminAuthenticated]);

  const adminFetch = (url, options = {}) => fetch(url, {
    ...options,
    credentials: 'same-origin',
  });

  const handleSendOwnerOtp = async (e) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAdminAuthError('');

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: adminPhone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send OTP.');
      if (data.otp) alert(`[DEMO MODE] OTP for ${adminPhone}: ${data.otp}`);
      setAdminLoginStep('otp');
    } catch (error) {
      setAdminAuthError(error.message || 'Could not send OTP.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleVerifyOwnerOtp = async (e) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAdminAuthError('');

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: adminPhone, otp: adminOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'OTP verification failed.');
      if (!data.isOwner) {
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userName', data.name);
        localStorage.setItem('userRole', 'customer');
        navigate('/profile');
        return;
      }

      setVerifiedOwner(data);
      setAdminLoginStep('password');
      setAdminOtp('');
    } catch (error) {
      setAdminAuthError(error.message || 'OTP verification failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setIsSigningIn(true);
    setAdminAuthError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not sign in.');

      localStorage.setItem('userEmail', verifiedOwner.email);
      localStorage.setItem('userName', verifiedOwner.name);
      localStorage.setItem('userRole', 'owner');
      setIsAdminAuthenticated(true);
      setAdminPassword('');
      window.dispatchEvent(new Event('admin-auth-change'));
    } catch (error) {
      setAdminAuthError(error.message || 'Could not sign in.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setIsAdminAuthenticated(false);
    window.dispatchEvent(new Event('admin-auth-change'));
  };

  const fetchSettings = () => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(err => console.error(err));
  };

  const handleSaveSettings = (key, value) => {
    setSavingSettings(true);
    adminFetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    })
      .then(res => res.json())
      .then(() => {
        fetchSettings();
        alert('Settings updated successfully');
      })
      .catch(err => console.error(err))
      .finally(() => setSavingSettings(false));
  };

  const fetchProducts = () => {
    adminFetch('/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  };

  const fetchOrders = () => {
    adminFetch('/api/admin/orders')
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error(err));
  };

  const handleFileUpload = async (e, type = 'new') => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await adminFetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (type === 'new') {
        setNewProduct({ ...newProduct, image: data.imageUrl });
      } else {
        setEditForm({ ...editForm, image: data.imageUrl });
      }
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setEditForm({ 
      name: product.name, 
      price: product.price, 
      category: product.category,
      originalPrice: product.originalPrice || '',
      image: product.image,
      weight: product.weight || ''
    });
  };

  const handleSave = (id) => {
    adminFetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
      .then(res => res.json())
      .then(() => {
        setEditingId(null);
        fetchProducts();
      })
      .catch(err => console.error(err));
  };

  const updateOrderStatus = (id, status) => {
    adminFetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not update order status.');
        fetchOrders();
      })
      .catch(err => {
        console.error('Order status update failed:', err);
        alert(err.message || 'Could not update order status.');
      });
  };

  const deleteOrder = (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      adminFetch(`/api/admin/orders/${id}`, { method: 'DELETE' })
        .then(() => fetchOrders())
        .catch(err => console.error(err));
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    adminFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    })
      .then(res => res.json())
      .then(() => {
        setShowAddForm(false);
        fetchProducts();
        setNewProduct({
          name: '', price: '', originalPrice: '', category: '', image: '📦',
          description: '', weight: '500g', tags: [], benefits: []
        });
      })
      .catch(err => console.error(err));
  };

  const deleteProduct = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      adminFetch(`/api/products/${id}`, { method: 'DELETE' })
        .then(() => fetchProducts())
        .catch(err => console.error(err));
    }
  };

  if (isCheckingAdmin) {
    return <div className="container-custom pt-32 pb-20 text-center text-emerald-100/60" role="status">Checking owner access...</div>;
  }

  if (!isAdminAuthenticated) {
    const submitOwnerLogin = adminLoginStep === 'phone'
      ? handleSendOwnerOtp
      : adminLoginStep === 'otp'
        ? handleVerifyOwnerOtp
        : handleAdminLogin;

    return (
      <div className="container-custom pt-32 pb-20 max-w-lg">
        <form onSubmit={submitOwnerLogin} className="glass-card p-8 border-emerald-500/20">
          <h1 className="text-3xl font-bold mb-2">Sign in</h1>
          <p className="text-sm text-emerald-100/50 mb-6">
            {adminLoginStep === 'phone' && 'Enter your phone number to receive a verification code.'}
            {adminLoginStep === 'otp' && `Enter the verification code sent to +91 ${adminPhone}.`}
            {adminLoginStep === 'password' && 'Enter your password to continue.'}
          </p>
          {adminLoginStep === 'phone' && (
            <>
              <label htmlFor="admin-phone" className="block text-sm font-medium text-emerald-100/70 mb-2">Phone number</label>
              <input
                id="admin-phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                autoComplete="tel-national"
                required
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full bg-dark-900 border border-emerald-500/20 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500"
              />
            </>
          )}
          {adminLoginStep === 'otp' && (
            <>
              <label htmlFor="admin-otp" className="block text-sm font-medium text-emerald-100/70 mb-2">Verification code</label>
              <input
                id="admin-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                required
                value={adminOtp}
                onChange={(e) => setAdminOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full bg-dark-900 border border-emerald-500/20 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500"
              />
            </>
          )}
          {adminLoginStep === 'password' && (
            <>
              <label htmlFor="admin-password" className="block text-sm font-medium text-emerald-100/70 mb-2">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-dark-900 border border-emerald-500/20 rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500"
              />
            </>
          )}
          {adminAuthError && <p role="alert" className="mt-3 text-sm text-red-400">{adminAuthError}</p>}
          <button type="submit" disabled={isSigningIn} className="gold-btn w-full mt-5 py-3 rounded-lg font-bold disabled:opacity-50">
            {isSigningIn ? 'Please wait...' : adminLoginStep === 'phone' ? 'Send OTP' : adminLoginStep === 'otp' ? 'Verify OTP' : 'Sign in'}
          </button>
          {adminLoginStep !== 'phone' && (
            <button
              type="button"
              onClick={() => {
                setAdminLoginStep('phone');
                setAdminOtp('');
                setAdminPassword('');
                setAdminAuthError('');
              }}
              className="w-full mt-4 text-sm text-emerald-400 hover:text-emerald-300"
            >
              Change phone number
            </button>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="container-custom pt-32 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <h1 className="text-4xl font-bold">Admin <span className="gold-text">Dashboard</span></h1>

        <button onClick={handleAdminLogout} className="flex items-center gap-2 px-4 py-2 text-sm text-emerald-100/70 hover:text-white">
          <LogOut size={16} /> Sign out
        </button>
        
        <div className="flex bg-dark-800 p-1 rounded-xl border border-emerald-500/20">
          <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${activeTab === 'products' ? 'bg-emerald-500 text-white' : 'text-emerald-100/40 hover:text-emerald-400'}`}
          >
            <List size={18} /> Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${activeTab === 'orders' ? 'bg-emerald-500 text-white' : 'text-emerald-100/40 hover:text-emerald-400'}`}
          >
            <Package size={18} /> Orders
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'bg-emerald-500 text-white' : 'text-emerald-100/40 hover:text-emerald-400'}`}
          >
            <SettingsIcon size={18} /> Settings
          </button>
        </div>
        <p className="mb-8 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-sm text-amber-200/80">
          Portfolio demo dashboard. Online payments are simulated and no real payment is collected.
        </p>
      </div>
      
      <AnimatePresence mode="wait">
        {activeTab === 'products' ? (
          <motion.div 
            key="products"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card overflow-hidden border-emerald-500/20"
          >
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h2 className="text-xl font-bold">Catalog <span className="text-xs text-emerald-100/40 ml-2">({products.length} Products)</span></h2>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="gold-btn px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"
              >
                {showAddForm ? <X size={16} /> : <Save size={16} />}
                {showAddForm ? 'Cancel' : 'Add New Product'}
              </button>
            </div>

            <AnimatePresence>
              {showAddForm && (
                <motion.form 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleAddProduct}
                  className="p-6 bg-emerald-500/5 border-b border-emerald-500/10 grid grid-cols-1 md:grid-cols-3 gap-4 overflow-hidden"
                >
                  <input 
                    required placeholder="Product Name" 
                    className="bg-dark-900 border border-emerald-500/30 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  />
                  <input 
                    required placeholder="Category (e.g. Grains)" 
                    className="bg-dark-900 border border-emerald-500/30 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                    value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <input 
                      required placeholder="MRP (₹...)" 
                      className="flex-1 bg-dark-900 border border-emerald-500/30 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                      value={newProduct.originalPrice}
                      onChange={e => setNewProduct({...newProduct, originalPrice: e.target.value})}
                    />
                    <input 
                      required placeholder="Price (₹...)" 
                      className="flex-1 bg-dark-900 border border-emerald-500/30 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                      value={newProduct.price}
                      onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                    />
                  </div>
                   <div className="flex flex-col gap-2">
                     <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest pl-1">Product Image</label>
                     <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-lg bg-dark-900 border border-emerald-500/30 flex items-center justify-center text-xl overflow-hidden">
                         {newProduct.image.startsWith('/uploads/') ? (
                           <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover" />
                         ) : (
                           newProduct.image
                         )}
                       </div>
                       <input 
                         type="file" 
                         accept="image/*"
                         onChange={(e) => handleFileUpload(e, 'new')}
                         className="flex-1 text-xs text-emerald-100/40 file:bg-emerald-500/10 file:border-0 file:rounded-lg file:px-4 file:py-2 file:text-emerald-500 file:font-bold file:mr-4 hover:file:bg-emerald-500/20 cursor-pointer"
                       />
                     </div>
                   </div>
                   <input 
                     placeholder="Weight (e.g. 1kg)" 
                     className="bg-dark-900 border border-emerald-500/30 rounded-lg px-4 py-2 focus:outline-none focus:border-emerald-500"
                     value={newProduct.weight}
                     onChange={e => setNewProduct({...newProduct, weight: e.target.value})}
                   />
                   <button 
                     type="submit" 
                     disabled={uploading}
                     className={`glow-btn rounded-lg font-bold ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                   >
                     {uploading ? 'Uploading...' : 'Add to Catalog'}
                   </button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-emerald-500/10 border-b border-emerald-500/20">
                  <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Image</th>
                  <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Name</th>
                  <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Category</th>
                  <th className="p-4 text-emerald-500 uppercase text-xs font-bold">MRP</th>
                   <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Price</th>
                   <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Weight</th>
                  <th className="p-4 text-emerald-500 uppercase text-xs font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                   <tr key={product._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                     <td className="p-4">
                       <div className="flex flex-col items-center gap-2">
                         <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center text-2xl overflow-hidden">
                           {editingId === product._id ? (
                             editForm.image.startsWith('/uploads/') ? (
                               <img src={editForm.image} alt="Preview" className="w-full h-full object-cover" />
                             ) : (
                               editForm.image
                             )
                           ) : (
                             product.image.startsWith('/uploads/') ? (
                               <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                             ) : (
                               product.image
                             )
                           )}
                         </div>
                         {editingId === product._id && (
                           <div className="relative">
                             <input 
                               type="file" 
                               accept="image/*"
                               onChange={(e) => handleFileUpload(e, 'edit')}
                               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                             />
                             <button className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 uppercase tracking-tighter">Change</button>
                             {uploading && <Clock className="animate-spin text-emerald-500 absolute -right-4 top-0" size={10} />}
                           </div>
                         )}
                       </div>
                     </td>
                    <td className="p-4">
                      {editingId === product._id ? (
                        <input 
                          className="bg-dark-800 border border-emerald-500/50 rounded px-2 py-1 w-full focus:outline-none"
                          value={editForm.name}
                          onChange={e => setEditForm({...editForm, name: e.target.value})}
                        />
                      ) : (
                        <span className="font-semibold text-emerald-50">{product.name}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {editingId === product._id ? (
                        <input 
                          className="bg-dark-800 border border-emerald-500/50 rounded px-2 py-1 w-full focus:outline-none"
                          value={editForm.category}
                          onChange={e => setEditForm({...editForm, category: e.target.value})}
                        />
                      ) : (
                        <span className="text-emerald-100/60">{product.category}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {editingId === product._id ? (
                        <input 
                          className="bg-dark-800 border border-emerald-500/50 rounded px-2 py-1 w-full focus:outline-none"
                          value={editForm.originalPrice}
                          onChange={e => setEditForm({...editForm, originalPrice: e.target.value})}
                        />
                      ) : (
                        <span className="text-emerald-100/40 line-through text-xs">{product.originalPrice}</span>
                      )}
                    </td>
                     <td className="p-4">
                       {editingId === product._id ? (
                         <input 
                           className="bg-dark-800 border border-emerald-500/50 rounded px-2 py-1 w-full focus:outline-none font-bold gold-text"
                           value={editForm.price}
                           onChange={e => setEditForm({...editForm, price: e.target.value})}
                         />
                       ) : (
                         <span className="font-bold gold-text">{product.price}</span>
                       )}
                     </td>
                     <td className="p-4">
                       {editingId === product._id ? (
                         <input 
                           className="bg-dark-800 border border-emerald-500/50 rounded px-2 py-1 w-full focus:outline-none text-emerald-100/60"
                           value={editForm.weight}
                           onChange={e => setEditForm({...editForm, weight: e.target.value})}
                         />
                       ) : (
                         <span className="text-emerald-100/60">{product.weight}</span>
                       )}
                     </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        {editingId === product._id ? (
                          <>
                            <button 
                              onClick={() => handleSave(product._id)}
                              className="p-2 bg-emerald-500/20 text-emerald-400 rounded hover:bg-emerald-500 hover:text-white transition-all"
                            >
                              <Save size={16} />
                            </button>
                            <button 
                              onClick={() => setEditingId(null)}
                              className="p-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500 hover:text-white transition-all"
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <button 
                            onClick={() => handleEdit(product)}
                            className="p-2 bg-emerald-500/10 text-emerald-500 rounded hover:bg-emerald-500 hover:text-white transition-all"
                          >
                            <Edit2 size={16} />
                          </button>
                        )}
                        <button 
                          onClick={() => deleteProduct(product._id)}
                          className="p-2 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </motion.div>
        ) : activeTab === 'orders' ? (
          <motion.div 
            key="orders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {orders.map(order => (
              <div key={order._id} className="glass-card p-6 border-emerald-500/10 group hover:border-emerald-500/30 transition-all">
                {/* ... existing order card content ... */}
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Order Ref: {order._id.slice(-8).toUpperCase()}</span>
                      <div className="flex items-center gap-2">
                        <select 
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          className="bg-dark-800 border border-emerald-500/20 rounded px-3 py-1 text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing" disabled={order.paymentMethod !== 'COD' && order.paymentStatus !== 'Paid'}>Processing</option>
                          <option value="Shipped" disabled={order.paymentMethod !== 'COD' && order.paymentStatus !== 'Paid'}>Shipped</option>
                          <option value="Delivered" disabled={order.paymentMethod !== 'COD' && order.paymentStatus !== 'Paid'}>Delivered</option>
                        </select>
                        <button 
                          onClick={() => deleteOrder(order._id)}
                          className="p-1.5 text-red-400/40 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-emerald-500 uppercase font-bold mb-1 opacity-50">Customer</p>
                        <p className="font-bold text-white">{order.customerInfo.name}</p>
                        <p className="text-xs text-emerald-100/40">{order.customerInfo.email}</p>
                        <p className="text-xs text-emerald-100/40">{order.customerInfo.phone}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-emerald-500 uppercase font-bold mb-1 opacity-50">Delivery Address</p>
                        <p className="text-xs text-white font-medium">{order.customerInfo.houseName}</p>
                        <p className="text-xs text-emerald-100/60 leading-relaxed">{order.customerInfo.address}</p>
                        <p className="text-xs text-emerald-500 font-bold mt-1">PIN: {order.customerInfo.pincode}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <p className="text-[10px] text-emerald-500 uppercase font-bold mb-3 opacity-50">Items Purchased</p>
                      <div className="flex flex-wrap gap-4">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-2 bg-white/5 rounded-lg pr-3 overflow-hidden">
                            <span className="w-8 h-8 flex items-center justify-center bg-white/5 text-lg">{item.image}</span>
                            <span className="text-xs font-medium text-emerald-100/80">{item.name} <span className="text-gold-500">x{item.quantity}</span></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="lg:w-48 lg:border-l lg:border-white/5 lg:pl-6 flex flex-col justify-center text-center lg:text-right">
                    <p className="text-[10px] text-emerald-500 uppercase font-bold mb-1 opacity-50">Total Amount</p>
                    <p className="text-3xl font-bold gold-text">₹{order.total.toFixed(2)}</p>
                    <p className="text-xs text-emerald-100/60 mt-2">
                      {order.paymentMethod === 'Demo' ? 'Online payment (simulated)' : order.paymentMethod === 'Razorpay' ? 'Online payment' : 'Cash on delivery'} · {order.paymentStatus || 'Pay on delivery'}
                    </p>
                    <p className="text-[10px] text-emerald-100/30 mt-2">{new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="text-center py-20 bg-white/5 rounded-2xl border border-dashed border-emerald-500/10">
                <Package size={48} className="mx-auto text-emerald-500/20 mb-4" />
                <p className="text-emerald-100/40 font-medium">No orders found yet.</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-8 border-emerald-500/20 max-w-2xl mx-auto"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <SettingsIcon size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Store Settings</h2>
                <p className="text-sm text-emerald-100/40">Manage global store configurations</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold flex items-center gap-2">
                      <Truck size={18} className="text-emerald-500" />
                      Shipping Fees
                    </h3>
                    <p className="text-xs text-emerald-100/40 mt-1">Default shipping cost applied at checkout in ₹</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <input 
                    type="number"
                    value={settings.shippingFee}
                    onChange={(e) => setSettings({ ...settings, shippingFee: e.target.value })}
                    className="flex-1 bg-dark-900 border border-emerald-500/20 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-all text-xl font-bold"
                  />
                  <button 
                    onClick={() => handleSaveSettings('shippingFee', settings.shippingFee)}
                    disabled={savingSettings}
                    className={`gold-btn px-8 rounded-xl font-bold ${savingSettings ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {savingSettings ? 'Saving...' : 'Update Fee'}
                  </button>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-gold-500/5 border border-gold-500/10">
                <p className="text-xs text-gold-500/60 leading-relaxed italic">
                  Note: Updating the shipping fee will affect all new orders immediately. 
                  Make sure to save changes before exiting.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
