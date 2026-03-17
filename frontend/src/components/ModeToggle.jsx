// ModeToggle.jsx – Switch between User Mode and AI Mode
import React from 'react';

export default function ModeToggle({ mode, setMode }) {
  return (
    <div className="flex items-center gap-3 font-mono text-sm">
      <span className={`transition-colors ${mode === 'user' ? 'text-terminal-green text-glow' : 'text-terminal-dimgreen'}`}>
        USER
      </span>

      {/* Toggle track */}
      <button
        onClick={() => setMode(mode === 'user' ? 'ai' : 'user')}
        className={`
          relative w-14 h-7 rounded-full border transition-all duration-300
          ${mode === 'ai'
            ? 'border-terminal-cyan bg-terminal-cyan/10'
            : 'border-terminal-green bg-terminal-green/10'}
        `}
        aria-label="Toggle mode"
      >
        <span
          className={`
            absolute top-1 w-5 h-5 rounded-full transition-all duration-300
            ${mode === 'ai'
              ? 'left-8 bg-terminal-cyan shadow-[0_0_8px_#00ffff]'
              : 'left-1 bg-terminal-green shadow-[0_0_8px_#00ff41]'}
          `}
        />
      </button>

      <span className={`transition-colors ${mode === 'ai' ? 'text-terminal-cyan text-glow' : 'text-terminal-dimgreen'}`}
        style={{ textShadow: mode === 'ai' ? '0 0 8px #00ffff' : 'none' }}
      >
        AI
      </span>
    </div>
  );
}
