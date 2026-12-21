// sudoku.js – pure JS Sudoku engine (renderer process)

function isValid(board, row, col, num) {
  if (board[row].includes(num)) return false;
  for (let r = 0; r < 9; r++) if (board[r][col] === num) return false;
  const br = 3 * Math.floor(row / 3), bc = 3 * Math.floor(col / 3);
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c] === num) return false;
  return true;
}

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function solve(board) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (const num of shuffled([1,2,3,4,5,6,7,8,9])) {
          if (isValid(board, r, c, num)) {
            board[r][c] = num;
            if (solve(board)) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function generateFull() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  solve(board);
  return board;
}

function deepCopy(b) { return b.map(r => [...r]); }

// clueMap: supereasy:50, easy:42, medium:38, hard:30, expert:25, superhard:22
function makePuzzle(solution, clues) {
  const puzzle = deepCopy(solution);
  const cells = shuffled([...Array(81).keys()]);
  let removed = 0;
  for (const idx of cells) {
    if (removed >= 81 - clues) break;
    puzzle[Math.floor(idx / 9)][idx % 9] = 0;
    removed++;
  }
  return puzzle;
}

function generate(difficulty) {
  const clueMap = {
    supereasy: 50,
    easy:      42,
    medium:    38,
    hard:      30,
    expert:    25,
    superhard: 22,
  };
  const clues = clueMap[difficulty] || 42;
  const solution = generateFull();
  const puzzle = makePuzzle(solution, clues);
  return { puzzle, solution };
}

window.SudokuEngine = { generate };
