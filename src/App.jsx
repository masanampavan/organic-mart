import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Cart from './components/Cart';
import AIAdvisor from './components/AIAdvisor';
import VoiceController from './components/VoiceController';
import OTPLoginModal from './components/OTPLoginModal';
import { CartProvider } from './context/CartContext';

const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const Admin = lazy(() => import('./pages/Admin'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Tracking = lazy(() => import('./pages/Tracking'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Profile = lazy(() => import('./pages/Profile'));

function AppContent() {
  const [hasSignedIn, setHasSignedIn] = useState(() => Boolean(localStorage.getItem('userEmail')));
  const navigate = useNavigate();

  React.useEffect(() => {
    const syncUserSession = () => {
      const isSignedIn = Boolean(localStorage.getItem('userEmail'));
      setHasSignedIn(isSignedIn);
      if (!isSignedIn) navigate('/', { replace: true });
    };

    window.addEventListener('user-auth-change', syncUserSession);
    return () => window.removeEventListener('user-auth-change', syncUserSession);
  }, [navigate]);

  const handleLoginSuccess = (user) => {
    setHasSignedIn(true);
    navigate(user.role === 'owner' ? '/admin' : '/');
  };

  if (!hasSignedIn) {
    return (
      <OTPLoginModal
        isOpen
        standalone
        onClose={() => {}}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-dark-900 text-white selection:bg-emerald-500 selection:text-white">
      <Navbar />
      <main>
        <Suspense fallback={<div className="min-h-[60vh]" role="status">Loading...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/track/:id" element={<Tracking />} />
          </Routes>
        </Suspense>
      </main>
      <Cart />
      <AIAdvisor />
      <VoiceController />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <Router>
        <AppContent />
      </Router>
    </CartProvider>
  );
}

export default App;
