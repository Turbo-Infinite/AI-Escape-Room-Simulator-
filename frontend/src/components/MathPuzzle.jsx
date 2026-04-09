import React, { useState, useEffect } from 'react';
import { getMathPuzzle, verifyMath } from '../services/api';

export default function MathPuzzle({ mode, onSolve }) {
  // 1. Unified State
  const [question, setQuestion] = useState('LOADING...');
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState('');
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // 2. Fetch Initial Puzzle
  useEffect(() => {
    async function loadPuzzle() {
      try {
        const data = await getMathPuzzle();
        setQuestion(data.question);
      } catch (err) {
        setQuestion("CONNECTION FAILED");
        setFeedback("✗ BACKEND SERVER OFFLINE");
      }
    }
    loadPuzzle();
  }, []);

  // 3. AI Mode Logic (Simplified with a while-loop)
  useEffect(() => {
    if (mode !== 'ai' || solved || question === 'LOADING...') return;

    let isActive = true; // Prevents memory leaks if component unmounts

    async function runBruteForce() {
      setFeedback('AI BRUTE-FORCING BACKEND...');
      let guess = 1;

      while (isActive) {
        setInput(String(guess));
        const result = await verifyMath(guess);

        if (result.success) {
          setFeedback(`AI CRACKED CIPHER: x = ${guess}`);
          setSolved(true);
          setTimeout(onSolve, 1000); // Move to next step after 1s
          break; // Exit the loop
        }

        guess++;
        // Wait 150ms before the next guess
        await new Promise(resolve => setTimeout(resolve, 150));
      }
    }

    runBruteForce();

    // Cleanup function
    return () => { isActive = false; };
  }, [mode, solved, question, onSolve]);

  // 4. User Mode Logic
  async function handleSubmit() {
    if (solved || question.includes('CONNECTION') || !input) return;

    setAttempts(prev => prev + 1);
    const result = await verifyMath(input);

    if (result.success) {
      setSolved(true);
      setFeedback('✓ CORRECT — FINAL LOCK RELEASED');
      setTimeout(onSolve, 800);
    } else {
      setFeedback(`✗ INCORRECT (Attempt ${attempts + 1}) — TRY AGAIN`);
    }
  }

  // 5. Render Helpers
  const showHint = attempts >= 2 && !solved && mode === 'user';
  const statusColor = solved ? 'text-terminal-green' : feedback.includes('✗') ? 'text-terminal-red' : 'text-terminal-dimgreen';

  return (
    <div className="flex flex-col items-center gap-6 max-w-sm w-full animate-slide-up">

      {/* Question Display */}
      <div className="w-full border border-terminal-border bg-terminal-panel rounded p-6 text-center shadow-[0_0_10px_rgba(0,255,65,0.2)]">
        <p className="text-terminal-dimgreen text-xs tracking-widest mb-3">SOLVE FOR x</p>
        <p className="font-display text-terminal-green text-3xl tracking-widest drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">
          {question}
        </p>
      </div>

      {/* Status Feedback */}
      <p className={`text-xs tracking-widest h-4 ${statusColor}`}>
        {feedback}
      </p>

      {/* User Input Mode */}
      {mode === 'user' && !solved && (
        <div className="flex flex-col gap-4 w-full items-center">
          <div className="flex items-center gap-3 w-full">
            <span className="text-terminal-dimgreen text-sm">x =</span>
            <input
              type="number"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="flex-1 px-4 py-2 rounded border text-sm text-center bg-transparent border-terminal-green/50 text-terminal-green outline-none focus:bg-terminal-green/20"
              autoFocus
            />
            <button onClick={handleSubmit} className="px-5 py-2 rounded border border-terminal-green text-terminal-green text-sm hover:bg-terminal-green/10">
              SUBMIT
            </button>
          </div>

          {showHint && (
            <div className="w-full border border-terminal-yellow/30 bg-terminal-yellow/5 rounded p-3 text-center">
              <p className="text-terminal-yellow text-xs">HINT: Isolate x by reversing the operations.</p>
            </div>
          )}
        </div>
      )}

      {/* AI Mode Display */}
      {mode === 'ai' && !solved && (
        <div className="flex items-center gap-3">
          <span className="text-terminal-dimgreen">x =</span>
          <span className="font-display text-2xl tracking-widest text-terminal-cyan animate-pulse">
            {input || '?'}
          </span>
        </div>
      )}

      {/* Success Display */}
      {solved && (
        <div className="text-center">
          <span className="font-display text-terminal-green text-2xl drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">
            x = {input}
          </span>
        </div>
      )}

    </div>
  );
}