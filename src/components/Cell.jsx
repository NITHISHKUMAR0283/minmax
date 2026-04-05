import React from 'react';
import './Cell.css';

const Cell = ({ value, onClick, highlight }) => {
  return (
    <button className={`cell${highlight ? ' highlight' : ''}`} onClick={onClick} disabled={!!value}>
      {value === 'X' && <span style={{ color: '#2563eb', fontWeight: 700 }}>X</span>}
      {value === 'O' && <span style={{ color: '#e11d48', fontWeight: 700 }}>O</span>}
      {!value && ''}
    </button>
  );
};

export default Cell;
