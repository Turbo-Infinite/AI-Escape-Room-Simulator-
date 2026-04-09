import React, { useState } from 'react';
import MazeGrid from '../components/MazeGrid';
import SudokuGrid from '../components/SudokuGrid';
import MathPuzzle from '../components/MathPuzzle';
import ModeToggle from '../components/ModeToggle';

const STAGES = [
  { id: 'maze', label: '01 / MAZE', title: 'LABYRINTH BREACH', Component: MazeGrid },
  { id: 'sudoku', label: '02 / SUDOKU', title: 'CIPHER MATRIX', Component: SudokuGrid },
  { id: 'math', label: '03 / MATH', title: 'EQUATION LOCK', Component: MathPuzzle },
  { id: 'complete', label: '04 / DONE', title: 'ESCAPE COMPLETE' }
];

export default function GamePage() {
  const [mode, setMode] = useState('user');
  const [stageIdx, setStageIdx] = useState(0);

  const stage = STAGES[stageIdx];
  const isComplete = stage.id === 'complete';

  const advance = () => setStageIdx(s => Math.min(s + 1, STAGES.length - 1));

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-green font-mono flex flex-col">

      {/* Ticker Bar */}
      <div className="bg-terminal-border/20 border-b border-terminal-border py-1 overflow-hidden">
        <div className="marquee text-terminal-dimgreen text-xs tracking-widest">
          ██ AI ESCAPE ROOM SIMULATOR v2.0 ██ BREACH IN PROGRESS ██ ALL SYSTEMS NOMINAL ██
        </div>
      </div>

      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 border-b border-terminal-border">
        <div>
          <h1 className="font-display text-xl sm:text-2xl tracking-widest text-glow cursor-blink">AI ESCAPE ROOM</h1>
          <p className="text-terminal-dimgreen text-xs tracking-widest mt-0.5">SIMULATOR &gt; {stage.label}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-terminal-dimgreen text-xs tracking-widest mb-1">MODE</span>
          <ModeToggle mode={mode} setMode={setMode} />
        </div>
      </header>

      {/* Progress Bar */}
      <div className="flex border-b border-terminal-border">
        {STAGES.map((s, i) => (
          <div key={s.id} className={`flex-1 py-2 text-center text-xs tracking-widest border-r border-terminal-border transition-all
            ${stageIdx > i ? 'bg-terminal-green/10 text-terminal-green' : ''}
            ${stageIdx === i && !isComplete ? 'bg-terminal-green/5 text-terminal-green animate-pulse-green' : ''}
            ${isComplete && i === 3 ? 'bg-terminal-yellow/10 text-terminal-yellow' : ''}
            ${stageIdx < i ? 'text-terminal-border' : ''}`}
          >
            {stageIdx > i ? '✓ ' : stageIdx === i && !isComplete ? '▶ ' : isComplete && i === 3 ? '★ ' : '🔒 '}
            {s.label}
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">

        {isComplete ? (
          <div className="flex flex-col items-center gap-6 text-center animate-slide-up">
            <div className="font-display text-7xl text-terminal-yellow text-glow animate-glow">🎉</div>
            <h2 className="font-display text-terminal-yellow text-4xl tracking-widest text-glow">ESCAPE COMPLETE</h2>
            <p className="text-terminal-dimgreen text-sm tracking-widest max-w-sm">ALL SECURITY LAYERS BREACHED.</p>
            <div className="flex gap-3 justify-center">
              {['MAZE ✓', 'SUDOKU ✓', 'MATH ✓'].map(t => (
                <span key={t} className="px-4 py-1.5 border border-terminal-green/40 rounded text-xs tracking-widest">{t}</span>
              ))}
            </div>
            <button
              onClick={() => { setStageIdx(0); setMode('user'); }}
              className="mt-4 px-8 py-2.5 border border-terminal-green rounded font-display text-sm tracking-widest transition-all hover:bg-terminal-green/10 hover:shadow-[0_0_16px_#00ff41]"
            >
              ↺ PLAY AGAIN
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 w-full max-w-2xl animate-slide-up">
            <div className="flex items-center gap-3 self-start px-2">
              <span className="text-terminal-dimgreen text-xs font-display tracking-widest">[0{stageIdx + 1}]</span>
              <h2 className="font-display text-lg tracking-widest text-glow">{stage.title}</h2>
            </div>
            <div className="w-full border-t border-terminal-border/60 mb-4" />

            {/* Dynamically Render the Current Puzzle Component */}
            <stage.Component key={`${stage.id}-${mode}`} mode={mode} onSolve={advance} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-terminal-border px-6 py-3 flex justify-between text-terminal-border text-xs tracking-widest">
        <span>AI ESCAPE ROOM SIMULATOR</span>
        <span>MODE: <span className={mode === 'ai' ? 'text-terminal-cyan' : 'text-terminal-green'}>{mode.toUpperCase()}</span></span>
      </footer>

    </div>
  );
}