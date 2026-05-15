import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, X, Save, Lock, Eye, EyeOff, UserPlus, LogIn, AlertCircle, CheckCircle2 } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function LoginModal({ isOpen, onClose, onSave }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [name, setName] = useState(localStorage.getItem('shoxa_username') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!name.trim() || !password.trim()) {
      setError('Barcha maydonlarni to\'ldiring');
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, 'users', name.trim());
      const userSnap = await getDoc(userRef);

      if (mode === 'register') {
        if (userSnap.exists()) {
          setError('Bu ism allaqachon band. Boshqa ism tanlang.');
        } else {
          await setDoc(userRef, {
            username: name.trim(),
            password: password, // In a real app, use hashing!
            createdAt: serverTimestamp()
          });
          setSuccess('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!');
          localStorage.setItem('shoxa_username', name.trim());
          setTimeout(() => {
            onSave(name.trim());
            onClose();
          }, 1500);
        }
      } else {
        // Login mode
        if (!userSnap.exists()) {
          setError('Foydalanuvchi topilmadi. Ro\'yxatdan o\'ting.');
        } else {
          const userData = userSnap.data();
          if (userData.password === password) {
            setSuccess('Xush kelibsiz!');
            localStorage.setItem('shoxa_username', name.trim());
            setTimeout(() => {
              onSave(name.trim());
              onClose();
            }, 1000);
          } else {
            setError('Parol noto\'g\'ri!');
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError('Xatolik yuz berdi. Internetni tekshiring.');
    } finally {
      setLoading(false);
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
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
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

          {/* Mode Switcher */}
          <div className="flex bg-black/40 p-1 rounded-xl mb-8 border border-white/5">
            <button 
              onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${mode === 'login' ? 'bg-cyber-primary text-black font-bold shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'text-gray-400 hover:text-white'}`}
            >
              <LogIn className="w-4 h-4" /> Kirish
            </button>
            <button 
              onClick={() => { setMode('register'); setError(''); setSuccess(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${mode === 'register' ? 'bg-cyber-purple text-white font-bold shadow-[0_0_15px_rgba(112,0,255,0.3)]' : 'text-gray-400 hover:text-white'}`}
            >
              <UserPlus className="w-4 h-4" /> Ro'yxatdan o'tish
            </button>
          </div>

          <div className="text-center mb-6">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border shadow-[0_0_20px_rgba(255,255,255,0.1)] ${mode === 'login' ? 'bg-cyber-primary/20 border-cyber-primary text-cyber-primary' : 'bg-cyber-purple/20 border-cyber-purple text-cyber-purple'}`}>
              {mode === 'login' ? <LogIn className="w-8 h-8" /> : <UserPlus className="w-8 h-8" />}
            </div>
            <h2 className="text-2xl font-bold neon-text-primary mb-2">
              {mode === 'login' ? 'Platformaga Kirish' : 'Yangi Hisob Ochish'}
            </h2>
            <p className="text-sm text-gray-400">
              {mode === 'login' ? 'O\'z ismingiz va parolingizni kiriting.' : 'Ism va parol o\'ylab toping. Bu sizning rekordlaringizni himoya qiladi.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-500/10 border border-red-500/30 p-3 rounded-xl flex items-center gap-2 text-red-500 text-sm">
                <AlertCircle className="w-4 h-4" /> {error}
              </motion.div>
            )}
            
            {success && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="bg-green-500/10 border border-green-500/30 p-3 rounded-xl flex items-center gap-2 text-green-500 text-sm">
                <CheckCircle2 className="w-4 h-4" /> {success}
              </motion.div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 ml-1 uppercase tracking-wider">Foydalanuvchi ismi</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ismingizni yozing"
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary transition-all"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1 ml-1 uppercase tracking-wider">Parol</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Parolni yozing"
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-12 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-cyber-primary transition-all"
                  required
                  disabled={loading}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className={`w-full font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${mode === 'login' ? 'bg-cyber-primary text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'bg-cyber-purple text-white shadow-[0_0_20px_rgba(112,0,255,0.4)]'}`}
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                  {mode === 'login' ? 'Tizimga Kirish' : 'Hisobni Tasdiqlash'}
                </>
              )}
            </button>
          </form>
          
          <p className="mt-6 text-center text-xs text-gray-500">
            {mode === 'login' ? 'Hisobingiz yo\'qmi?' : 'Hisobingiz bormi?'}
            <button 
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setSuccess(''); }}
              className="ml-2 text-cyber-primary hover:underline font-bold"
            >
              {mode === 'login' ? 'Ro\'yxatdan o\'tish' : 'Kirish'}
            </button>
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
