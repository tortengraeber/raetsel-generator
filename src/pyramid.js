// pyramid.js – Zahlenpyramiden: jeder Stein ist die Summe der beiden Steine darunter.
// Jedes Rätsel lässt sich allein durch Addieren und Subtrahieren lösen (ohne Raten) und ist damit eindeutig.

(function () {
  // rows: Reihen, max: größte Zahl in der untersten Reihe, keep: Mindestanteil vorgegebener Steine (0 = so wenig wie möglich)
  const LEVELS = {
    supereasy: { rows: 4, max: 6,  keep: 0.70 },
    easy:      { rows: 5, max: 9,  keep: 0.60 },
    medium:    { rows: 6, max: 9,  keep: 0.50 },
    hard:      { rows: 7, max: 10, keep: 0.30 },
    expert:    { rows: 8, max: 10, keep: 0 },
    superhard: { rows: 9, max: 12, keep: 0 },
  };

  function build(n, max) {
    const v = Array.from({ length: n }, (_, r) => Array(r + 1).fill(0));
    for (let c = 0; c < n; c++) v[n - 1][c] = 1 + Math.floor(Math.random() * max);
    for (let r = n - 2; r >= 0; r--) for (let c = 0; c <= r; c++) v[r][c] = v[r + 1][c] + v[r + 1][c + 1];
    return v;
  }

  // Löst nur durch Addieren/Subtrahieren. Rückgabe: Raster mit null für Unbekanntes
  function solve(given) {
    const n = given.length;
    const k = given.map(row => row.slice());
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < n - 1; r++) {
        for (let c = 0; c <= r; c++) {
          const a = k[r][c], b = k[r + 1][c], d = k[r + 1][c + 1];
          const known = (a !== null) + (b !== null) + (d !== null);
          if (known !== 2) continue;
          if (a === null) k[r][c] = b + d;
          else if (b === null) k[r + 1][c] = a - d;
          else k[r + 1][c + 1] = a - b;
          changed = true;
        }
      }
    }
    return k;
  }
  const isSolved = k => k.every(row => row.every(x => x !== null));

  function generate(difficulty) {
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    const n = cfg.rows;
    const solution = build(n, cfg.max);
    const total = (n * (n + 1)) / 2;
    const minGivens = Math.ceil(total * cfg.keep);
    const given = solution.map(row => row.slice());
    const cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) cells.push([r, c]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    let count = total;
    for (const [r, c] of cells) {
      if (count <= minGivens) break;
      const old = given[r][c];
      given[r][c] = null;
      if (isSolved(solve(given))) count--;
      else given[r][c] = old;
    }
    return { rows: n, solution, given, givens: count, difficulty };
  }

  function info(difficulty) {
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    return { rows: cfg.rows, bricks: (cfg.rows * (cfg.rows + 1)) / 2 };
  }

  window.PyramidEngine = { generate, info, solve };
})();
