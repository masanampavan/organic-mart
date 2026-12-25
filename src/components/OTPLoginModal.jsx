import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, ShieldCheck, Timer, RefreshCcw, ArrowRight } from 'lucide-react';

const OTPLoginModal = ({ isOpen, onClose, onLoginSuccess, standalone = false }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [verifiedOwner, setVerifiedOwner] = useState(null);
  const [step, setStep] = useState('phone');
  const [timer, setTimer] = useState(25);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let interval;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (step === 'otp' && timer === 0) {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (res.ok) {
        setStep('otp');
        setTimer(25);
        setCanResend(false);
        if (data.otp) {
          alert(`[DEMO MODE] OTP for ${phone}: ${data.otp}`);
        }
      } else {
        setError(data.error || 'Failed to send OTP');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.isOwner) {
          setVerifiedOwner(data);
          setOtp('');
          setStep('ownerPassword');
        } else {
          localStorage.setItem('userEmail', data.email);
          localStorage.setItem('userName', data.name);
          localStorage.setItem('userRole', 'customer');
          window.dispatchEvent(new Event('user-auth-change'));
          onLoginSuccess(data);
          onClose();
        }
      } else {
        setError(data.error || 'Invalid OTP');
      }
    } catch (err) {
      setError('Verification failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOwnerPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Owner sign-in failed.');

      localStorage.setItem('userEmail', verifiedOwner.email);
      localStorage.setItem('userName', verifiedOwner.name);
      localStorage.setItem('userRole', 'owner');
      window.dispatchEvent(new Event('user-auth-change'));
      window.dispatchEvent(new Event('admin-auth-change'));
      onLoginSuccess({ ...verifiedOwner, role: 'owner' });
      onClose();
    } catch (err) {
      setError(err.message || 'Owner sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = () => {
    setTimer(25);
    setCanResend(false);
    handleSendOTP({ preventDefault: () => {} });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className={`fixed inset-0 z-[2000] flex items-center justify-center p-4 ${standalone ? 'bg-dark-900' : ''}`}>
        {!standalone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
        )}
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-dark-900 border border-emerald-500/20 rounded-3xl p-8 shadow-2xl overflow-hidden"
        >
          {/* Background Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gold-500/10 rounded-full blur-3xl" />

          {!standalone && (
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 text-emerald-100/40 hover:text-white hover:bg-white/5 rounded-full transition-all"
            >
              <X size={20} />
            </button>
          )}

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
              {step === 'phone' ? (
                <Phone className="text-emerald-500" size={28} />
              ) : step === 'otp' ? (
                <ShieldCheck className="text-emerald-500" size={28} />
              ) : (
                <ShieldCheck className="text-emerald-500" size={28} />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {step === 'phone' ? (
                standalone ? <>Sign in to <span className="gold-text">Pure Harvest</span></> : <>Welcome <span className="gold-text">Back!</span></>
              ) : step === 'otp' ? (
                <>Verify <span className="gold-text">Identity</span></>
              ) : (
                <>Verify <span className="gold-text">Password</span></>
              )}
            </h2>
            <p className="text-emerald-100/40 text-sm px-4">
              {step === 'phone'
                ? 'Enter your phone number to continue your organic harvest journey.'
                : step === 'otp'
                  ? `Enter the 6-digit code we sent to +91 ${phone}`
                  : 'Enter your password to continue.'}
            </p>
          </div>

          <form onSubmit={step === 'phone' ? handleSendOTP : step === 'otp' ? handleVerifyOTP : handleOwnerPassword} className="space-y-6">
            <div className="relative">
              {step === 'phone' ? (
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold text-sm">+91</span>
                    <input
                      required
                      type="tel"
                      pattern="[0-9]{10}"
                      placeholder="XXXXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0,10))}
                      className="w-full bg-dark-800/50 border border-emerald-500/20 rounded-xl pl-14 pr-4 py-4 text-white placeholder:text-emerald-100/20 focus:outline-none focus:border-emerald-500/50 transition-all font-bold tracking-[0.2em]"
                    />
                  </div>
                </div>
              ) : step === 'otp' ? (
                <input
                  required
                  type="text"
                  pattern="[0-9]{6}"
                  placeholder="0 0 0 0 0 0"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0,6))}
                  className="w-full bg-dark-800/50 border border-emerald-500/20 rounded-xl px-4 py-4 text-center text-2xl font-black text-white placeholder:text-emerald-100/20 focus:outline-none focus:border-emerald-500/50 transition-all tracking-[0.5em]"
                />
              ) : (
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  placeholder="Password"
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  className="w-full bg-dark-800/50 border border-emerald-500/20 rounded-xl px-4 py-4 text-center font-bold text-white placeholder:text-emerald-100/20 focus:outline-none focus:border-emerald-500/50 transition-all"
                />
              )}
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-400 text-xs text-center font-medium"
              >
                {error}
              </motion.p>
            )}

            <button
              disabled={loading}
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-500/10 ${
                loading ? 'bg-emerald-500/50 cursor-not-allowed' : 'glow-btn'
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{step === 'phone' ? 'Get OTP' : step === 'otp' ? 'Verify & Continue' : 'Continue'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {step === 'otp' && (
              <div className="flex items-center justify-between px-2 pt-2">
                <div className="flex items-center gap-2 text-emerald-100/30 text-xs">
                  <Timer size={14} />
                  <span>{timer > 0 ? `Resend in ${timer}s` : 'Time expired'}</span>
                </div>
                <button
                  type="button"
                  disabled={!canResend}
                  onClick={resendOTP}
                  className={`flex items-center gap-1.5 text-xs font-bold transition-all ${
                    canResend ? 'text-gold-500 hover:text-gold-400' : 'text-emerald-100/10 cursor-not-allowed'
                  }`}
                >
                  <RefreshCcw size={14} />
                  Resend OTP
                </button>
              </div>
            )}
          </form>

          {step !== 'phone' && (
            <button
              onClick={() => {
                setStep('phone');
                setOtp('');
                setOwnerPassword('');
                setVerifiedOwner(null);
                setError('');
              }}
              className="mt-6 text-emerald-500 text-xs font-bold w-full text-center hover:underline"
            >
              Edit Phone Number
            </button>
          )}

          <p className="mt-8 text-[10px] text-emerald-100/20 text-center uppercase tracking-widest leading-relaxed">
            By continuing, you agree to our <br />
            Terms of Service & Privacy Policy
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default OTPLoginModal;
