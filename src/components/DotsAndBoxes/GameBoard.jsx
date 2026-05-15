import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Trophy, RefreshCw, X } from 'lucide-react';

// Help function to create 2D array
const create2DArray = (rows, cols, initial = 0) => 
  Array.from({ length: rows }, () => Array(cols).fill(initial));

export default function GameBoard({ config, onExit }) {
  const { gridSize, difficulty } = config;
  // gridSize is the number of boxes. So dots are gridSize + 1
  const dotsCount = gridSize + 1;

  const [hLines, setHLines] = useState(() => create2DArray(dotsCount, gridSize, 0));
  const [vLines, setVLines] = useState(() => create2DArray(gridSize, dotsCount, 0));
  const [boxes, setBoxes] = useState(() => create2DArray(gridSize, gridSize, 0));
  
  const [currentPlayer, setCurrentPlayer] = useState(1); // 1 = Player (Blue), 2 = Opponent/AI (Red)
  const [scores, setScores] = useState({ 1: 0, 2: 0 });
  const [gameOver, setGameOver] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Check if a line completes any box
  const checkForCompletedBoxes = useCallback((newH, newV, player) => {
    let newBoxes = [...boxes.map(row => [...row])];
    let boxesCompleted = 0;

    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (newBoxes[i][j] === 0) {
          // A box is complete if top, bottom, left, right lines are drawn
          if (
            newH[i][j] !== 0 && // top
            newH[i + 1][j] !== 0 && // bottom
            newV[i][j] !== 0 && // left
            newV[i][j + 1] !== 0 // right
          ) {
            newBoxes[i][j] = player;
            boxesCompleted++;
          }
        }
      }
    }
    return { newBoxes, boxesCompleted };
  }, [boxes, gridSize]);

  const handleLineClick = useCallback((type, i, j) => {
    if (gameOver || isAiThinking) return;
    if (type === 'h' && hLines[i][j] !== 0) return;
    if (type === 'v' && vLines[i][j] !== 0) return;

    let newH = [...hLines.map(row => [...row])];
    let newV = [...vLines.map(row => [...row])];

    if (type === 'h') newH[i][j] = currentPlayer;
    if (type === 'v') newV[i][j] = currentPlayer;

    const { newBoxes, boxesCompleted } = checkForCompletedBoxes(newH, newV, currentPlayer);

    setHLines(newH);
    setVLines(newV);
    
    if (boxesCompleted > 0) {
      setBoxes(newBoxes);
      setScores(prev => ({ ...prev, [currentPlayer]: prev[currentPlayer] + boxesCompleted }));
      // Player gets another turn, so we don't switch currentPlayer
    } else {
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    }
  }, [gameOver, isAiThinking, hLines, vLines, currentPlayer, checkForCompletedBoxes]);

  // AI Turn Logic
  useEffect(() => {
    if (difficulty !== 'pvp' && currentPlayer === 2 && !gameOver) {
      setIsAiThinking(true);
      
      // Artificial delay for realism
      const delay = difficulty === 'hard' ? 600 : 300;
      
      const timer = setTimeout(() => {
        makeAiMove();
        setIsAiThinking(false);
      }, delay);
      
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, gameOver, hLines, vLines, boxes]);

  // Check Game Over
  useEffect(() => {
    const totalBoxes = gridSize * gridSize;
    if (scores[1] + scores[2] === totalBoxes && totalBoxes > 0) {
      setGameOver(true);
    }
  }, [scores, gridSize]);

  const makeAiMove = () => {
    // 1. Find all available moves
    const available = [];
    for (let i = 0; i < dotsCount; i++) {
      for (let j = 0; j < gridSize; j++) {
        if (hLines[i][j] === 0) available.push({ type: 'h', i, j });
      }
    }
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < dotsCount; j++) {
        if (vLines[i][j] === 0) available.push({ type: 'v', i, j });
      }
    }

    if (available.length === 0) return;

    let move = null;

    if (difficulty === 'easy') {
      move = available[Math.floor(Math.random() * available.length)];
    } 
    else {
      // Normal & Hard: Look for completing boxes first
      let completingMoves = [];
      let safeMoves = []; // Moves that don't give the opponent a box
      
      available.forEach(m => {
        let tempH = [...hLines.map(r => [...r])];
        let tempV = [...vLines.map(r => [...r])];
        if (m.type === 'h') tempH[m.i][m.j] = 2;
        if (m.type === 'v') tempV[m.i][m.j] = 2;
        
        const { boxesCompleted } = checkForCompletedBoxes(tempH, tempV, 2);
        if (boxesCompleted > 0) {
          completingMoves.push({ move: m, count: boxesCompleted });
        } else {
          // Check if this move gives opponent a box
          let givesBox = false;
          // Check adjacent boxes for 3 lines
          if (m.type === 'h') {
            if (m.i > 0 && tempH[m.i-1][m.j] !== 0 && tempV[m.i-1][m.j] !== 0 && tempV[m.i-1][m.j+1] !== 0) givesBox = true; // Top box
            if (m.i < gridSize && tempH[m.i+1][m.j] !== 0 && tempV[m.i][m.j] !== 0 && tempV[m.i][m.j+1] !== 0) givesBox = true; // Bottom box
          } else {
            if (m.j > 0 && tempV[m.i][m.j-1] !== 0 && tempH[m.i][m.j-1] !== 0 && tempH[m.i+1][m.j-1] !== 0) givesBox = true; // Left box
            if (m.j < gridSize && tempV[m.i][m.j+1] !== 0 && tempH[m.i][m.j] !== 0 && tempH[m.i+1][m.j] !== 0) givesBox = true; // Right box
          }
          if (!givesBox) safeMoves.push(m);
        }
      });

      if (completingMoves.length > 0) {
        // Hard mode: prioritize moves that complete 2 boxes, then 1 box
        if (difficulty === 'hard') {
          completingMoves.sort((a, b) => b.count - a.count);
        }
        move = completingMoves[0].move;
      } else if (safeMoves.length > 0) {
        move = safeMoves[Math.floor(Math.random() * safeMoves.length)];
      } else {
        // Forced to give a box. Hard mode could optimize this to give minimum chains, but we keep it simple here.
        move = available[Math.floor(Math.random() * available.length)];
      }
    }

    if (move) {
      handleLineClick(move.type, move.i, move.j);
    }
  };

  // Rendering sizes
  // We want the board to fit within the screen. 
  // Max width roughly 800px or full screen.
  // We will use percentages or viewport relative sizing.
  const getLineColor = (val) => {
    if (val === 1) return 'bg-cyber-primary shadow-[0_0_10px_#00f0ff]';
    if (val === 2) return 'bg-cyber-secondary shadow-[0_0_10px_#ff003c]';
    return 'bg-white/10 hover:bg-white/30 cursor-pointer';
  };

  const getBoxColor = (val) => {
    if (val === 1) return 'bg-cyber-primary/40 backdrop-blur-sm';
    if (val === 2) return 'bg-cyber-secondary/40 backdrop-blur-sm';
    return 'bg-transparent';
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Bar HUD */}
      <div className="w-full max-w-4xl glass-panel p-4 rounded-2xl flex justify-between items-center mb-8 shadow-lg">
        {/* Player 1 */}
        <div className={`flex items-center gap-4 p-3 rounded-xl transition-all ${currentPlayer === 1 ? 'bg-cyber-primary/20 border border-cyber-primary shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'opacity-50'}`}>
          <div className="w-12 h-12 rounded-full bg-cyber-primary/20 border-2 border-cyber-primary flex items-center justify-center text-xl font-bold text-cyber-primary">
            {scores[1]}
          </div>
          <div>
            <h3 className="font-bold text-cyber-primary text-lg">Siz (Ko'k)</h3>
            <p className="text-xs text-gray-400">Ochko</p>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col items-center">
          <p className="text-gray-400 text-sm mb-1 uppercase tracking-widest">{gridSize}x{gridSize} | {difficulty}</p>
          {!gameOver ? (
            <p className="font-bold text-xl">
              {currentPlayer === 1 ? "Sizning Navbatingiz" : isAiThinking ? "AI O'ylamoqda..." : "Raqib Navbati"}
            </p>
          ) : (
            <p className="font-bold text-2xl text-yellow-400 flex items-center gap-2 neon-text-primary">
              <Trophy className="w-6 h-6" /> O'YIN TUGADI
            </p>
          )}
        </div>

        {/* Player 2 */}
        <div className={`flex items-center gap-4 p-3 rounded-xl transition-all ${currentPlayer === 2 && !gameOver ? 'bg-cyber-secondary/20 border border-cyber-secondary shadow-[0_0_15px_rgba(255,0,60,0.3)]' : 'opacity-50'}`}>
          <div className="text-right">
            <h3 className="font-bold text-cyber-secondary text-lg">{difficulty === 'pvp' ? "2-O'yinchi" : 'AI (Qizil)'}</h3>
            <p className="text-xs text-gray-400">Ochko</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-cyber-secondary/20 border-2 border-cyber-secondary flex items-center justify-center text-xl font-bold text-cyber-secondary">
            {scores[2]}
          </div>
        </div>
      </div>

      {/* Game Board container */}
      <div className="relative p-6 glass-panel rounded-3xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-auto max-w-full max-h-[60vh]">
        {/* Dynamic Board Rendering */}
        <div 
          className="relative inline-block"
          style={{
            // Scale dynamically based on grid size to prevent massive scrolling, but allow it for 50x50
            transform: gridSize > 20 ? `scale(${20 / gridSize})` : 'scale(1)',
            transformOrigin: 'top left',
            width: `${gridSize * 40 + 10}px`,
            height: `${gridSize * 40 + 10}px`,
          }}
        >
          {/* Boxes Layer */}
          {boxes.map((row, i) => (
            row.map((box, j) => (
              <div 
                key={`box-${i}-${j}`}
                className={`absolute transition-all duration-300 ${getBoxColor(box)}`}
                style={{
                  top: `${i * 40 + 8}px`,
                  left: `${j * 40 + 8}px`,
                  width: '32px',
                  height: '32px',
                  borderRadius: '4px',
                }}
              />
            ))
          ))}

          {/* Horizontal Lines */}
          {hLines.map((row, i) => (
            row.map((line, j) => (
              <div 
                key={`h-${i}-${j}`}
                onClick={() => handleLineClick('h', i, j)}
                className={`absolute rounded-full transition-colors ${getLineColor(line)}`}
                style={{
                  top: `${i * 40 + 2}px`,
                  left: `${j * 40 + 8}px`,
                  width: '32px',
                  height: '6px',
                  zIndex: 10
                }}
              />
            ))
          ))}

          {/* Vertical Lines */}
          {vLines.map((row, i) => (
            row.map((line, j) => (
              <div 
                key={`v-${i}-${j}`}
                onClick={() => handleLineClick('v', i, j)}
                className={`absolute rounded-full transition-colors ${getLineColor(line)}`}
                style={{
                  top: `${i * 40 + 8}px`,
                  left: `${j * 40 + 2}px`,
                  width: '6px',
                  height: '32px',
                  zIndex: 10
                }}
              />
            ))
          ))}

          {/* Dots Layer (rendered last to stay on top visually) */}
          {Array.from({ length: dotsCount }).map((_, i) => (
            Array.from({ length: dotsCount }).map((_, j) => (
              <div 
                key={`dot-${i}-${j}`}
                className="absolute w-[6px] h-[6px] bg-white/40 rounded-full"
                style={{
                  top: `${i * 40 + 2}px`,
                  left: `${j * 40 + 2}px`,
                  zIndex: 20
                }}
              />
            ))
          ))}
        </div>
      </div>

      {/* Game Over Modal / Actions */}
      {gameOver && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex gap-4 z-50"
        >
          <button 
            onClick={() => {
              setHLines(create2DArray(dotsCount, gridSize, 0));
              setVLines(create2DArray(gridSize, dotsCount, 0));
              setBoxes(create2DArray(gridSize, gridSize, 0));
              setScores({ 1: 0, 2: 0 });
              setCurrentPlayer(1);
              setGameOver(false);
            }}
            className="px-6 py-3 bg-cyber-primary text-black font-bold rounded-xl flex items-center gap-2 hover:bg-blue-400 transition-colors shadow-[0_0_15px_rgba(0,240,255,0.5)]"
          >
            <RefreshCw className="w-5 h-5" /> Qayta O'ynash
          </button>
          <button 
            onClick={onExit}
            className="px-6 py-3 bg-gray-800 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-gray-700 transition-colors border border-gray-600"
          >
            <X className="w-5 h-5" /> Chiqish
          </button>
        </motion.div>
      )}
    </div>
  );
}
