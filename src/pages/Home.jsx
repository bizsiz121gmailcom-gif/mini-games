import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Trophy, Users, ChevronRight, Play, User, X, LogOut } from 'lucide-react';
import LoginModal from '../components/LoginModal';

const games = [
  { id: 11, title: "Nuqtalar va Qutilar", desc: "Klassik 1v1 strategiya o'yini", color: "from-cyber-purple to-blue-500", path: "/dots-and-boxes", active: true },
  { id: 2, title: "Reaction Master", desc: "Reaksiya tezligini sinang", color: "from-cyber-secondary to-orange-500", path: "/reaction-master", active: true },
  { id: 12, title: "X va O (Tic-Tac-Toe)", desc: "AI ga qarshi intellektual jang", color: "from-blue-600 to-cyber-primary", path: "/tic-tac-toe", active: true },
  { id: 1, title: "AI Dodge", desc: "Tez kunda", color: "from-cyber-primary to-blue-600", path: "#", active: false },
  { id: 3, title: "Memory Flip", desc: "Tez kunda", color: "from-purple-500 to-pink-500", path: "#", active: false },
  { id: 4, title: "Snake Evolution", desc: "Tez kunda", color: "from-green-500 to-emerald-700", path: "#", active: false },
  { id: 5, title: "Typing Battle", desc: "Tez kunda", color: "from-gray-700 to-gray-900", path: "#", active: false },
];

export default function Home() {
  const navigate = useNavigate();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSoonModalOpen, setIsSoonModalOpen] = useState(false);
  const [username, setUsername] = useState('');

  useEffect(() => {
    const savedName = localStorage.getItem('shoxa_username');
    if (savedName) {
      setUsername(savedName);
    } else {
      const timer = setTimeout(() => setIsLoginOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleStartRandom = () => {
    const availableGames = games.filter(g => g.active);
    const randomGame = availableGames[Math.floor(Math.random() * availableGames.length)];
    navigate(randomGame.path);
  };

  const handleLogout = () => {
    localStorage.removeItem('shoxa_username');
    setUsername('');
    // Optionally trigger the modal again after logout
    setTimeout(() => setIsLoginOpen(true), 1000);
  };

  const scrollToAll = () => {
    document.getElementById('trending-games').scrollIntoView({ behavior: 'smooth' });
  };

  const handleGameClick = (game) => {
    if (game.active) {
      navigate(game.path);
    } else {
      setIsSoonModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyber-primary rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyber-purple rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-10 glass-panel border-b-0 border-white/10 px-6 py-4 flex justify-between items-center sticky top-0">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <Gamepad2 className="text-cyber-primary w-8 h-8" />
          <h1 className="text-2xl font-bold tracking-wider neon-text-primary">SHOXA HUB</h1>
        </div>
        <div className="flex items-center gap-6 hidden md:flex">
          <a href="#" className="hover:text-cyber-primary transition-colors">O'yinlar</a>
          <button onClick={() => navigate('/leaderboard')} className="hover:text-cyber-primary transition-colors">Reyting</button>
          <a href="#" className="hover:text-cyber-primary transition-colors">Turnirlar</a>
        </div>
        
        <div>
          {username ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-3 glass-panel px-4 py-2 rounded-full border border-cyber-primary/50 cursor-pointer hover:border-cyber-primary transition-colors" onClick={() => setIsLoginOpen(true)}>
                <User className="w-5 h-5 text-cyber-primary" />
                <span className="text-sm">
                  Sizning ismingiz: <strong className="text-cyber-primary">{username}</strong>
                </span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 rounded-full glass-panel border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                title="Chiqish"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsLoginOpen(true)}
              className="bg-cyber-purple hover:bg-purple-600 text-white px-6 py-2 rounded-full cyber-button font-semibold shadow-[0_0_15px_rgba(112,0,255,0.5)]"
            >
              Kirish
            </button>
          )}
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-6 py-12">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20 mt-10"
        >
          <h2 className="text-5xl md:text-7xl font-extrabold mb-6">
            KIBER MAKONGA <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-primary via-blue-400 to-cyber-purple neon-text-primary">
              XUSH KELIBSIZ
            </span>
          </h2>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Eng zamonaviy AI va multiplayer o'yinlar platformasi. O'z mahoratingizni sinab ko'ring va peshqadamlar qatoridan joy oling.
          </p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={handleStartRandom}
              className="bg-cyber-primary hover:bg-blue-400 text-black px-8 py-3 rounded-full font-bold flex items-center gap-2 cyber-button shadow-[0_0_20px_rgba(0,240,255,0.6)]"
            >
              <Play fill="currentColor" className="w-5 h-5" /> Boshlash
            </button>
            <button 
              onClick={() => navigate('/leaderboard')}
              className="glass-panel px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:border-cyber-primary/50 transition-colors"
            >
              <Trophy className="w-5 h-5 text-cyber-primary" /> Reyting
            </button>
          </div>
        </motion.div>

        {/* Trending Games */}
        <div id="trending-games" className="mb-12 flex justify-between items-end">
          <h3 className="text-3xl font-bold border-l-4 border-cyber-primary pl-4">Barcha O'yinlar</h3>
          <button onClick={scrollToAll} className="text-cyber-primary hover:text-white flex items-center gap-1 transition-colors">
            Barchasi <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {games.map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={game.active ? { y: -10, scale: 1.02 } : {}}
              onClick={() => handleGameClick(game)}
              className={`glass-panel rounded-2xl overflow-hidden cursor-pointer group border border-white/5 transition-all shadow-lg ${game.active ? "hover:border-cyber-primary/50 hover:shadow-[0_0_30px_rgba(0,240,255,0.2)]" : "opacity-40 grayscale pointer-events-auto"}`}
            >
              <div className={`h-40 bg-gradient-to-br ${game.color} relative overflow-hidden flex items-center justify-center`}>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                <Gamepad2 className="w-16 h-16 text-white/50 group-hover:text-white group-hover:scale-110 transition-all" />
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-xl font-bold group-hover:text-cyber-primary transition-colors">{game.title}</h4>
                </div>
                <p className="text-gray-400 text-sm">{game.desc}</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Users className="w-4 h-4" /> {game.active ? "Faol" : "Tez kunda"}
                  </div>
                  {game.active && (
                    <span className="bg-cyber-purple/20 text-cyber-purple text-xs px-2 py-1 rounded border border-cyber-purple/30">
                      O'ynash
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onSave={(name) => setUsername(name)} 
      />

      {/* Tez Kunda Modal */}
      <AnimatePresence>
        {isSoonModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSoonModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            ></motion.div>
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative glass-panel border border-cyber-primary/30 p-10 rounded-3xl w-full max-w-sm text-center shadow-[0_0_50px_rgba(0,240,255,0.3)]"
            >
              <button 
                onClick={() => setIsSoonModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="w-20 h-20 bg-cyber-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-cyber-primary">
                <Gamepad2 className="w-10 h-10 text-cyber-primary animate-bounce" />
              </div>
              <h2 className="text-3xl font-bold neon-text-primary mb-4 italic">TEZ KUNDA!</h2>
              <p className="text-gray-400 mb-6">
                Ushbu o'yin ustida bizning robotlarimiz tun-u kun ishlamoqda. Tez orada kiber-makonda ko'rishamiz!
              </p>
              <button 
                onClick={() => setIsSoonModalOpen(false)}
                className="w-full bg-cyber-primary text-black font-bold py-3 rounded-xl hover:bg-blue-400 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]"
              >
                Tushunarli
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
