// MathPuzzle.jsx – Math equation puzzle
import React, { useState, useEffect } from 'react';

// Pool of math puzzles; one is randomly selected per session
const PUZZLES = [
  { question: '3x + 5 = 20',      answer: 5,   hint: 'Subtract 5 from both sides first.' },
  { question: '2x - 8 = 14',      answer: 11,  hint: 'Add 8 to both sides.' },
  { question: '4x + 12 = 36',     answer: 6,   hint: 'Subtract 12, then divide by 4.' },
  { question: '7x - 3 = 25',      answer: 4,   hint: 'Add 3, then divide by 7.' },
  { question: '(x / 3) + 4 = 9',  answer: 15,  hint: 'Subtract 4, then multiply by 3.' },
];

export default function MathPuzzle({ mode, onSolve }) {
  const [puzzle]    = useState(() => PUZZLES[Math.floor(Math.random() * PUZZLES.length)]);
  const [input, setInput]     = useState('');
  const [feedback, setFeedback] = useState('');
  const [solved, setSolved]   = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);

  // In AI mode, auto-solve after a short "thinking" delay
  useEffect(() => {
    if (mode !== 'ai') return;
    setFeedback('AI IS CALCULATING...');
    setAiThinking(true);
    const delay = 1800 + Math.random() * 1200;
    const t = setTimeout(() => {
      setInput(String(puzzle.answer));
      setAiThinking(false);
      setFeedback('AI COMPUTED: x = ' + puzzle.answer);
      setTimeout(() => {
        setSolved(true);
        setFeedback('✓ EQUATION SOLVED — FINAL LOCK RELEASED');
        setTimeout(onSolve, 700);
      }, 900);
    }, delay);
    return () => clearTimeout(t);
  }, [mode, puzzle, onSolve]);

  function handleSubmit() {
    if (solved) return;
    const val = parseFloat(input);
    setAttempts(a => a + 1);

    if (val === puzzle.answer) {
      setSolved(true);
      setFeedback('✓ CORRECT — FINAL LOCK RELEASED');
      setTimeout(onSolve, 700);
    } else {
      setFeedback(`✗ INCORRECT (attempt ${attempts + 1}) — TRY AGAIN`);
      if (attempts >= 1) setShowHint(true);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSubmit();
  }

  return (
    <div className="flex flex-col items-center gap-6 animate-slide-up max-w-sm w-full">
      {/* Equation display */}
      <div className="w-full border border-terminal-border border-glow bg-terminal-panel rounded p-6 text-center">
        <p className="text-terminal-dimgreen text-xs tracking-widest mb-3">SOLVE FOR x</p>
        <p className="font-display text-terminal-green text-3xl text-glow tracking-widest">
          {puzzle.question}
        </p>
      </div>

      {/* Status */}
      <p className={`text-xs tracking-widest h-4 ${
        solved ? 'text-terminal-green' :
        feedback.startsWith('✗') ? 'text-terminal-red' :
        'text-terminal-dimgreen'
      }`}>
        {feedback}
      </p>

      {/* Input row */}
      {mode === 'user' && !solved && (
        <div className="flex items-center gap-3 w-full">
          <span className="text-terminal-dimgreen text-sm whitespace-nowrap">x =</span>
          <input
            type="number"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="?"
            className="flex-1 px-4 py-2 rounded border text-sm text-center"
            autoFocus
          />
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded border border-terminal-green text-terminal-green
              text-sm font-display tracking-widest transition-all
              hover:bg-terminal-green/10 hover:shadow-[0_0_8px_#00ff41]"
          >
            SUBMIT
          </button>
        </div>
      )}

      {/* AI mode: show computed answer animating in */}
      {mode === 'ai' && !solved && (
        <div className="flex items-center gap-3">
          <span className="text-terminal-dimgreen">x =</span>
          <span className={`font-display text-2xl tracking-widest
            ${aiThinking ? 'text-terminal-cyan animate-pulse-green' : 'text-terminal-cyan text-glow'}`}>
            {aiThinking ? '...' : input}
          </span>
        </div>
      )}

      {/* Solved display */}
      {solved && (
        <div className="text-center">
          <span className="font-display text-terminal-green text-2xl text-glow">x = {puzzle.answer}</span>
        </div>
      )}

      {/* Hint */}
      {showHint && mode === 'user' && !solved && (
        <div className="w-full border border-terminal-yellow/30 bg-terminal-yellow/5 rounded p-3 text-center">
          <p className="text-terminal-yellow text-xs tracking-widest">
            HINT: {puzzle.hint}
          </p>
        </div>
      )}

      {mode === 'user' && !solved && attempts === 0 && (
        <p className="text-terminal-dimgreen text-xs tracking-widest">
          PRESS ENTER OR CLICK SUBMIT
        </p>
      )}
    </div>
  );
}
