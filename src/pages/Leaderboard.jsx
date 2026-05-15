import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, ArrowLeft, Crown, Medal, Star, Zap, User, Gamepad2, X, Clock, UserPlus } from 'lucide-react';
import LoginModal from '../components/LoginModal';
import { db } from '../firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';

const GameStatCard = ({ gameName, stats }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  return (
    <motion.div className="bg-black/40 border border-white/10 rounded-xl p-4 overflow-hidden">
      <div 
        className="flex justify-between items-center cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h4 className="font-bold uppercase text-lg group-hover:text-cyber-primary transition-colors">{gameName}</h4>
        <div className="text-right">
          <span className="text-xs text-gray-500 block">Eng yuqori ball</span>
          <span className="font-bold text-cyber-secondary text-lg">{stats.score.toLocaleString()}</span>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            className="pt-4 border-t border-white/5 grid grid-cols-2 gap-4"
          >
            <div className="bg-white/5 p-3 rounded-lg">
              <span className="text-xs text-gray-400 block mb-1">Eng Yuqori Rekord</span>
              <span className="font-bold text-cyber-primary flex items-center gap-2">
                <Star className="w-4 h-4" /> {stats.score.toLocaleString()}
              </span>
            </div>
            
            {stats.reactionTime && (
              <div className="bg-white/5 p-3 rounded-lg">
                <span className="text-xs text-gray-400 block mb-1">O'rtacha Reaksiya</span>
                <span className="font-bold text-[#00FFFF] flex items-center gap-2">
                  <Zap className="w-4 h-4" /> {stats.reactionTime} ms
                </span>
              </div>
            )}

            {stats.timestamp && (
              <div className="col-span-2 bg-white/5 p-3 rounded-lg">
                <span className="text-xs text-gray-400 block mb-1">O'rnatilgan sana</span>
                <span className="font-bold text-gray-300 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> {stats.timestamp?.toDate ? stats.timestamp.toDate().toLocaleString() : 'Noma\'lum'}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function Leaderboard() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const fetchUsername = () => {
    setCurrentUser(localStorage.getItem('shoxa_username'));
  };

  useEffect(() => {
    fetchUsername();
  }, []);

  useEffect(() => {
    // We fetch all records to aggregate them. For a huge app this might need a Cloud Function,
    // but for our prototype, this is perfectly fine.
    const q = query(collection(db, 'leaderboard'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allRecords = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Aggregation Logic:
      // userMap = { 
      //    "username": { 
      //        games: { "Reaction Master": { score, reactionTime }, "Nuqtalar va Qutilar": { score } } 
      //    } 
      // }
      const userMap = {};

      allRecords.forEach(record => {
        const u = record.username || "Unknown";
        const g = record.game || "Boshqa";
        const s = record.score || 0;

        // Ignore invalid "Boshqa" records caused by the previous bug
        if (g === "Boshqa") return;

        if (!userMap[u]) {
          userMap[u] = { games: {} };
        }

        // If this game hasn't been recorded for this user, or if this new score is higher
        if (!userMap[u].games[g] || s > userMap[u].games[g].score) {
          userMap[u].games[g] = {
            score: s,
            reactionTime: record.reactionTime || null,
            timestamp: record.timestamp || null
          };
        }
      });

      // Now calculate Total Score and convert to array
      const aggregatedPlayers = Object.keys(userMap).map(username => {
        const userGames = userMap[username].games;
        let totalScore = 0;
        
        Object.values(userGames).forEach(gameData => {
          totalScore += gameData.score;
        });

        return {
          username,
          totalScore,
          games: userGames,
          gamesPlayedCount: Object.keys(userGames).length
        };
      });

      // Sort by totalScore descending
      aggregatedPlayers.sort((a, b) => b.totalScore - a.totalScore);
      
      setPlayers(aggregatedPlayers);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getRankStyle = (rank) => {
    switch(rank) {
      case 1:
        return 'border-[#FFD700] shadow-[0_0_30px_rgba(255,215,0,0.5)] from-[#FFD700]/20 to-black/80';
      case 2:
        return 'border-[#00FFFF] shadow-[0_0_25px_rgba(0,255,255,0.4)] from-[#00FFFF]/20 to-black/80';
      case 3:
        return 'border-[#C0C0C0] shadow-[0_0_20px_rgba(192,192,192,0.4)] from-[#C0C0C0]/20 to-black/80';
      default:
        return 'border-white/10 hover:border-cyber-primary/50 bg-black/40';
    }
  };

  const TopPlayerCard = ({ player, rank }) => {
    if (!player) return null;
    
    let colors, icon, delay, height;
    if (rank === 1) {
      colors = "text-[#FFD700] border-[#FFD700] shadow-[0_0_40px_rgba(255,215,0,0.6)] from-[#FFD700]/30 to-[#FF8C00]/10";
      icon = <Crown className="w-12 h-12 mb-2 text-[#FFD700] drop-shadow-[0_0_15px_#FFD700]" />;
      delay = 0;
      height = "md:-mt-12"; // Elevate 1st place
    } else if (rank === 2) {
      colors = "text-[#00FFFF] border-[#00FFFF] shadow-[0_0_30px_rgba(0,255,255,0.5)] from-[#00FFFF]/30 to-[#0000FF]/10";
      icon = <Medal className="w-10 h-10 mb-2 text-[#00FFFF] drop-shadow-[0_0_15px_#00FFFF]" />;
      delay = 0.2;
      height = "md:mt-8";
    } else {
      colors = "text-[#E5E4E2] border-[#E5E4E2] shadow-[0_0_25px_rgba(229,228,226,0.4)] from-[#E5E4E2]/30 to-[#808080]/10";
      icon = <Medal className="w-10 h-10 mb-2 text-[#E5E4E2] drop-shadow-[0_0_15px_#E5E4E2]" />;
      delay = 0.4;
      height = "md:mt-12";
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay }}
        whileHover={{ scale: 1.05, y: -10 }}
        onClick={() => setSelectedPlayer({ ...player, rank })}
        className={`relative p-1 rounded-2xl bg-gradient-to-b ${colors} ${height} w-full max-w-[280px] mx-auto z-20 cursor-pointer`}
      >
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          <div className="absolute top-0 left-[-100%] w-[200%] h-[200%] bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[45deg] animate-[shine_3s_infinite]"></div>
        </div>
        
        <div className="bg-black/80 backdrop-blur-md rounded-xl p-6 flex flex-col items-center border border-white/5 h-full relative z-10">
          <motion.div 
            animate={{ y: [0, -10, 0] }} 
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay }}
          >
            {icon}
          </motion.div>
          
          <div className="text-4xl font-black mb-2 opacity-30 absolute top-4 right-4 italic">#{rank}</div>
          
          <h3 className={`text-xl md:text-2xl font-black uppercase tracking-wider mb-4 text-center ${rank === 1 ? 'neon-text-primary text-[#FFD700]' : ''}`}>
            {player.username}
          </h3>
          
          <div className="w-full space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-gray-400 text-sm">Umumiy Ball</span>
              <span className={`font-bold text-lg ${colors.split(' ')[0]}`}>{player.totalScore.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400 text-sm flex items-center gap-1"><Gamepad2 className="w-3 h-3"/> O'ynalgan O'yinlar</span>
              <span className="font-bold text-xs text-cyber-purple">{player.gamesPlayedCount} ta</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#020202] text-white relative overflow-hidden font-cyber">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 w-full h-[50vh] bg-gradient-to-b from-cyber-purple/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        
        {/* Animated Particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyber-primary rounded-full blur-[1px]"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100,
              opacity: Math.random() * 0.5 + 0.3
            }}
            animate={{ 
              y: -100,
              x: `calc(${Math.random() * 100}vw)`
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      <header className="relative z-10 w-full max-w-6xl mx-auto p-6 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 hover:text-white glass-panel px-4 py-2 rounded-lg transition-colors border border-white/10 hover:border-white/30">
          <ArrowLeft className="w-5 h-5" /> Orqaga
        </button>
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyber-primary via-white to-cyber-purple drop-shadow-[0_0_15px_rgba(0,240,255,0.5)] tracking-widest uppercase">
          Global Reyting
        </h1>
        <div className="w-24"></div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-16 h-16 border-4 border-cyber-primary border-t-transparent rounded-full animate-spin shadow-[0_0_30px_#00f0ff]"></div>
          </div>
        ) : (
          <>
            {!currentUser && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 glass-panel border-l-4 border-l-red-500 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 bg-red-500/5 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
              >
                <div className="w-14 h-14 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0 border border-red-500/30">
                  <User className="w-7 h-7 text-red-500" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h4 className="text-xl font-bold text-red-500 mb-1 uppercase tracking-wider">Siz hali ham ro'yxatdan o'tmagansiz!</h4>
                  <p className="text-gray-400">
                    Siz hali ham ro'yxatdan o'tmagansiz, shuning uchun ham reytinglar oynasiga qo'shila olmaysiz. Reytingda ko'rinish uchun ismingizni kiriting.
                  </p>
                </div>
                <button 
                  onClick={() => setIsLoginOpen(true)}
                  className="bg-cyber-primary text-black font-bold px-6 py-3 rounded-xl flex items-center gap-2 hover:scale-105 transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] whitespace-nowrap"
                >
                  <UserPlus className="w-5 h-5" /> Ro'yxatdan o'tish
                </button>
              </motion.div>
            )}
            
            {/* Top 3 Podium */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20 items-end px-4">
              <TopPlayerCard player={players[1]} rank={2} />
              <TopPlayerCard player={players[0]} rank={1} />
              <TopPlayerCard player={players[2]} rank={3} />
            </div>

            {/* Other Players List */}
            <div className="space-y-4 max-w-4xl mx-auto pb-20">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                <Star className="text-cyber-primary" /> Barcha O'yinchilar
              </h3>
              
              <AnimatePresence>
                {players.slice(3).map((player, idx) => {
                  const actualRank = idx + 4;
                  return (
                    <motion.div
                      key={player.username}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.01, x: 10 }}
                      onClick={() => setSelectedPlayer({ ...player, rank: actualRank })}
                      className="glass-panel border border-white/5 hover:border-cyber-primary/40 rounded-xl p-4 flex items-center justify-between group transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-6">
                        <div className="text-2xl font-black text-gray-600 w-12 text-center group-hover:text-cyber-primary transition-colors">
                          #{actualRank}
                        </div>
                        <div>
                          <h4 className="text-xl font-bold uppercase tracking-wide group-hover:neon-text-primary transition-all">
                            {player.username}
                          </h4>
                          <p className="text-xs text-gray-500 uppercase">{player.gamesPlayedCount} ta o'yin</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end w-32">
                        <span className="text-xs text-gray-500">Umumiy Ball</span>
                        <span className="text-xl font-black text-white group-hover:text-cyber-primary transition-colors">
                          {player.totalScore.toLocaleString()}
                        </span>
                      </div>
                    </motion.div>
                  )
                })}
                
                {players.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Hozircha hech qanday rekord yo'q. Birinchi bo'ling!
                  </div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
      </main>
      
      {/* CSS for custom animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shine {
          0% { transform: translateX(-100%) skewX(45deg); }
          100% { transform: translateX(200%) skewX(45deg); }
        }
      `}} />

      {/* Player Profile Modal */}
      <AnimatePresence>
        {selectedPlayer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPlayer(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            ></motion.div>

            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`relative glass-panel p-8 rounded-3xl w-full max-w-2xl border-2 shadow-[0_0_50px_rgba(0,240,255,0.15)] ${
                selectedPlayer.rank === 1 ? 'border-[#FFD700]' : 
                selectedPlayer.rank === 2 ? 'border-[#00FFFF]' : 
                selectedPlayer.rank === 3 ? 'border-[#C0C0C0]' : 'border-cyber-primary'
              }`}
            >
              <button 
                onClick={() => setSelectedPlayer(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="flex items-center gap-6 mb-8 border-b border-white/10 pb-6">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black border-2 bg-black/50 ${
                  selectedPlayer.rank === 1 ? 'border-[#FFD700] text-[#FFD700] shadow-[0_0_20px_#FFD700]' : 
                  selectedPlayer.rank === 2 ? 'border-[#00FFFF] text-[#00FFFF] shadow-[0_0_20px_#00FFFF]' : 
                  selectedPlayer.rank === 3 ? 'border-[#C0C0C0] text-[#C0C0C0] shadow-[0_0_20px_#C0C0C0]' : 'border-cyber-primary text-cyber-primary'
                }`}>
                  #{selectedPlayer.rank}
                </div>
                <div>
                  <h2 className="text-3xl font-black uppercase tracking-wider">{selectedPlayer.username}</h2>
                  <p className="text-gray-400 flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-cyber-primary" /> Umumiy Ball: <span className="font-bold text-white">{selectedPlayer.totalScore.toLocaleString()}</span>
                  </p>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-cyber-primary">
                <Gamepad2 className="w-5 h-5" /> O'ynalgan O'yinlar Statistikasi
              </h3>

              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                {Object.entries(selectedPlayer.games).map(([gameName, stats], idx) => {
                  return (
                    <GameStatCard key={idx} gameName={gameName} stats={stats} />
                  );
                })}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onSave={(name) => {
          setCurrentUser(name);
          setIsLoginOpen(false);
        }} 
      />

    </div>
  );
}
