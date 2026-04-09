// SudokuGrid.jsx – Interactive 9×9 Sudoku puzzle
import React, { useState, useEffect, useRef } from 'react';
import Controls from './Controls';
import { solveSudoku } from '../services/api';

// Pre-filled cells (0 = empty, user fills these in)
const INITIAL_BOARD = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

// All cells that should be filled in for a complete solution
const FULL_SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function isPreFilled(r, c) {
  return INITIAL_BOARD[r][c] !== 0;
}

function isBoardSolved(board) {
  return board.every((row, r) => row.every((val, c) => val === FULL_SOLUTION[r][c]));
}

export default function SudokuGrid({ mode, onSolve }) {
  const [board, setBoard] = useState(INITIAL_BOARD.map(r => [...r]));
  const [highlighted, setHighlighted] = useState(new Set()); // "r-c" cells just animated
  const [errors, setErrors] = useState(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [solved, setSolved] = useState(false);
  const [aiSteps, setAiSteps] = useState(null);
  const [aiIdx, setAiIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const intervalRef = useRef(null);
  const hlTimerRef = useRef({});

  useEffect(() => {
    setBoard(INITIAL_BOARD.map(r => [...r]));
    setHighlighted(new Set());
    setErrors(new Set());
    setIsPlaying(false);
    setAiSteps(null);
    setAiIdx(0);
    setSolved(false);
    setStatusMsg(mode === 'user' ? 'Fill in the grid. Errors will be highlighted.' : 'Click PLAY to watch the AI solve Sudoku.');
    return () => clearInterval(intervalRef.current);
  }, [mode]);

  // ── Fetch AI solution ──────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'ai') return;
    setLoading(true);
    setStatusMsg('REQUESTING AI SOLVER...');
    solveSudoku(INITIAL_BOARD).then(data => {
      console.log("DEBUG: Data from Python is:", data);
      setAiSteps(data.steps);
      setLoading(false);
      setStatusMsg('SOLUTION RECEIVED — PRESS PLAY');
    });
  }, [mode]);

  // ── AI animation tick ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isPlaying || !aiSteps) return;
    const delay = Math.max(60, 400 / speed);

    intervalRef.current = setInterval(() => {
      setAiIdx(prev => {
        if (prev >= aiSteps.length) {
          clearInterval(intervalRef.current);
          setIsPlaying(false);
          setSolved(true);
          setStatusMsg('✓ SUDOKU SOLVED — NEXT LOCK RELEASED');
          setTimeout(onSolve, 800);
          return prev;
        }
        const { row, col, value } = aiSteps[prev];
        setBoard(b => {
          const nb = b.map(r => [...r]);
          nb[row][col] = value;
          return nb;
        });
        const key = `${row}-${col}`;
        setHighlighted(h => new Set([...h, key]));
        // Remove highlight after short flash
        clearTimeout(hlTimerRef.current[key]);
        hlTimerRef.current[key] = setTimeout(() => {
          setHighlighted(h => { const s = new Set(h); s.delete(key); return s; });
        }, 400);

        return prev + 1;
      });
    }, delay);

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, aiSteps, speed, onSolve]);

  // ── User input ─────────────────────────────────────────────────────────────
  function handleInput(r, c, val) {
    if (isPreFilled(r, c) || solved) return;
    const num = parseInt(val, 10);
    const newBoard = board.map(row => [...row]);
    newBoard[r][c] = isNaN(num) || num < 1 || num > 9 ? 0 : num;
    setBoard(newBoard);

    // Validate cell
    const key = `${r}-${c}`;
    if (newBoard[r][c] !== 0 && newBoard[r][c] !== FULL_SOLUTION[r][c]) {
      setErrors(e => new Set([...e, key]));
    } else {
      setErrors(e => { const s = new Set(e); s.delete(key); return s; });
    }

    if (isBoardSolved(newBoard)) {
      setSolved(true);
      setStatusMsg('✓ SUDOKU SOLVED — NEXT LOCK RELEASED');
      setTimeout(onSolve, 800);
    }
  }

  // ── Cell style ─────────────────────────────────────────────────────────────
  function cellClass(r, c) {
    const key = `${r}-${c}`;
    const pre = isPreFilled(r, c);
    const flash = highlighted.has(key);
    const err = errors.has(key);
    const borderR = (r + 1) % 3 === 0 && r < 8 ? 'border-b-2 border-b-terminal-green/40' : '';
    const borderC = (c + 1) % 3 === 0 && c < 8 ? 'border-r-2 border-r-terminal-green/40' : '';

    let bg = 'bg-terminal-bg';
    if (flash) bg = 'bg-terminal-cyan/20';
    if (err) bg = 'bg-terminal-red/15';
    if (pre) bg = 'bg-terminal-panel';

    return `w-8 h-8 sm:w-9 sm:h-9 border border-terminal-border text-center text-sm
      flex items-center justify-center ${bg} ${borderR} ${borderC}
      transition-all duration-200 ${flash ? 'shadow-[0_0_8px_#00ffff]' : ''}`;
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      {/* Status Message */}
      <div className="text-terminal-green font-mono text-sm h-6 text-center animate-pulse">
        {statusMsg}
      </div>

      {/* The Sudoku Board */}
      <div className="grid grid-cols-9 gap-0 border-2 border-terminal-green/50 p-1 bg-terminal-bg shadow-lg shadow-terminal-green/10">
        {board.map((row, r) =>
          row.map((val, c) => (
            <input
              key={`${r}-${c}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={val === 0 ? '' : val}
              readOnly={mode === 'ai' || isPreFilled(r, c) || solved}
              onChange={(e) => handleInput(r, c, e.target.value)}
              className={`${cellClass(r, c)} outline-none focus:bg-terminal-green/20 font-mono font-bold ${isPreFilled(r, c) ? 'text-terminal-yellow' : 'text-terminal-cyan'
                } ${errors.has(`${r}-${c}`) ? 'text-terminal-red' : ''}`}
            />
          ))
        )}
      </div>

      {/* AI Controls (Only show if in AI mode) */}
      {mode === 'ai' && (
        <Controls
          isPlaying={isPlaying}
          onPlay={() => setIsPlaying(true)}   // Plugged into the Play button
          onPause={() => setIsPlaying(false)} // Plugged into the Pause button
          speed={speed}
          onSpeedChange={setSpeed}
          disabled={loading || solved}
        />
      )}
    </div>
  );
}