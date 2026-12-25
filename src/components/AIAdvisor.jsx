import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MessageSquare, X, Send, Sparkles, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const greeting = {
  role: 'assistant',
  content: "Hi! Ask me about products we currently carry, their listed benefits, package sizes, or prices. I'll answer from our live catalog.",
  products: [],
};

const AIAdvisor = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [assistantProvider, setAssistantProvider] = useState('catalog');
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/ai/config')
      .then(async (response) => {
        const config = await response.json();
        if (!response.ok) throw new Error(config.error || 'Could not load assistant settings.');
        setAssistantProvider(config.provider === 'gemini' ? 'gemini' : 'catalog');
      })
      .catch((configError) => {
        console.error('Could not load product assistant configuration:', configError);
      });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  const handleSend = async (event) => {
    event?.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    if (question.length > 500) {
      setError('Please keep your question under 500 characters.');
      return;
    }

    const history = messages
      .filter((message) => message.role === 'user' || message.role === 'assistant')
      .slice(1)
      .map(({ role, content }) => ({ role, content }));
    setMessages((previous) => [...previous, { role: 'user', content: question, products: [] }]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, chatHistory: history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not search the product catalog.');
      if (!data.content) throw new Error('The catalog assistant returned an empty reply.');
      setMessages((previous) => [...previous, {
        role: 'assistant',
        content: data.content,
        products: Array.isArray(data.products) ? data.products : [],
        mode: data.mode,
      }]);
    } catch (sendError) {
      console.error('Catalog assistant request failed:', sendError);
      setError(sendError.message || 'Could not connect to the catalog assistant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.div
        className="fixed bottom-24 right-6 z-[100]"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open product assistant"
          className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-400 flex items-center justify-center shadow-2xl border border-emerald-400/30 glow-btn"
        >
          <MessageSquare className="text-white w-6 h-6" />
        </button>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.96 }}
            aria-label="Pure Harvest product assistant"
            className="fixed bottom-32 right-4 left-4 sm:left-auto sm:right-6 sm:w-[400px] h-[min(600px,calc(100vh-10rem))] glass-card border border-emerald-500/30 z-[100] flex flex-col shadow-2xl overflow-hidden"
          >
            <header className="p-4 border-b border-emerald-500/20 bg-emerald-500/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center">
                  <Sparkles className="text-white w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-emerald-100">Product Assistant</h2>
                  <p className="text-[10px] text-emerald-400/70">
                    {assistantProvider === 'gemini' ? 'Gemini AI · grounded in live catalog' : 'Live catalog assistant'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close product assistant"
                className="p-1 text-emerald-400/70 hover:text-emerald-100"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4 space-y-4" aria-live="polite">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[92%] p-3 rounded-2xl text-sm ${
                    message.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-dark-800/80 border border-emerald-500/20 text-emerald-100 rounded-tl-none'
                  }`}>
                    <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    {message.mode === 'catalog-fallback' && (
                      <p className="mt-2 border-t border-amber-400/20 pt-2 text-[10px] text-amber-200/80">
                        Gemini is temporarily unavailable; this reply uses a catalog lookup.
                      </p>
                    )}
                    {message.products?.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.products.map((product) => (
                          <div key={product._id} className="flex items-center gap-3 rounded-xl border border-emerald-500/15 bg-dark-900/60 p-2">
                            <div className="w-10 h-10 flex-shrink-0 rounded-lg bg-dark-800 flex items-center justify-center overflow-hidden">
                              {product.image?.startsWith('/uploads/') ? (
                                <img src={product.image} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-xl" aria-hidden="true">{product.image || '📦'}</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <Link to={`/product/${product._id}`} onClick={() => setIsOpen(false)} className="block truncate text-xs font-bold text-emerald-100 hover:text-emerald-400">
                                {product.name}
                              </Link>
                              <span className="text-xs text-gold-500">{product.price}</span>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  const response = await fetch(`/api/products/${product._id}`);
                                  const details = await response.json();
                                  if (!response.ok) throw new Error(details.error || 'Product is unavailable.');
                                  addToCart(details);
                                } catch (addError) {
                                  setError(addError.message);
                                }
                              }}
                              aria-label={`Add ${product.name} to cart`}
                              className="p-2 text-emerald-400 hover:text-white"
                            >
                              <ShoppingCart size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-tl-none border border-emerald-500/20 bg-dark-800/80 px-4 py-3 text-xs text-emerald-100/60">
                    Searching the live product catalog…
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-emerald-500/20 p-3">
              <p className="mb-2 text-[10px] text-emerald-100/40">
                Product information only—not medical advice. Ask about names, listed benefits, package sizes, and prices.
              </p>
              {error && (
                <div role="alert" className="mb-2 flex items-center justify-between gap-2 text-xs text-red-300">
                  <span>{error}</span>
                  <button type="button" onClick={() => setError('')} aria-label="Dismiss error"><X size={14} /></button>
                </div>
              )}
              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about a product…"
                  aria-label="Ask about a product"
                  className="min-w-0 flex-1 bg-dark-800/50 border border-emerald-500/10 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-all"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send question"
                  className="w-10 h-10 flex-shrink-0 rounded-full bg-emerald-500 flex items-center justify-center text-white disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAdvisor;
