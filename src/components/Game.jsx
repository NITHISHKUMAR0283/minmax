import React, { useState, useEffect } from 'react';
import Board from './Board';
import Visualizer from './Visualizer';
import { useRef } from 'react';
import { checkWinner, isDraw, getAvailableMoves, bestMove } from '../utils/gameUtils';
import './Game.css';

const PLAYER = 'X';
const AI = 'O';

const Game = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [current, setCurrent] = useState(PLAYER);
  const [winner, setWinner] = useState(null);
  const [visualizerData, setVisualizerData] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [highlight, setHighlight] = useState(null);
  const [moveHistory, setMoveHistory] = useState([]);
  // Remove mode and depth state, always use minimax
  const [stats, setStats] = useState({ minimax: 0 });

  useEffect(() => {
    if (current === AI && !winner && !isDraw(board)) {
      setAiThinking(true);
      setTimeout(() => {
        const { move, visualizer, explored } = bestMove(board, 'minimax', 9);
        setVisualizerData(visualizer);
        setStats(s => ({ ...s, minimax: explored }));
        setHighlight(move);
        setTimeout(() => {
          makeMove(move, AI);
          setAiThinking(false);
          setHighlight(null);
        }, 700);
      }, 700);
    }
    // eslint-disable-next-line
  }, [current, board, winner]);

  const makeMove = (idx, player) => {
    if (board[idx] || winner) return;
    const newBoard = [...board];
    newBoard[idx] = player;
    setBoard(newBoard);
    setMoveHistory(prev => [...prev, idx]);
    const win = checkWinner(newBoard);
    if (win) setWinner(win);
    else if (isDraw(newBoard)) setWinner('draw');
    else setCurrent(player === PLAYER ? AI : PLAYER);
  };

  const handleCellClick = idx => {
    if (current === PLAYER && !aiThinking && !winner) {
      makeMove(idx, PLAYER);
    }
  };

  // Remove handleRestart (no restart button)

  // Draggable board state
  const boardRef = useRef(null);
  const [drag, setDrag] = useState({ x: 40, y: 40, offsetX: 0, offsetY: 0, dragging: false });

  const onMouseDown = e => {
    setDrag(d => ({ ...d, dragging: true, offsetX: e.clientX - d.x, offsetY: e.clientY - d.y }));
  };
  const onMouseMove = e => {
    if (drag.dragging) {
      setDrag(d => ({ ...d, x: e.clientX - d.offsetX, y: e.clientY - d.offsetY }));
    }
  };
  const onMouseUp = () => setDrag(d => ({ ...d, dragging: false }));

  React.useEffect(() => {
    if (drag.dragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    } else {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    // eslint-disable-next-line
  }, [drag.dragging]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Fullscreen tree visualizer (z-index: 1) */}
      <div style={{ width: '100vw', height: '100vh', position: 'absolute', left: 0, top: 0, zIndex: 1 }}>
        <Visualizer data={visualizerData} stats={stats} />
      </div>
      {/* Fixed input board at top left (z-index: 200) */}
      <div
        className="floating-board"
        style={{ position: 'fixed', top: 64, left: 24, zIndex: 200, boxShadow: '0 4px 24px 0 rgba(0,0,0,0.10)' }}
      >
        <Board board={board} onCellClick={handleCellClick} highlight={moveHistory.slice(-2)} />
      </div>
      {/* Result bar at the bottom */}
      <div style={{
        position: 'fixed',
        left: 0,
        bottom: 0,
        width: '100vw',
        background: '#fff',
        color: '#23272f',
        textAlign: 'center',
        fontSize: '1.25rem',
        fontWeight: 600,
        padding: '12px 0',
        letterSpacing: '0.04em',
        zIndex: 200,
        boxShadow: '0 -2px 12px 0 rgba(37,99,235,0.06)'
      }}>
        {winner === 'draw' && 'Draw!'}
        {winner === PLAYER && 'You Win!'}
        {winner === AI && 'AI Wins!'}
        {!winner && ''}
      </div>
    </div>
  );
};

export default Game;
