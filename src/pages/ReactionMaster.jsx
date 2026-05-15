import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings2, Play, Target, Clock, Zap, X, Trophy } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const COLORS = [
  'from-cyber-primary to-blue-500 shadow-[0_0_20px_#00f0ff]',
  'from-cyber-secondary to-pink-500 shadow-[0_0_20px_#ff003c]',
  'from-cyber-purple to-purple-800 shadow-[0_0_20px_#7000ff]',
  'from-green-400 to-emerald-600 shadow-[0_0_20px_#4ade80]',
  'from-yellow-400 to-orange-500 shadow-[0_0_20px_#facc15]'
];

export default function ReactionMaster() {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState('menu'); // menu, playing, result
  const [config, setConfig] = useState({
    timePerButton: 1500, // ms
    totalButtons: 10,
    gridSize: 4 // 4x4
  });

  const [activeButton, setActiveButton] = useState(null); // { i, j, color, spawnTime }
  const [stats, setStats] = useState({ hits: 0, misses: 0, totalReactionTime: 0, score: 0 });
  const [buttonsSpawned, setButtonsSpawned] = useState(0);
  const [saving, setSaving] = useState(false);
  const [multiplier, setMultiplier] = useState(1);

  const timerRef = useRef(null);

  const startGame = () => {
    // Calculate multiplier based on settings
    // 1500ms is standard. 4x4 is standard.
    const timeMult = 1500 / config.timePerButton;
    const gridMult = config.gridSize / 4;
    const totalMult = Math.max(1, (timeMult * gridMult).toFixed(2));
    
    setMultiplier(totalMult);
    setStats({ hits: 0, misses: 0, totalReactionTime: 0, score: 0 });
    setButtonsSpawned(0);
    setGameState('playing');
    spawnNextButton();
  };

  const spawnNextButton = () => {
    setButtonsSpawned(prev => {
      const next = prev + 1;
      if (next > config.totalButtons) {
        endGame();
        return prev;
      }
      
      const i = Math.floor(Math.random() * config.gridSize);
      const j = Math.floor(Math.random() * config.gridSize);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      
      setActiveButton({ i, j, color, spawnTime: Date.now() });

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        handleMiss();
      }, config.timePerButton);

      return next;
    });
  };

  const handleHit = (i, j) => {
    if (!activeButton || activeButton.i !== i || activeButton.j !== j) return;
    
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const reactionTime = Date.now() - activeButton.spawnTime;
    const timeSaved = config.timePerButton - reactionTime;
    const points = Math.round((1000 + timeSaved) * multiplier); // Applied multiplier

    setStats(prev => ({
      ...prev,
      hits: prev.hits + 1,
      totalReactionTime: prev.totalReactionTime + reactionTime,
      score: prev.score + points
    }));

    setActiveButton(null);
    setTimeout(spawnNextButton, 200); // short delay between buttons
  };

  const handleMiss = () => {
    setStats(prev => ({ ...prev, misses: prev.misses + 1 }));
    setActiveButton(null);
    setTimeout(spawnNextButton, 200);
  };

  const endGame = async () => {
    setGameState('result');
    if (timerRef.current) clearTimeout(timerRef.current);
    // Note: Saving to Firebase is handled by the useEffect that watches gameState === 'result'
  };

  // Re-save logic for accurate state (because state in endGame might be stale)
  useEffect(() => {
    if (gameState === 'result') {
      const saveScore = async () => {
        const username = localStorage.getItem('shoxa_username');
        if (username && stats.score > 0) {
          setSaving(true);
          try {
            await addDoc(collection(db, 'leaderboard'), {
              username,
              score: stats.score,
              game: 'Reaction Master',
              reactionTime: stats.hits > 0 ? Math.round(stats.totalReactionTime / stats.hits) : 0,
              timestamp: serverTimestamp()
            });
          } catch (e) {
            console.error(e);
          } finally {
            setSaving(false);
          }
        }
      };
      saveScore();
    }
  }, [gameState]); // eslint-disable-line

  return (
    <div className="min-h-screen bg-cyber-dark text-white flex flex-col items-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>

      <header className="w-full max-w-6xl mx-auto p-6 relative z-10 flex justify-between items-center">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 hover:text-cyber-primary cyber-button px-4 py-2 rounded-lg glass-panel">
          <ArrowLeft className="w-5 h-5" /> Bosh sahifa
        </button>
        <h1 className="text-3xl font-bold neon-text-primary text-center flex-1">REACTION MASTER</h1>
        <div className="w-32"></div>
      </header>

      <main className="flex-1 w-full flex items-center justify-center relative z-10 p-6">
        <AnimatePresence mode="wait">
          {gameState === 'menu' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="glass-panel p-10 rounded-3xl max-w-md w-full border border-cyber-secondary/20 shadow-[0_0_50px_rgba(255,0,60,0.1)]"
            >
              <div className="flex items-center justify-center gap-3 mb-8">
                <Settings2 className="w-8 h-8 text-cyber-secondary" />
                <h2 className="text-2xl font-bold">O'yin Sozlamalari</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Vaqt (1 ta tugma uchun)</label>
                  <input type="range" min="500" max="3000" step="100" value={config.timePerButton} onChange={(e) => setConfig({...config, timePerButton: parseInt(e.target.value)})} className="w-full accent-cyber-secondary" />
                  <div className="text-right text-sm text-cyber-secondary font-bold">{config.timePerButton} ms</div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Jami Tugmalar Soni</label>
                  <input type="range" min="5" max="50" step="5" value={config.totalButtons} onChange={(e) => setConfig({...config, totalButtons: parseInt(e.target.value)})} className="w-full accent-cyber-secondary" />
                  <div className="text-right text-sm text-cyber-secondary font-bold">{config.totalButtons} ta</div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Maydon Kengligi ({config.gridSize}x{config.gridSize})</label>
                  <input type="range" min="3" max="8" value={config.gridSize} onChange={(e) => setConfig({...config, gridSize: parseInt(e.target.value)})} className="w-full accent-cyber-secondary" />
                </div>

                <button onClick={startGame} className="w-full mt-8 bg-gradient-to-r from-cyber-secondary to-pink-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,0,60,0.4)]">
                  <Play className="w-5 h-5" fill="currentColor" /> Boshlash
                </button>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
              <div className="flex gap-8 mb-8 text-xl font-bold">
                <div className="text-cyber-primary flex items-center gap-2"><Target /> {stats.hits}</div>
                <div className="text-cyber-secondary flex items-center gap-2"><X /> {stats.misses}</div>
                <div className="text-white flex items-center gap-2"><Zap className="text-yellow-400" /> x{multiplier}</div>
                <div className="text-white">Qoldi: {config.totalButtons - buttonsSpawned + 1}</div>
              </div>

              <div 
                className="grid gap-2 p-4 glass-panel rounded-2xl border border-white/10"
                style={{ gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: config.gridSize }).map((_, i) => (
                  Array.from({ length: config.gridSize }).map((_, j) => {
                    const isActive = activeButton && activeButton.i === i && activeButton.j === j;
                    return (
                      <div 
                        key={`${i}-${j}`} 
                        className="w-16 h-16 md:w-20 md:h-20 bg-black/40 rounded-xl relative flex items-center justify-center"
                      >
                        <AnimatePresence>
                          {isActive && (
                            <motion.button
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              whileTap={{ scale: 0.8 }}
                              onMouseDown={() => handleHit(i, j)}
                              className={`absolute inset-2 rounded-lg bg-gradient-to-br ${activeButton.color}`}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                ))}
              </div>
            </motion.div>
          )}

          {gameState === 'result' && (
            <motion.div key="result" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel p-10 rounded-3xl max-w-md w-full text-center">
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
              <h2 className="text-3xl font-bold mb-6">O'yin Tugadi!</h2>
              
              <div className="space-y-4 mb-8 text-left bg-black/30 p-6 rounded-2xl">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">Umumiy Ball:</span>
                  <span className="text-2xl font-bold text-cyber-primary">{stats.score}</span>
                </div>
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">O'rtacha Reaksiya:</span>
                  <span className="text-xl font-bold text-cyber-secondary">
                    {stats.hits > 0 ? Math.round(stats.totalReactionTime / stats.hits) : 0} ms
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Aniq urishlar:</span>
                  <span className="font-bold">{stats.hits} / {config.totalButtons}</span>
                </div>
              </div>

              {saving && <p className="text-cyber-primary animate-pulse mb-4">Natija saqlanmoqda...</p>}

              <div className="flex gap-4 justify-center">
                <button onClick={() => setGameState('menu')} className="px-6 py-3 bg-cyber-secondary text-white font-bold rounded-xl hover:bg-pink-600 transition-colors shadow-[0_0_15px_rgba(255,0,60,0.5)]">
                  Qayta O'ynash
                </button>
                <button onClick={() => navigate('/leaderboard')} className="px-6 py-3 glass-panel text-white font-bold rounded-xl hover:border-cyber-primary transition-colors">
                  Reyting
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
