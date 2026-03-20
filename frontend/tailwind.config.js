/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Share Tech Mono"', 'monospace'],
        display: ['"Orbitron"', 'monospace'],
      },
      colors: {
        terminal: {
          bg: '#0a0e0a',
          panel: '#0f1a0f',
          border: '#1a3a1a',
          green: '#00ff41',
          dimgreen: '#00a827',
          yellow: '#ffd700',
          red: '#ff3333',
          cyan: '#00ffff',
          white: '#e8f5e9',
        }
      },
      animation: {
        'pulse-green': 'pulseGreen 1.5s ease-in-out infinite',
        'flicker': 'flicker 3s linear infinite',
        'scan': 'scan 4s linear infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        pulseGreen: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.4 },
        },
        flicker: {
          '0%, 95%, 100%': { opacity: 1 },
          '96%, 99%': { opacity: 0.7 },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px #00ff41, 0 0 10px #00ff41' },
          '50%': { boxShadow: '0 0 20px #00ff41, 0 0 40px #00ff41' },
        }
      }
    },
  },
  plugins: [],
};
