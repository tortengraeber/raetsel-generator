// nonogram.js – Nonogramme (Picross): erzeugt eindeutig lösbare Rätsel
// Jedes Rätsel lässt sich allein durch zeilenweises Schlussfolgern lösen (ohne Raten) und ist damit eindeutig.
// Die oberen Stufen werden gezielt verschärft: einzelne Felder werden so umgedreht, dass das Rätsel eindeutig lösbar bleibt,
// aber möglichst viele Lösungsrunden braucht und am Anfang kaum Felder verrät.

(function () {
  const LEVELS = {
    supereasy: { size: 10, density: 0.60 },
    easy:      { size: 20, density: 0.58 },
    // target = gewünschte Schwierigkeit (Fortschrittsfläche, siehe hardness), budget = max. Rechenzeit in ms
    medium:    { size: 30, density: 0.56, target: 3,  budget: 6000 },
    hard:      { size: 35, density: 0.55, target: 8,  budget: 8000 },
    expert:    { size: 40, density: 0.55, target: 14, budget: 10000 },
    superhard: { size: 45, density: 0.55, target: 20, budget: 12000 },
  };


  // Hinweise einer Linie (Längen der zusammenhängenden Blöcke); leere Linie → [0]
  function clueOf(line) {
    const out = [];
    let run = 0;
    for (const v of line) {
      if (v === 1) run++;
      else if (run) { out.push(run); run = 0; }
    }
    if (run) out.push(run);
    return out.length ? out : [0];
  }

  // Zeilenlöser: line[i] ∈ {-1 unbekannt, 0 leer, 1 voll}. Gibt neue Linie zurück oder null bei Widerspruch.
  // Dynamische Programmierung über (Position, gesetzte Blöcke); Puffer werden wiederverwendet.
  let FB = new Uint8Array(40 * 21), BB = new Uint8Array(40 * 21);
  function solveLine(line, clueRaw) {
    const n = line.length;
    const clue = clueRaw.length === 1 && clueRaw[0] === 0 ? [] : clueRaw;
    const m = clue.length, W = m + 1;
    if ((n + 1) * W > FB.length) { FB = new Uint8Array((n + 1) * W); BB = new Uint8Array((n + 1) * W); }
    const F = FB, B = BB;
    F.fill(0, 0, (n + 1) * W); B.fill(0, 0, (n + 1) * W);
    // ok(i, j): Block j kann ab Zelle i stehen
    function fits(i, j) {
      const len = clue[j];
      if (i + len > n) return false;
      for (let k = i; k < i + len; k++) if (line[k] === 0) return false;
      return i + len === n || line[i + len] !== 1;
    }
    B[n * W + m] = 1;
    for (let i = n - 1; i >= 0; i--) {
      for (let j = 0; j <= m; j++) {
        let ok = 0;
        if (line[i] !== 1 && B[(i + 1) * W + j]) ok = 1;
        if (!ok && j < m && fits(i, j)) { const ni = Math.min(i + clue[j] + 1, n); if (B[ni * W + j + 1]) ok = 1; }
        B[i * W + j] = ok;
      }
    }
    if (!B[0]) return null;
    const can0 = new Uint8Array(n), can1 = new Uint8Array(n);
    F[0] = 1;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= m; j++) {
        if (!F[i * W + j]) continue;
        if (line[i] !== 1 && B[(i + 1) * W + j]) { F[(i + 1) * W + j] = 1; can0[i] = 1; }
        if (j < m && fits(i, j)) {
          const len = clue[j], ni = Math.min(i + len + 1, n);
          if (B[ni * W + j + 1]) {
            F[ni * W + j + 1] = 1;
            for (let k = i; k < i + len; k++) can1[k] = 1;
            if (i + len < n) can0[i + len] = 1;
          }
        }
      }
    }
    const out = line.slice();
    for (let i = 0; i < n; i++) {
      if (can0[i] && !can1[i]) out[i] = 0;
      else if (can1[i] && !can0[i]) out[i] = 1;
      else if (!can0[i] && !can1[i]) return null;
    }
    return out;
  }

  // Löst das Rätsel nur mit Zeilenlogik. Rückgabe: { grid, solved }
  function solve(rowClues, colClues) {
    const n = rowClues.length;
    const g = Array.from({ length: n }, () => Array(n).fill(-1));
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < n; r++) {
        const res = solveLine(g[r], rowClues[r]);
        if (!res) return { grid: g, solved: false };
        for (let c = 0; c < n; c++) if (res[c] !== g[r][c]) { g[r][c] = res[c]; changed = true; }
      }
      for (let c = 0; c < n; c++) {
        const col = g.map(row => row[c]);
        const res = solveLine(col, colClues[c]);
        if (!res) return { grid: g, solved: false };
        for (let r = 0; r < n; r++) if (res[r] !== g[r][c]) { g[r][c] = res[r]; changed = true; }
      }
    }
    return { grid: g, solved: g.every(row => row.every(v => v !== -1)) };
  }

  // Schwierigkeits-Messung: Anzahl Lösungsrunden, Anteil der Felder nach der ersten Runde, Anteil der Linien ohne Überlappung
  function overlapLine(line, clue) {
    const n = line.length;
    if (clue.length === 1 && clue[0] === 0) return line.map(() => 0);
    const total = clue.reduce((a, b) => a + b, 0) + clue.length - 1;
    const slack = n - total;
    const out = line.slice();
    let pos = 0;
    for (const len of clue) {
      for (let k = slack; k < len; k++) out[pos + k] = 1;
      pos += len + 1;
    }
    return out;
  }
  function metrics(puz) {
    const n = puz.size, R = puz.rowClues, C = puz.colClues;
    const g = Array.from({ length: n }, () => Array(n).fill(-1));
    let rounds = 0, afterFirst = 0, changed = true;
    while (changed) {
      changed = false; rounds++;
      for (let r = 0; r < n; r++) { const res = solveLine(g[r], R[r]); for (let c = 0; c < n; c++) if (res[c] !== g[r][c]) { g[r][c] = res[c]; changed = true; } }
      for (let c = 0; c < n; c++) { const res = solveLine(g.map(x => x[c]), C[c]); for (let r = 0; r < n; r++) if (res[r] !== g[r][c]) { g[r][c] = res[r]; changed = true; } }
      if (rounds === 1) afterFirst = g.reduce((a, row) => a + row.filter(v => v !== -1).length, 0) / (n * n);
    }
    // Anteil Linien ohne jede Überlappung (liefern am Anfang keine Information)
    let blind = 0;
    for (let i = 0; i < n; i++) {
      if (!overlapLine(Array(n).fill(-1), R[i]).some(v => v !== -1)) blind++;
      if (!overlapLine(Array(n).fill(-1), C[i]).some(v => v !== -1)) blind++;
    }
    return { rounds: rounds - 1, afterFirst, blind: blind / (2 * n) };
  }

  // Läuft die Zeilenlogik (nur geänderte Linien werden neu berechnet) und liefert die "Fortschrittsfläche":
  // je langsamer Felder bekannt werden, desto höher (= schwerer). null, wenn nicht allein per Zeilenlogik lösbar.
  function hardness(sol) {
    const n = sol.length;
    const { rows: R, cols: C } = cluesOf(sol);
    const g = Array.from({ length: n }, () => Array(n).fill(-1));
    const dirtyR = new Uint8Array(n).fill(1), dirtyC = new Uint8Array(n).fill(1);
    let known = 0, area = 0, rounds = 0, changed = true;
    const total = n * n;
    while (changed) {
      changed = false; rounds++;
      for (let r = 0; r < n; r++) {
        if (!dirtyR[r]) continue; dirtyR[r] = 0;
        const res = solveLine(g[r], R[r]); if (!res) return null;
        for (let c = 0; c < n; c++) if (res[c] !== g[r][c]) { g[r][c] = res[c]; known++; changed = true; dirtyC[c] = 1; }
      }
      for (let c = 0; c < n; c++) {
        if (!dirtyC[c]) continue; dirtyC[c] = 0;
        const col = g.map(x => x[c]);
        const res = solveLine(col, C[c]); if (!res) return null;
        for (let r = 0; r < n; r++) if (res[r] !== g[r][c]) { g[r][c] = res[r]; known++; changed = true; dirtyR[r] = 1; }
      }
      area += 1 - known / total;
    }
    if (known !== total) return null;
    return { score: area, rounds: rounds - 1 };
  }

  function cluesOf(sol) {
    const n = sol.length;
    const rows = sol.map(clueOf);
    const cols = [];
    for (let c = 0; c < n; c++) cols.push(clueOf(sol.map(row => row[c])));
    return { rows, cols };
  }

  function randomGrid(n, density) {
    let g = Array.from({ length: n }, () => Array.from({ length: n }, () => (Math.random() < density ? 1 : 0)));
    if (n >= 10) {
      // einmal glätten, damit zusammenhängende Flächen (statt reinem Rauschen) entstehen
      const h = g.map(row => row.slice());
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          let s = 0, k = 0;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const rr = r + dr, cc = c + dc;
            if (rr >= 0 && rr < n && cc >= 0 && cc < n) { s += g[rr][cc]; k++; }
          }
          h[r][c] = s / k > 0.5 ? 1 : (s / k < 0.4 ? 0 : g[r][c]);
        }
      }
      g = h;
    }
    return g;
  }

  // Jede Zeile und Spalte soll mindestens ein gefülltes Feld haben
  function fixEmpty(g) {
    const n = g.length;
    for (let r = 0; r < n; r++) if (!g[r].includes(1)) g[r][Math.floor(Math.random() * n)] = 1;
    for (let c = 0; c < n; c++) if (!g.some(row => row[c] === 1)) g[Math.floor(Math.random() * n)][c] = 1;
  }

  // Verschärft ein lösbares Rätsel durch Bergsteigen: Feld umdrehen, behalten wenn weiter lösbar und nicht leichter.
  function harden(sol, target, budget) {
    const n = sol.length, t0 = Date.now();
    let h = hardness(sol);
    if (!h) return;
    let filled = sol.reduce((a, row) => a + row.reduce((x, v) => x + v, 0), 0);
    const minF = Math.ceil(n * n * 0.35), maxF = Math.floor(n * n * 0.70);
    while (h.score < target && Date.now() - t0 < budget) {
      const r = Math.floor(Math.random() * n), c = Math.floor(Math.random() * n);
      const was = sol[r][c], nf = filled + (was ? -1 : 1);
      // Füllgrad im erlaubten Bereich halten; liegt der Start außerhalb, sind Änderungen Richtung Bereich erlaubt
      const outside = v => (v < minF ? minF - v : v > maxF ? v - maxF : 0);
      if (outside(nf) > outside(filled)) continue;
      sol[r][c] = 1 - was;
      // jede Zeile/Spalte soll mindestens ein gefülltes Feld behalten
      let ok = sol[r].includes(1);
      if (ok) { ok = false; for (let k = 0; k < n; k++) if (sol[k][c] === 1) { ok = true; break; } }
      const h2 = ok ? hardness(sol) : null;
      if (h2 && h2.score >= h.score) { h = h2; filled = nf; } else sol[r][c] = was;
    }
  }

  // Macht ein Bild eindeutig lösbar (nur per Zeilenlogik): in jedem noch unklaren Bereich wird eine Zelle umgedreht.
  // Gibt die Anzahl geänderter Zellen zurück oder -1, wenn es zu viele werden.
  function repairPicture(sol, maxChanges) {
    const n = sol.length;
    let changes = 0;
    const tabu = new Set(); // schon umgedrehte Zellen nicht gleich wieder zurückdrehen
    for (let iter = 0; iter < 80; iter++) {
      const { rows, cols } = cluesOf(sol);
      const res = solve(rows, cols);
      if (res.solved) return changes;
      // zusammenhängende Bereiche unklarer Zellen (8er-Nachbarschaft) finden
      const seen = Array.from({ length: n }, () => new Uint8Array(n));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (res.grid[r][c] !== -1 || seen[r][c]) continue;
        const comp = [], stack = [[r, c]]; seen[r][c] = 1;
        while (stack.length) {
          const [a, b] = stack.pop(); comp.push([a, b]);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) {
            const x = a + da, y = b + db;
            if (x >= 0 && y >= 0 && x < n && y < n && !seen[x][y] && res.grid[x][y] === -1) { seen[x][y] = 1; stack.push([x, y]); }
          }
        }
        const fresh = comp.filter(([a, b]) => !tabu.has(a * n + b));
        const pool = fresh.length ? fresh : comp;
        const [fr, fc] = pool[Math.floor(Math.random() * pool.length)];
        tabu.add(fr * n + fc);
        sol[fr][fc] = 1 - sol[fr][fc]; changes++;
      }
      fixEmpty(sol);
      if (changes > maxChanges) return -1;
    }
    return -1;
  }

  let lastMotif = null;
  // Rätsel mit Smiley-/Emoji-Motiv. Die Größe bestimmt die Auswahl (komplexe Motive erst ab größeren Gittern).
  function generateMotif(difficulty) {
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    const n = cfg.size;
    const M = window.NonogramMotifs;
    if (!M || typeof document === 'undefined') return null;
    const pool = M.list.filter(m => m.min <= n);
    for (let attempt = 0; attempt < 60; attempt++) {
      let m = pool[Math.floor(Math.random() * pool.length)];
      if (m.id === lastMotif && pool.length > 1) continue;
      const sol = M.bitmap(m, n);
      const filled0 = sol.reduce((a, row) => a + row.reduce((x, v) => x + v, 0), 0);
      if (filled0 < n * n * 0.2) continue;
      const changes = repairPicture(sol, Math.max(6, Math.round(n * n * 0.05)));
      if (changes < 0) continue;
      const cl = cluesOf(sol);
      lastMotif = m.id;
      return { size: n, solution: sol, rowClues: cl.rows, colClues: cl.cols, difficulty, motif: m.id, motifName: m.name, changes };
    }
    return null;
  }

  function generate(difficulty, opts) {
    if (opts && opts.style === 'motif') { const mp = generateMotif(difficulty); if (mp) return mp; }
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    const n = cfg.size;
    for (let attempt = 0; attempt < 60; attempt++) {
      const sol = randomGrid(n, cfg.density);
      fixEmpty(sol);
      for (let step = 0; step < 400; step++) {
        const { rows, cols } = cluesOf(sol);
        const res = solve(rows, cols);
        if (res.solved) {
          const filled = sol.reduce((a, row) => a + row.reduce((x, v) => x + v, 0), 0);
          if (filled < n * n * 0.3 || filled > n * n * 0.8) break; // zu leer/voll: neu beginnen
          if (cfg.target) { harden(sol, cfg.target, cfg.budget); const cl = cluesOf(sol); return { size: n, solution: sol, rowClues: cl.rows, colClues: cl.cols, difficulty }; }
          return { size: n, solution: sol, rowClues: rows, colClues: cols, difficulty };
        }
        // Unentschiedene Zelle umdrehen und erneut prüfen
        const unknown = [];
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (res.grid[r][c] === -1) unknown.push([r, c]);
        if (!unknown.length) break;
        // lieber gefüllte Felder leeren (hält die Bilder luftiger)
        const full = unknown.filter(([a, b]) => sol[a][b] === 1);
        const pool = full.length && Math.random() < 0.7 ? full : unknown;
        const [r, c] = pool[Math.floor(Math.random() * pool.length)];
        sol[r][c] = 1 - sol[r][c];
        fixEmpty(sol);
      }
    }
    return null;
  }

  function info(difficulty) {
    const cfg = LEVELS[difficulty] || LEVELS.easy;
    return { size: cfg.size };
  }

  window.NonogramEngine = { generate, info, solve, cluesOf, metrics, hardness, generateMotif, repairPicture };
})();
