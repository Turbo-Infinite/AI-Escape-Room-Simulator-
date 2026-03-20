// Controls.jsx – Play / Pause / Speed controls for animations
import React from 'react';

export default function Controls({ isPlaying, onPlay, onPause, speed, onSpeedChange }) {
  return (
    <div className="flex items-center gap-6 px-5 py-3 border border-terminal-border rounded bg-terminal-panel">
      {/* Play */}
      <button
        onClick={onPlay}
        disabled={isPlaying}
        className={`
          px-4 py-1.5 rounded border text-sm font-display tracking-widest transition-all
          ${isPlaying
            ? 'border-terminal-border text-terminal-dimgreen opacity-40 cursor-not-allowed'
            : 'border-terminal-green text-terminal-green hover:bg-terminal-green/10 hover:shadow-[0_0_8px_#00ff41]'}
        `}
      >
        ▶ PLAY
      </button>

      {/* Pause */}
      <button
        onClick={onPause}
        disabled={!isPlaying}
        className={`
          px-4 py-1.5 rounded border text-sm font-display tracking-widest transition-all
          ${!isPlaying
            ? 'border-terminal-border text-terminal-dimgreen opacity-40 cursor-not-allowed'
            : 'border-terminal-yellow text-terminal-yellow hover:bg-terminal-yellow/10 hover:shadow-[0_0_8px_#ffd700]'}
        `}
      >
        ❚❚ PAUSE
      </button>

      {/* Speed slider */}
      <div className="flex items-center gap-3 text-xs text-terminal-dimgreen">
        <span className="tracking-widest">SPEED</span>
        <input
          type="range"
          min="1"
          max="5"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-24"
        />
        <span className="text-terminal-green w-4">{speed}x</span>
      </div>
    </div>
  );
}
