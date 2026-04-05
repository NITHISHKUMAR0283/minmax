import React from 'react';
import Cell from './Cell';
import './Board.css';

const Board = ({ board, onCellClick, highlight }) => {
  // highlight can be an array of indices
  const highlightArr = Array.isArray(highlight) ? highlight : [highlight];
  return (
    <div className="board">
      {board.map((cell, idx) => (
        <Cell
          key={idx}
          value={cell}
          onClick={() => onCellClick(idx)}
          highlight={highlightArr.includes(idx)}
        />
      ))}
    </div>
  );
};

export default Board;
