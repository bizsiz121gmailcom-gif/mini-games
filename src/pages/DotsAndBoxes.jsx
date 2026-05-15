import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings2, Play } from 'lucide-react';
import GameBoard from '../components/DotsAndBoxes/GameBoard';

export default function DotsAndBoxes() {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameover'
  const [config, setConfig] = useState({
    gridSize: 5,
    difficulty: 'normal', // 'easy', 'normal', 'hard', 'pvp'
  });

  const startGame = () => {
    setGameState('playing');
  };

  const resetGame = () => {
    setGameState('menu');
  };

  return (
    <div className="min-h-screen bg-cyber-dark text-white flex flex-col items-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
      
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto p-6 relative z-10 flex justify-between items-center">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-cyber-primary transition-colors cyber-button px-4 py-2 rounded-lg glass-panel"
        >
          <ArrowLeft className="w-5 h-5" /> Bosh sahifa
        </button>
        <h1 className="text-3xl font-bold neon-text-primary text-center tracking-widest flex-1">
          NUQTALAR VA QUTILAR
        </h1>
        <div className="w-32"></div> {/* Spacer for centering */}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex items-center justify-center relative z-10 p-6">
        <AnimatePresence mode="wait">
          {gameState === 'menu' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
              className="glass-panel p-10 rounded-3xl max-w-md w-full shadow-[0_0_50px_rgba(0,240,255,0.1)] border border-cyber-primary/20"
            >
              <div className="flex items-center justify-center gap-3 mb-8">
                <Settings2 className="w-8 h-8 text-cyber-primary" />
                <h2 className="text-2xl font-bold">O'yin Sozlamalari</h2>
              </div>

              <div className="space-y-6">
                {/* Grid Size */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Maydon O'lchami ({config.gridSize}x{config.gridSize})</label>
                  <input 
                    type="range" 
                    min="5" 
                    max="50" 
                    value={config.gridSize} 
                    onChange={(e) => setConfig({ ...config, gridSize: parseInt(e.target.value) })}
                    className="w-full accent-cyber-primary"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>5x5</span>
                    <span>10x10</span>
                    <span>30x30</span>
                    <span>50x50</span>
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Qiyinlik Darajasi (AI)</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['easy', 'normal', 'hard', 'pvp'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setConfig({ ...config, difficulty: level })}
                        className={`py-3 rounded-xl border font-semibold transition-all ${
                          config.difficulty === level 
                            ? 'bg-cyber-primary/20 border-cyber-primary text-cyber-primary shadow-[0_0_15px_rgba(0,240,255,0.3)]' 
                            : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                        }`}
                      >
                        {level === 'pvp' ? '2 O\'yinchi' : level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ))}
                  </div>
                  {config.difficulty === 'hard' && config.gridSize > 15 && (
                    <p className="text-xs text-cyber-secondary mt-2">
                      Ogohlantirish: Katta maydonlarda "Hard" AI sekinroq ishlashi mumkin.
                    </p>
                  )}
                </div>

                {/* Start Button */}
                <button 
                  onClick={startGame}
                  className="w-full mt-8 bg-gradient-to-r from-cyber-primary to-blue-600 hover:from-blue-400 hover:to-cyber-primary text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                >
                  <Play className="w-5 h-5" fill="currentColor" /> Boshlash
                </button>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div 
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-6xl flex flex-col items-center"
            >
              <GameBoard config={config} onExit={resetGame} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
