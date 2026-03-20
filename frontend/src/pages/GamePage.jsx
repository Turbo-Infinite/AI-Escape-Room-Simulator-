// GamePage.jsx – Orchestrates game state and puzzle progression
import React, { useState } from 'react';
import MazeGrid    from '../components/MazeGrid';
import SudokuGrid  from '../components/SudokuGrid';
import MathPuzzle  from '../components/MathPuzzle';
import ModeToggle  from '../components/ModeToggle';

const STAGES = ['maze', 'sudoku', 'math', 'complete'];

const STAGE_META = {
  maze:     { label: '01 / MAZE',   icon: '⬛', title: 'LABYRINTH BREACH' },
  sudoku:   { label: '02 / SUDOKU', icon: '🔢', title: 'CIPHER MATRIX'    },
  math:     { label: '03 / MATH',   icon: '∑',  title: 'EQUATION LOCK'    },
  complete: { label: '04 / DONE',   icon: '🏆', title: 'ESCAPE COMPLETE'  },
};

export default function GamePage() {
  const [mode, setMode] = useState('user');   // 'user' | 'ai'
  const [stage, setStage] = useState(0);      // index into STAGES

  // Derived booleans
  const mazeSolved   = stage >= 1;
  const sudokuSolved = stage >= 2;
  const mathSolved   = stage >= 3;

  const currentStage = STAGES[stage];

  function advance() {
    setStage(s => Math.min(s + 1, STAGES.length - 1));
  }

  // ── Mode change: reset to first unsolved puzzle ────────────────────────────
  function handleModeChange(newMode) {
    setMode(newMode);
    // Reset to the current incomplete stage so AI can re-run
    // (keep already solved stages as-is, just re-trigger current)
  }

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-green font-mono flex flex-col">

      {/* ── Ticker bar ─────────────────────────────────────────────────────── */}
      <div className="bg-terminal-border/20 border-b border-terminal-border overflow-hidden py-1">
        <div className="marquee text-terminal-dimgreen text-xs tracking-widest">
          ██ AI ESCAPE ROOM SIMULATOR v2.0 ██ BREACH IN PROGRESS ██ ALL SYSTEMS NOMINAL ██
          MAZE MODULE ACTIVE ██ ENCRYPTION BYPASSED ██ STAND BY ██
        </div>
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-terminal-border">
        <div>
          <h1 className="font-display text-terminal-green text-xl sm:text-2xl tracking-widest text-glow cursor-blink">
            AI ESCAPE ROOM
          </h1>
          <p className="text-terminal-dimgreen text-xs tracking-widest mt-0.5">
            SIMULATOR &gt; {STAGE_META[currentStage].label}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex flex-col items-end gap-1">
          <span className="text-terminal-dimgreen text-xs tracking-widest mb-1">MODE</span>
          <ModeToggle mode={mode} setMode={handleModeChange} />
        </div>
      </header>

      {/* ── Progress bar ───────────────────────────────────────────────────── */}
      <div className="flex border-b border-terminal-border">
        {STAGES.slice(0, 3).map((s, i) => {
          const done    = stage > i;
          const active  = stage === i;
          return (
            <div
              key={s}
              className={`flex-1 py-2 text-center text-xs tracking-widest border-r border-terminal-border transition-all
                ${done   ? 'bg-terminal-green/10 text-terminal-green'    : ''}
                ${active ? 'bg-terminal-green/5  text-terminal-green animate-pulse-green' : ''}
                ${!done && !active ? 'text-terminal-border' : ''}
              `}
            >
              {done ? '✓ ' : active ? '▶ ' : '🔒 '}
              {STAGE_META[s].label}
            </div>
          );
        })}
        <div className={`flex-1 py-2 text-center text-xs tracking-widest transition-all
          ${stage === 3 ? 'bg-terminal-yellow/10 text-terminal-yellow' : 'text-terminal-border'}`}>
          {stage === 3 ? '★ ' : '🔒 '}
          {STAGE_META.complete.label}
        </div>
      </div>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 gap-8">

        {/* ── ESCAPE COMPLETE ────────────────────────────────────────────── */}
        {currentStage === 'complete' && (
          <div className="flex flex-col items-center gap-6 text-center animate-slide-up">
            <div className="font-display text-5xl sm:text-7xl text-terminal-yellow text-glow animate-glow">
              🎉
            </div>
            <h2 className="font-display text-terminal-yellow text-3xl sm:text-4xl tracking-widest text-glow">
              ESCAPE COMPLETE
            </h2>
            <p className="text-terminal-dimgreen text-sm tracking-widest max-w-sm">
              ALL SECURITY LAYERS BREACHED.<br />
              YOU HAVE SUCCESSFULLY ESCAPED THE AI FACILITY.
            </p>
            <div className="flex gap-3 flex-wrap justify-center">
              {['MAZE ✓', 'SUDOKU ✓', 'MATH ✓'].map(t => (
                <span key={t} className="px-4 py-1.5 border border-terminal-green/40 rounded text-xs text-terminal-green tracking-widest">
                  {t}
                </span>
              ))}
            </div>
            <button
              onClick={() => { setStage(0); setMode('user'); }}
              className="mt-4 px-8 py-2.5 border border-terminal-green rounded font-display text-sm
                tracking-widest text-terminal-green transition-all
                hover:bg-terminal-green/10 hover:shadow-[0_0_16px_#00ff41]"
            >
              ↺ PLAY AGAIN
            </button>
          </div>
        )}

        {/* ── MAZE STAGE ─────────────────────────────────────────────────── */}
        {currentStage === 'maze' && (
          <PuzzleWrapper title={STAGE_META.maze.title} stage="01">
            <MazeGrid key={mode} mode={mode} onSolve={advance} />
          </PuzzleWrapper>
        )}

        {/* ── SUDOKU STAGE ───────────────────────────────────────────────── */}
        {currentStage === 'sudoku' && (
          <PuzzleWrapper title={STAGE_META.sudoku.title} stage="02">
            <SudokuGrid key={mode} mode={mode} onSolve={advance} />
          </PuzzleWrapper>
        )}

        {/* ── MATH STAGE ─────────────────────────────────────────────────── */}
        {currentStage === 'math' && (
          <PuzzleWrapper title={STAGE_META.math.title} stage="03">
            <MathPuzzle key={mode} mode={mode} onSolve={advance} />
          </PuzzleWrapper>
        )}

      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-terminal-border px-6 py-3 flex justify-between items-center text-terminal-border text-xs tracking-widest">
        <span>AI ESCAPE ROOM SIMULATOR</span>
        <span>MODE: <span className={mode === 'ai' ? 'text-terminal-cyan' : 'text-terminal-green'}>{mode.toUpperCase()}</span></span>
      </footer>
    </div>
  );
}

// ── Shared puzzle wrapper ─────────────────────────────────────────────────────
function PuzzleWrapper({ title, stage, children }) {
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
      {/* Puzzle header */}
      <div className="flex items-center gap-3 self-start px-2">
        <span className="text-terminal-dimgreen text-xs font-display tracking-widest">[{stage}]</span>
        <h2 className="font-display text-terminal-green text-lg tracking-widest text-glow">{title}</h2>
      </div>
      <div className="w-full border-t border-terminal-border/60" />
      {children}
    </div>
  );
}
