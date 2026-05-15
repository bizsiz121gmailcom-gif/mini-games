import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, X, Save } from 'lucide-react';

export default function LoginModal({ isOpen, onClose, onSave }) {
  const [name, setName] = useState(localStorage.getItem('shoxa_username') || '');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      localStorage.setItem('shoxa_username', name.trim());
      onSave(name.trim());
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        ></motion.div>

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="relative glass-panel border border-cyber-primary/30 p-8 rounded-3xl w-full max-w-md shadow-[0_0_50px_rgba(0,240,255,0.2)]"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-cyber-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyber-primary shadow-[0_0_20px_rgba(0,240,255,0.3)]">
              <User className="w-8 h-8 text-cyber-primary" />
            </div>
            <h2 className="text-2xl font-bold neon-text-primary mb-2">Platformaga Kirish</h2>
            <p className="text-sm text-gray-400">
              Ismingizni kiriting. O'yinda yangi rekord o'rnatsangiz, aynan shu ismingiz bilan siz global rekordlar qatorida (Leaderboard) ko'rinasiz.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Sizning ismingiz</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Shox Hacker"
                className="w-full bg-black/50 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary focus:shadow-[0_0_15px_rgba(0,240,255,0.5)] transition-all"
                required
                maxLength={20}
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-cyber-primary to-blue-600 hover:from-blue-400 hover:to-cyber-primary text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(0,240,255,0.4)]"
            >
              <Save className="w-5 h-5" /> Saqlash va Kirish
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
