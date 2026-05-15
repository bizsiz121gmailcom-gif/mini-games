import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings2, Play, User, Bot, RefreshCw, Trophy, Zap, MessageSquare } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const API_KEY = "AIzaSyANl47A9vPohWvcaAgL5EVcWy4B9sIQf3k";
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export default function TicTacToe() {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState('menu'); // menu, modeSelect, difficultySelect, playing, result
  const [mode, setMode] = useState(null); // 'pvp', 'pve'
  const [difficulty, setDifficulty] = useState('impossible'); // 'easy', 'hard', 'impossible'
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiComment, setAiComment] = useState("");
  const [saving, setSaving] = useState(false);

  // Minimax Logic
  const checkWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: lines[i] };
      }
    }
    if (squares.every(s => s !== null)) return { winner: 'draw', line: null };
    return null;
  };

  const minimax = (newBoard, depth, isMaximizing) => {
    const result = checkWinner(newBoard);
    if (result) {
      if (result.winner === 'O') return 10 - depth;
      if (result.winner === 'X') return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (newBoard[i] === null) {
          newBoard[i] = 'O';
          let score = minimax(newBoard, depth + 1, false);
          newBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (newBoard[i] === null) {
          newBoard[i] = 'X';
          let score = minimax(newBoard, depth + 1, true);
          newBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getAiMove = useCallback((currentBoard) => {
    if (difficulty === 'easy') {
      const availableMoves = currentBoard.map((s, i) => s === null ? i : null).filter(i => i !== null);
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (difficulty === 'hard' && Math.random() > 0.95) {
        const availableMoves = currentBoard.map((s, i) => s === null ? i : null).filter(i => i !== null);
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // Impossible or Hard (random check failed) uses Minimax
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = 'O';
        let score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }, [difficulty]);

  const handleGeminiComment = async (currentBoard, result) => {
    try {
      const boardStr = currentBoard.map(s => s || "-").join("");
      const prompt = `Sen kiberpank o'yinidagi juda aqlli AI san. Hozir Tic-Tac-Toe o'ynayapmiz. 
      Doska: ${boardStr}. O'yin natijasi: ${result || "davom etmoqda"}. 
      Qisqa, kiber-uslubda, o'yinchini biroz mazax qiladigan yoki taktikangni maqtab qo'yadigan 1 ta gap yoz. O'zbek tilida bo'lsin.`;
      
      const resultGen = await model.generateContent(prompt);
      const response = await resultGen.response;
      setAiComment(response.text());
    } catch (error) {
      setAiComment("Taktika tahlil qilinmoqda...");
    }
  };

  const handleClick = (i) => {
    if (board[i] || winner || aiThinking) return;

    const newBoard = [...board];
    newBoard[i] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setIsXNext(!isXNext);

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      setGameState('result');
      if (result.winner === 'X' && mode === 'pve') {
          saveScore(difficulty === 'impossible' ? 2000 : difficulty === 'hard' ? 1000 : 500);
      }
    } else if (mode === 'pve' && isXNext) {
      setAiThinking(true);
      setTimeout(() => {
        const move = getAiMove(newBoard);
        newBoard[move] = 'O';
        setBoard(newBoard);
        setIsXNext(true);
        setAiThinking(false);
        const aiResult = checkWinner(newBoard);
        if (aiResult) {
          setWinner(aiResult.winner);
          setWinningLine(aiResult.line);
          setGameState('result');
        }
        handleGeminiComment(newBoard, aiResult?.winner);
      }, 600);
    }
  };

  const saveScore = async (points) => {
    const username = localStorage.getItem('shoxa_username');
    if (username) {
      setSaving(true);
      try {
        await addDoc(collection(db, 'leaderboard'), {
          username,
          score: points,
          game: 'Tic-Tac-Toe',
          difficulty: difficulty,
          timestamp: serverTimestamp()
        });
      } catch (e) {
        console.error(e);
      } finally {
        setSaving(false);
      }
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
    setGameState('playing');
    setAiComment("");
  };

  return (
    <div className="min-h-screen bg-cyber-dark text-white flex flex-col items-center relative overflow-hidden font-cyber">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none"></div>
      
      <header className="w-full max-w-6xl mx-auto p-6 relative z-10 flex justify-between items-center">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 hover:text-cyber-primary glass-panel px-4 py-2 rounded-lg transition-all">
          <ArrowLeft className="w-5 h-5" /> Home
        </button>
        <h1 className="text-3xl font-bold neon-text-primary uppercase tracking-tighter">X va O: Cyber Jangi</h1>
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
              className="glass-panel p-10 rounded-3xl max-w-md w-full border border-cyber-primary/20 text-center"
            >
              <h2 className="text-2xl font-bold mb-8">Rejimni tanlang</h2>
              <div className="space-y-4">
                <button 
                  onClick={() => { setMode('pve'); setGameState('difficultySelect'); }}
                  className="w-full bg-cyber-primary text-black font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                >
                  <Bot className="w-6 h-6" /> AI BILAN O'YNASH
                </button>
                <button 
                  onClick={() => { setMode('pvp'); setGameState('playing'); }}
                  className="w-full bg-cyber-purple text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-[0_0_20px_rgba(112,0,255,0.4)]"
                >
                  <User className="w-6 h-6" /> 2 KISHILIK (PvP)
                </button>
              </div>
            </motion.div>
          )}

          {gameState === 'difficultySelect' && (
            <motion.div 
              key="difficulty"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-panel p-10 rounded-3xl max-w-md w-full border border-cyber-secondary/20 text-center"
            >
              <h2 className="text-2xl font-bold mb-8">AI Qiyinligi</h2>
              <div className="space-y-4">
                <button onClick={() => { setDifficulty('easy'); setGameState('playing'); }} className="w-full bg-green-500/20 text-green-400 border border-green-500/50 py-3 rounded-xl font-bold hover:bg-green-500 hover:text-black transition-all">OSON (EASY)</button>
                <button onClick={() => { setDifficulty('hard'); setGameState('playing'); }} className="w-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 py-3 rounded-xl font-bold hover:bg-yellow-500 hover:text-black transition-all">QIYIN (HARD)</button>
                <button onClick={() => { setDifficulty('impossible'); setGameState('playing'); }} className="w-full bg-red-500/20 text-red-400 border border-red-500/50 py-3 rounded-xl font-bold hover:bg-red-500 hover:text-black transition-all shadow-[0_0_15px_rgba(255,0,0,0.3)]">ILOJSIZ (IMPOSSIBLE)</button>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
              <div className="mb-6 flex items-center gap-4 glass-panel px-6 py-2 rounded-full border border-white/10">
                <div className={`flex items-center gap-2 ${isXNext ? 'text-cyber-primary' : 'text-gray-500'}`}>
                  <User className="w-4 h-4" /> SIZ (X)
                </div>
                <div className="text-gray-600">|</div>
                <div className={`flex items-center gap-2 ${!isXNext ? 'text-cyber-secondary' : 'text-gray-500'}`}>
                   {mode === 'pve' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />} {mode === 'pve' ? 'AI' : 'O'} (O)
                </div>
              </div>

              {/* Fixed height container for AI messages to prevent layout shift */}
              <div className="h-20 w-full flex flex-col items-center justify-center mb-4">
                <AnimatePresence>
                  {aiComment && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-cyber-primary/10 border border-cyber-primary/30 p-3 rounded-2xl max-w-sm flex gap-3 items-start shadow-[0_0_15px_rgba(0,240,255,0.1)]"
                    >
                        <MessageSquare className="w-5 h-5 text-cyber-primary flex-shrink-0 mt-0.5" />
                        <p className="text-xs md:text-sm italic text-cyber-primary">"{aiComment}"</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {aiThinking && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-cyber-primary animate-pulse flex items-center gap-2 mt-2 font-bold text-sm"
                  >
                      <Zap className="w-4 h-4" /> AI FIKRLAMOQDA...
                  </motion.p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 p-4 glass-panel rounded-3xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                {board.map((square, i) => (
                  <button
                    key={i}
                    onClick={() => handleClick(i)}
                    disabled={square !== null || winner !== null || (!isXNext && mode === 'pve')}
                    className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl flex items-center justify-center text-4xl font-black transition-all transform hover:scale-105 ${
                      winningLine?.includes(i) ? 'bg-cyber-primary text-black shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'glass-panel border border-white/5 hover:border-white/20'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      {square === 'X' && (
                        <motion.span 
                          key="X"
                          initial={{ scale: 0.5, opacity: 0, rotate: -45 }} 
                          animate={{ scale: 1, opacity: 1, rotate: 0 }} 
                          className="text-cyber-primary drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]"
                        >
                          X
                        </motion.span>
                      )}
                      {square === 'O' && (
                        <motion.span 
                          key="O"
                          initial={{ scale: 0.5, opacity: 0, rotate: 45 }} 
                          animate={{ scale: 1, opacity: 1, rotate: 0 }} 
                          className="text-cyber-secondary drop-shadow-[0_0_10px_rgba(255,0,255,0.5)]"
                        >
                          O
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {gameState === 'result' && (
            <motion.div key="result" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel p-10 rounded-3xl max-w-md w-full text-center border border-white/10">
              <Trophy className="w-16 h-16 text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
              <h2 className="text-3xl font-bold mb-4">
                {winner === 'draw' ? 'DURANG!' : `${winner === 'X' ? 'SIZ' : (mode === 'pve' ? 'AI' : 'O')} G'ALABA QILDI!`}
              </h2>
              
              <div className="p-6 bg-black/30 rounded-2xl mb-8">
                 <p className="text-gray-400">
                     {winner === 'X' && mode === 'pve' ? `Siz ${difficulty} darajada AI ni yengdingiz! Ballar reytingga yuborildi.` : 'Yaxshi o\'yin bo\'ldi.'}
                 </p>
              </div>

              {saving && <p className="text-cyber-primary animate-pulse mb-4 text-sm">Reyting saqlanmoqda...</p>}

              <div className="flex gap-4 justify-center">
                <button onClick={resetGame} className="px-6 py-3 bg-cyber-primary text-black font-bold rounded-xl hover:scale-105 transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] flex items-center gap-2">
                  <RefreshCw className="w-5 h-5" /> Qayta O'ynash
                </button>
                <button onClick={() => navigate('/leaderboard')} className="px-6 py-3 glass-panel text-white font-bold rounded-xl hover:border-cyber-primary transition-all">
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
