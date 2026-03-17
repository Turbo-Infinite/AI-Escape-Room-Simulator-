// MazeGrid.jsx – Interactive 2D maze puzzle
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Controls from './Controls';
import { solveMaze } from '../services/api';

// ── Maze layout (0=open, 1=wall) ─────────────────────────────────────────────
// Start = [0,0]  End = [4,4]
const INITIAL_MAZE = [
  [0, 0, 0, 1, 0],
  [1, 1, 0, 1, 0],
  [1, 0, 0, 0, 0],
  [1, 0, 1, 1, 0],
  [1, 0, 0, 0, 0],
];

const START = [0, 0];
const END   = [4, 4];

function cellKey(r, c) { return `${r}-${c}`; }

export default function MazeGrid({ mode, onSolve }) {
  // path cells revealed so far (Set of "r-c" strings)
  const [revealed, setRevealed]   = useState(new Set([cellKey(...START)]));
  // current player position in user mode
  const [playerPos, setPlayerPos] = useState(START);
  // animation controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed]         = useState(2);
  const [solved, setSolved]       = useState(false);
  const [aiPath, setAiPath]       = useState(null);   // [[r,c], ...]
  const [aiStepIdx, setAiStepIdx] = useState(0);
  const [loading, setLoading]     = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const intervalRef = useRef(null);

  // ── Reset when mode switches ───────────────────────────────────────────────
  useEffect(() => {
    clearInterval(intervalRef.current);
    setRevealed(new Set([cellKey(...START)]));
    setPlayerPos(START);
    setIsPlaying(false);
    setAiPath(null);
    setAiStepIdx(0);
    setSolved(false);
    setStatusMsg(mode === 'user' ? 'Use arrow keys or WASD to navigate.' : 'Click PLAY to let AI solve the maze.');
  }, [mode]);

  // ── Keyboard navigation (user mode) ───────────────────────────────────────
  const handleKey = useCallback((e) => {
    if (mode !== 'user' || solved) return;
    const [r, c] = playerPos;
    const moves = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right',
                    w:'up', s:'down', a:'left', d:'right' };
    const dir = moves[e.key];
    if (!dir) return;
    e.preventDefault();

    const delta = { up:[-1,0], down:[1,0], left:[0,-1], right:[0,1] }[dir];
    const nr = r + delta[0], nc = c + delta[1];

    if (nr < 0 || nr >= INITIAL_MAZE.length || nc < 0 || nc >= INITIAL_MAZE[0].length) return;
    if (INITIAL_MAZE[nr][nc] === 1) { setStatusMsg('⚠ WALL DETECTED'); return; }

    setPlayerPos([nr, nc]);
    setRevealed(prev => new Set([...prev, cellKey(nr, nc)]));
    setStatusMsg('');

    if (nr === END[0] && nc === END[1]) {
      setSolved(true);
      setStatusMsg('✓ MAZE SOLVED — PATHWAY UNLOCKED');
      setTimeout(onSolve, 800);
    }
  }, [mode, playerPos, solved, onSolve]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // ── AI mode: fetch solution ────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'ai') return;
    setLoading(true);
    setStatusMsg('REQUESTING AI SOLVER...');
    solveMaze(INITIAL_MAZE).then(data => {
      setAiPath(data.steps);
      setLoading(false);
      setStatusMsg('SOLUTION RECEIVED — PRESS PLAY');
    });
  }, [mode]);

  // ── AI animation tick ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isPlaying || !aiPath) return;
    const delay = Math.max(80, 500 / speed);
    intervalRef.current = setInterval(() => {
      setAiStepIdx(prev => {
        const next = prev + 1;
        if (next >= aiPath.length) {
          clearInterval(intervalRef.current);
          setIsPlaying(false);
          setSolved(true);
          setStatusMsg('✓ MAZE SOLVED — PATHWAY UNLOCKED');
          setTimeout(onSolve, 800);
          return prev;
        }
        const [r, c] = aiPath[next];
        setRevealed(p => new Set([...p, cellKey(r, c)]));
        setPlayerPos([r, c]);
        return next;
      });
    }, delay);
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, aiPath, speed, onSolve]);

  const handlePlay = () => {
    if (!aiPath || solved) return;
    setIsPlaying(true);
  };
  const handlePause = () => {
    setIsPlaying(false);
    clearInterval(intervalRef.current);
  };

  // ── Cell renderer ──────────────────────────────────────────────────────────
  function renderCell(r, c) {
    const isWall    = INITIAL_MAZE[r][c] === 1;
    const isStart   = r === START[0] && c === START[1];
    const isEnd     = r === END[0]   && c === END[1];
    const isPlayer  = playerPos[0] === r && playerPos[1] === c;
    const wasVisited = revealed.has(cellKey(r, c));
    const isOnPath  = aiPath && aiPath.slice(0, aiStepIdx + 1).some(([pr,pc]) => pr===r && pc===c);

    let cellClass = 'w-10 h-10 sm:w-12 sm:h-12 border border-terminal-border flex items-center justify-center text-sm transition-all duration-150 ';

    if (isWall) {
      cellClass += 'bg-terminal-border/40 ';
    } else if (isPlayer && !solved) {
      cellClass += 'bg-terminal-green/20 shadow-[0_0_12px_#00ff41] ';
    } else if (isEnd) {
      cellClass += 'bg-terminal-yellow/10 border-terminal-yellow ';
    } else if (isStart) {
      cellClass += 'bg-terminal-green/10 ';
    } else if (mode === 'ai' && isOnPath) {
      cellClass += 'bg-terminal-cyan/10 border-terminal-cyan/40 ';
    } else if (wasVisited && mode === 'user') {
      cellClass += 'bg-terminal-green/5 ';
    }

    return (
      <div key={cellKey(r, c)} className={cellClass}>
        {isWall    ? <span className="text-terminal-border opacity-60">█</span> : null}
        {isPlayer && !solved && !isWall ? <span className="text-terminal-green text-glow animate-pulse">◈</span> : null}
        {isEnd && (isPlayer || solved) ? <span className="text-terminal-yellow text-glow">★</span> : null}
        {isEnd && !isPlayer && !solved  ? <span className="text-terminal-yellow opacity-50">★</span> : null}
        {isStart && !isPlayer           ? <span className="text-terminal-dimgreen text-xs">S</span> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 animate-slide-up">
      <p className="text-terminal-dimgreen text-xs tracking-widest h-4">{statusMsg}</p>

      {/* Grid */}
      <div className="border border-terminal-border border-glow p-2 bg-terminal-panel rounded">
        {INITIAL_MAZE.map((row, r) => (
          <div key={r} className="flex">
            {row.map((_, c) => renderCell(r, c))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-6 text-xs text-terminal-dimgreen">
        <span><span className="text-terminal-green">◈</span> YOU</span>
        <span><span className="text-terminal-yellow">★</span> EXIT</span>
        <span><span className="text-terminal-border">█</span> WALL</span>
        {mode === 'ai' && <span><span className="text-terminal-cyan">·</span> AI PATH</span>}
      </div>

      {/* Controls (AI mode only) */}
      {mode === 'ai' && !solved && (
        <Controls
          isPlaying={isPlaying}
          onPlay={handlePlay}
          onPause={handlePause}
          speed={speed}
          onSpeedChange={setSpeed}
        />
      )}

      {/* User mode hint */}
      {mode === 'user' && !solved && (
        <p className="text-terminal-dimgreen text-xs tracking-widest">
          ↑ ↓ ← → or W A S D
        </p>
      )}

      {loading && (
        <p className="text-terminal-cyan text-xs animate-pulse-green tracking-widest">
          QUERYING AI SOLVER...
        </p>
      )}
    </div>
  );
}
