// MathPuzzle.jsx – Math equation puzzle (Client-Server Version)
import React, { useState, useEffect } from 'react';
import { getMathPuzzle, verifyMath } from '../services/api';

export default function MathPuzzle({ mode, onSolve }) {
  const [question, setQuestion] = useState('ESTABLISHING SECURE CONNECTION...');
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);

  // 1. Fetch the puzzle from Python on load
  useEffect(() => {
    getMathPuzzle()
      .then(data => {
        setQuestion(data.question);
        setFeedback('');
      })
      .catch(err => {
        setQuestion("CONNECTION FAILED");
        setFeedback("✗ BACKEND SERVER OFFLINE");
      });
  }, []);

  // 2. AI Mode Logic (Brute Force Hacker Mode)
  useEffect(() => {
    if (mode !== 'ai' || question.includes('CONNECTION') || solved) return;
    
    setFeedback('AI BRUTE-FORCING BACKEND...');
    setAiThinking(true);
    setInput('0');
    
    let guess = 1;
    // The AI fires a guess at the Python server every 150ms
    const interval = setInterval(async () => {
      setInput(String(guess));
      const result = await verifyMath(guess);
      
      if (result.success) {
        clearInterval(interval);
        setAiThinking(false);
        setFeedback('AI CRACKED CIPHER: x = ' + guess);
        setTimeout(() => {
          setSolved(true);
          setFeedback('✓ EQUATION SOLVED — FINAL LOCK RELEASED');
          setTimeout(onSolve, 1000);
        }, 800);
      } else {
        guess += 1; // Try the next number if incorrect
      }
    }, 150); 

    return () => clearInterval(interval);
  }, [mode, question, onSolve, solved]);

  // 3. User Mode Logic
  async function handleSubmit() {
    if (solved || question.includes('CONNECTION')) return;
    const val = parseFloat(input);
    if (isNaN(val)) return;
    
    setAttempts(a => a + 1);

    // Ask Python if the answer is right
    const result = await verifyMath(input);

    if (result.success) {
      setSolved(true);
      setFeedback('✓ CORRECT — FINAL LOCK RELEASED');
      setTimeout(onSolve, 800);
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
          {question}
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
            className="flex-1 px-4 py-2 rounded border text-sm text-center bg-transparent border-terminal-green/50 text-terminal-green outline-none focus:bg-terminal-green/20"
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
            ${aiThinking ? 'text-terminal-cyan animate-pulse' : 'text-terminal-cyan text-glow'}`}>
            {input || '?'}
          </span>
        </div>
      )}

      {/* Solved display */}
      {solved && (
        <div className="text-center">
          <span className="font-display text-terminal-green text-2xl text-glow">x = {input}</span>
        </div>
      )}

      {/* Hint */}
      {showHint && mode === 'user' && !solved && (
        <div className="w-full border border-terminal-yellow/30 bg-terminal-yellow/5 rounded p-3 text-center">
          <p className="text-terminal-yellow text-xs tracking-widest">
            HINT: Isolate x by reversing the mathematical operations.
          </p>
        </div>
      )}

      {mode === 'user' && !solved && attempts === 0 && !question.includes('CONNECTION') && (
        <p className="text-terminal-dimgreen text-xs tracking-widest">
          PRESS ENTER OR CLICK SUBMIT
        </p>
      )}
    </div>
  );
}