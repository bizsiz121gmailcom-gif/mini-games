import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import DotsAndBoxes from './pages/DotsAndBoxes';
import ReactionMaster from './pages/ReactionMaster';
import Leaderboard from './pages/Leaderboard';
import TicTacToe from './pages/TicTacToe';

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-cyber-dark text-white font-cyber">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dots-and-boxes" element={<DotsAndBoxes />} />
          <Route path="/reaction-master" element={<ReactionMaster />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/tic-tac-toe" element={<TicTacToe />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
