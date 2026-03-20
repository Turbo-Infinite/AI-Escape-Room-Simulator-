// ─────────────────────────────────────────────
//  api.js  –  Backend calls with dummy fallbacks
// ─────────────────────────────────────────────

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ── Dummy data for offline / demo use ──────────
const DUMMY_MAZE_SOLUTION = {
  steps: [
    [0, 0], [0, 1], [0, 2], [1, 2], [2, 2],
    [3, 2], [3, 3], [3, 4], [4, 4],
  ],
};

const DUMMY_SUDOKU_SOLUTION = {
  steps: [
    { row: 0, col: 1, value: 5 }, { row: 0, col: 2, value: 3 },
    { row: 0, col: 5, value: 7 }, { row: 1, col: 0, value: 6 },
    { row: 1, col: 3, value: 1 }, { row: 1, col: 4, value: 9 },
    { row: 1, col: 5, value: 5 }, { row: 2, col: 1, value: 9 },
    { row: 2, col: 2, value: 8 }, { row: 2, col: 6, value: 6 },
    { row: 3, col: 1, value: 6 }, { row: 3, col: 4, value: 8 },
    { row: 3, col: 7, value: 3 }, { row: 3, col: 8, value: 4 },
    { row: 4, col: 0, value: 8 }, { row: 4, col: 4, value: 7 },
    { row: 4, col: 8, value: 2 }, { row: 5, col: 0, value: 7 },
    { row: 5, col: 3, value: 6 }, { row: 5, col: 6, value: 1 },
    { row: 5, col: 7, value: 8 }, { row: 6, col: 2, value: 6 },
    { row: 6, col: 6, value: 2 }, { row: 6, col: 7, value: 8 },
    { row: 7, col: 3, value: 4 }, { row: 7, col: 4, value: 1 },
    { row: 7, col: 5, value: 9 }, { row: 7, col: 8, value: 5 },
    { row: 8, col: 6, value: 4 }, { row: 8, col: 7, value: 7 },
    { row: 8, col: 8, value: 6 },
  ],
};

// ── Helper ──────────────────────────────────────
async function postJSON(endpoint, body) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Public API ──────────────────────────────────

/**
 * Solve the maze.
 * Falls back to dummy data if the backend is unreachable.
 * @param {number[][]} maze  2D grid (0=path, 1=wall)
 * @returns {Promise<{ steps: [number,number][] }>}
 */
export async function solveMaze(maze) {
  try {
    // FIXED: Added /api to the route here
    return await postJSON('/api/solve-maze', { maze });
  } catch {
    console.warn('[api] Backend unreachable – using dummy maze solution');
    return DUMMY_MAZE_SOLUTION;
  }
}

/**
 * Solve the Sudoku.
 * Falls back to dummy data if the backend is unreachable.
 * @param {number[][]} board  9x9 grid (0 = empty)
 * @returns {Promise<{ steps: {row,col,value}[] }>}
 */
export async function solveSudoku(board) {
  try {
    // FIXED: Added /api to the route here
    return await postJSON('/api/solve-sudoku', { board });
  } catch {
    console.warn('[api] Backend unreachable – using dummy sudoku solution');
    return DUMMY_SUDOKU_SOLUTION;
  }
}

export async function getMathPuzzle() {
  const res = await fetch(`${BASE_URL}/api/get-math-puzzle`);
  return res.json();
}

export async function verifyMath(answer) {
  return await postJSON('/api/verify-math', { answer: Number(answer) });
}