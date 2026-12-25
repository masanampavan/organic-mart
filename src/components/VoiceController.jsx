import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2 } from 'lucide-react';

const VoiceController = () => {
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState('');

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice recognition is not supported in your browser.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.onstart = () => {
      setIsListening(true);
      setFeedback('Listening for commands...');
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setFeedback(`Heard: "${command}"`);
      
      // Basic command parsing
      if (command.includes('honey')) {
        speak("Searching for organic honey");
      } else if (command.includes('millet')) {
        speak("Showing our premium millet selection");
      } else if (command.includes('cart')) {
        speak("Opening your cart");
      } else {
        speak("I heard " + command + ". How can I help with your order?");
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setTimeout(() => setFeedback(''), 3000);
    };

    recognition.start();
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1;
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
      <AnimatePresence>
        {feedback && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="px-4 py-2 glass-card border-gold-500/30 text-gold-400 text-xs font-medium"
          >
            {feedback}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleListening}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${
          isListening 
            ? 'bg-gold-500 text-white animate-pulse' 
            : 'bg-dark-800 border-2 border-gold-500/30 text-gold-500'
        }`}
      >
        {isListening ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
      </motion.button>
    </div>
  );
};

export default VoiceController;
