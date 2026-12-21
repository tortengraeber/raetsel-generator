// pdfgen.js – generates Sudoku PDFs using canvas → image approach
// Draws each grid on an offscreen canvas, then assembles into a PDF via jsPDF.

(function() {
  const A4_W = 595.28, A4_H = 841.89;
  const T = (key, vars) => window.I18N.t(key, vars);
  const LEVEL_NO = { supereasy: 1, easy: 2, medium: 3, hard: 4, expert: 5, superhard: 6 };

  // ── Drawing helpers ───────────────────────────────────────────────────────
  function drawGrid(ctx, puzzle, solution, isAnswer, cellPx, offX, offY) {
    const size = cellPx * 9;

    // Box shading
    for (let br = 0; br < 3; br++) {
      for (let bc = 0; bc < 3; bc++) {
        if ((br + bc) % 2 === 0) {
          ctx.fillStyle = '#f0f4f8';
          ctx.fillRect(offX + bc * 3 * cellPx, offY + br * 3 * cellPx, 3 * cellPx, 3 * cellPx);
        }
      }
    }

    // Numbers
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = isAnswer ? solution[r][c] : puzzle[r][c];
        if (val === 0) continue;

        const x = offX + c * cellPx + cellPx / 2;
        const y = offY + r * cellPx + cellPx / 2;

        const isGiven = puzzle[r][c] !== 0;
        if (isAnswer && !isGiven) {
          ctx.fillStyle = '#c0392b';
          ctx.font = `bold ${Math.round(cellPx * 0.52)}px 'Georgia', serif`;
        } else {
          ctx.fillStyle = '#1a1a2e';
          ctx.font = `bold ${Math.round(cellPx * 0.56)}px 'Georgia', serif`;
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(val), x, y);
      }
    }

    // Grid lines
    ctx.lineCap = 'square';
    for (let i = 0; i <= 9; i++) {
      const thick = i % 3 === 0;
      ctx.strokeStyle = thick ? '#1a1a2e' : '#95a5a6';
      ctx.lineWidth = thick ? 2.5 : 0.8;
      // horizontal
      ctx.beginPath();
      ctx.moveTo(offX, offY + i * cellPx);
      ctx.lineTo(offX + size, offY + i * cellPx);
      ctx.stroke();
      // vertical
      ctx.beginPath();
      ctx.moveTo(offX + i * cellPx, offY);
      ctx.lineTo(offX + i * cellPx, offY + size);
      ctx.stroke();
    }
  }

  // ── Emoji → PNG data-URL (rendered via Canvas so jsPDF can embed it) ──────
  function emojiToPng(emoji, sizePx = 28) {
    const c = document.createElement('canvas');
    c.width = sizePx; c.height = sizePx;
    const ctx = c.getContext('2d');
    ctx.font = `${sizePx * 0.82}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, sizePx / 2, sizePx / 2);
    return c.toDataURL('image/png');
  }

  // Pre-render all emojis we need
  const emojiCache = {};
  ['🎯','✅','💡','●'].forEach(e => { emojiCache[e] = emojiToPng(e, 32); });

  // Helper: draw text + leading emoji image in PDF
  function docTextWithEmoji(doc, emoji, text, x, y, opts = {}) {
    const eSize = opts.emojiSize || 12;
    const gap   = opts.gap || 5;
    const align = opts.align || 'left';

    // Measure text width to center the whole line
    doc.setFont(opts.font || 'helvetica', opts.style || 'bold');
    doc.setFontSize(opts.fontSize || 13);
    const tw = doc.getTextWidth(text);
    const totalW = eSize + gap + tw;

    let startX = x;
    if (align === 'center') startX = x - totalW / 2;

    // Draw emoji as image
    if (emoji && emojiCache[emoji]) {
      doc.addImage(emojiCache[emoji], 'PNG', startX, y - eSize * 0.85, eSize, eSize);
    }
    // Draw text
    doc.text(text, startX + eSize + gap, y);
  }

  // ── Main export ───────────────────────────────────────────────────────────
  window.PdfGen = {
    /**
     * @param {Array<{puzzle, solution}>} puzzles
     * @param {string} difficultyLabel
     * @param {jsPDF} jsPDF constructor
     * @returns {ArrayBuffer}
     */
    generate(puzzles, difficultyLabel, jsPDF, difficultyKey) {
      const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' });
      const margin = 40;
      const gridAreaW = A4_W - 2 * margin;
      const gridAreaH = (A4_H - 2 * margin - 100) / 2;
      const cellPx = 60;
      const gridPx = cellPx * 9;
      const gridPtW = (gridAreaW - 16) / 2;
      const gridPtH = Math.min(gridPtW, gridAreaH - 52);

      const levelStr = LEVEL_NO[difficultyKey] ? `${LEVEL_NO[difficultyKey]} / 6` : '';

      function renderPage(isAnswer) {
        // ── Header bar (plain dark rectangle, no emojis in jsPDF text) ──
        doc.setFillColor(26, 26, 46);
        doc.rect(0, 0, A4_W, 44, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');

        // Icon via canvas image + plain text
        const headerIcon = isAnswer ? '✅' : '🎯';
        const headerLabel = isAnswer
          ? T('pdf.su.solheader', { label: difficultyLabel, lv: levelStr })
          : T('pdf.su.header', { label: difficultyLabel, lv: levelStr });

        // Center the icon+text manually
        const hTw = doc.getTextWidth(headerLabel);
        const iconSz = 16;
        const gap = 6;
        const totalW = iconSz + gap + hTw;
        const hx = (A4_W - totalW) / 2;
        doc.addImage(emojiCache[headerIcon], 'PNG', hx, 14, iconSz, iconSz);
        doc.text(headerLabel, hx + iconSz + gap, 28);

        // ── Info strip ──
        if (!isAnswer) {
          doc.setFillColor(234, 244, 251);
          doc.roundedRect(margin, 50, A4_W - 2 * margin, 20, 4, 4, 'F');
          doc.setTextColor(41, 128, 185);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'bold');
          const tipText = T('pdf.su.tip');
          const tipW = doc.getTextWidth(tipText);
          const tipIconSz = 11;
          const tipX = (A4_W - tipIconSz - 4 - tipW) / 2;
          doc.addImage(emojiCache['💡'], 'PNG', tipX, 54, tipIconSz, tipIconSz);
          doc.text(tipText, tipX + tipIconSz + 4, 63);
        } else {
          doc.setFillColor(254, 249, 231);
          doc.roundedRect(margin, 50, A4_W - 2 * margin, 20, 4, 4, 'F');
          doc.setTextColor(230, 126, 34);
          doc.setFontSize(8.5);
          doc.setFont('helvetica', 'bold');
          // Red dot via canvas emoji
          const legText = T('pdf.su.legend');
          const legW = doc.getTextWidth(legText);
          const legIconSz = 10;
          const legX = (A4_W - legIconSz - 4 - legW) / 2;
          doc.addImage(emojiCache['●'], 'PNG', legX, 55, legIconSz, legIconSz);
          doc.text(legText, legX + legIconSz + 4, 63);
        }

        // Draw puzzles
        puzzles.forEach((p, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x0 = margin + col * (gridPtW + 16);
          const y0 = 78 + row * (gridPtH + 52) + 36;

          // Title
          doc.setTextColor(26, 26, 46);
          doc.setFontSize(11);
          doc.setFont('helvetica', 'bold');
          doc.text(T(isAnswer ? 'pdf.su.solution' : 'pdf.su.puzzle', { n: idx + 1 }), x0 + gridPtW / 2, y0 - 10, { align: 'center' });

          // Render grid to offscreen canvas
          const canvas = document.createElement('canvas');
          canvas.width = gridPx + 4;
          canvas.height = gridPx + 4;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          drawGrid(ctx, p.puzzle, p.solution, isAnswer, cellPx, 2, 2);

          const imgData = canvas.toDataURL('image/png');
          doc.addImage(imgData, 'PNG', x0, y0, gridPtW, gridPtH);
        });

        // Footer
        doc.setTextColor(189, 195, 199);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(
          T(isAnswer ? 'pdf.su.solfooter' : 'pdf.su.footer'),
          A4_W / 2, A4_H - 14, { align: 'center' }
        );
      }

      renderPage(false);
      doc.addPage();
      renderPage(true);

      return doc.output('arraybuffer');
    },

    /**
     * Wortsuche: pro Rätsel eine Seite (Gitter + Wortliste),
     * danach die Lösungen, zwei pro Seite.
     * @param {Array} puzzles  Ergebnisse von WordSearchEngine.generate
     * @param {string} difficultyLabel
     * @param {jsPDF} jsPDF constructor
     * @returns {ArrayBuffer}
     */
    generatePyramid(puzzles, difficultyLabel, jsPDF, difficultyKey) {
      const TL = (key, vars) => window.I18N.t(key, vars, 'de');
      const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
      const margin = 40;
      const levelStr = LEVEL_NO[difficultyKey] ? ' ' + TL('level', { n: LEVEL_NO[difficultyKey] }) : '';
      const label = difficultyLabel + levelStr;

      function header(title) {
        doc.setFillColor(26, 26, 46);
        doc.rect(0, 0, A4_W, 44, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(title, A4_W / 2, 28, { align: 'center' });
      }
      function footer(text) {
        doc.setTextColor(189, 195, 199);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(text, A4_W / 2, A4_H - 14, { align: 'center' });
      }
      function banner(text, bg, fg) {
        doc.setFillColor(...bg);
        doc.roundedRect(margin, 54, A4_W - 2 * margin, 20, 4, 4, 'F');
        doc.setTextColor(...fg);
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.text(text, A4_W / 2, 67, { align: 'center' });
      }

      // eine Pyramide in den Bereich (x, y, w, h) zeichnen
      function drawPyramid(p, showSolution, x, y, w, h) {
        const n = p.rows;
        const bw = Math.min(w / n, 64);
        const bh = Math.min(bw * 0.62, h / n);
        const left = x + (w - bw * n) / 2;
        const top = y + (h - bh * n) / 2;
        doc.setLineWidth(0.9);
        doc.setDrawColor(26, 26, 46);
        for (let r = 0; r < n; r++) {
          for (let c = 0; c <= r; c++) {
            const bx = left + (n - 1 - r) * bw / 2 + c * bw;
            const by = top + r * bh;
            const given = p.given[r][c] !== null;
            if (given) doc.setFillColor(240, 244, 248); else doc.setFillColor(255, 255, 255);
            doc.rect(bx, by, bw, bh, 'FD');
            if (given || showSolution) {
              const txt = String(p.solution[r][c]);
              const fs = Math.min(bh * 0.55, (bw - 4) / (txt.length * 0.62));
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(fs);
              if (given) doc.setTextColor(26, 26, 46); else doc.setTextColor(192, 57, 43);
              doc.text(txt, bx + bw / 2, by + bh / 2 + fs * 0.35, { align: 'center' });
            }
          }
        }
      }

      function page(showSolution) {
        doc.addPage();
        header(showSolution ? TL('pdf.pyr.solheader', { label }) : TL('pdf.pyr.header', { label }));
        banner(showSolution ? TL('pdf.pyr.legend') : TL('pdf.pyr.hint'),
          showSolution ? [254, 249, 231] : [234, 244, 251], showSolution ? [230, 126, 34] : [41, 128, 185]);
        const cols = 2, rowsPerPage = 2;
        const areaTop = 90, areaBottom = A4_H - 36;
        const cellW = (A4_W - 2 * margin) / cols;
        const cellH = (areaBottom - areaTop) / rowsPerPage;
        puzzles.forEach((p, i) => {
          const col = i % cols, row = Math.floor(i / cols) % rowsPerPage;
          const cx = margin + col * cellW, cy = areaTop + row * cellH;
          doc.setTextColor(26, 26, 46);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(10.5);
          doc.text(TL(showSolution ? 'pdf.pyr.solution' : 'pdf.pyr.puzzle', { n: i + 1 }), cx + cellW / 2, cy + 12, { align: 'center' });
          drawPyramid(p, showSolution, cx + 8, cy + 22, cellW - 16, cellH - 40);
        });
        footer(TL(showSolution ? 'pdf.pyr.solfooter' : 'pdf.pyr.footer'));
      }

      // erste Seite: das jsPDF-Dokument hat bereits eine leere Seite
      doc.deletePage(1);
      page(false);
      page(true);
      return doc.output('arraybuffer');
    },

    generateNonogram(puzzles, difficultyLabel, jsPDF, difficultyKey) {
      const TL = (key, vars) => window.I18N.t(key, vars, 'de');
      const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
      const margin = 40;
      const levelStr = LEVEL_NO[difficultyKey] ? ' ' + TL('level', { n: LEVEL_NO[difficultyKey] }) : '';
      const label = difficultyLabel + levelStr;

      function header(title) {
        doc.setFillColor(26, 26, 46);
        doc.rect(0, 0, A4_W, 44, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(title, A4_W / 2, 28, { align: 'center' });
      }
      function footer(text) {
        doc.setTextColor(189, 195, 199);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(text, A4_W / 2, A4_H - 14, { align: 'center' });
      }
      function banner(text, rgbBg, rgbText) {
        doc.setFillColor(...rgbBg);
        doc.roundedRect(margin, 54, A4_W - 2 * margin, 28, 4, 4, 'F');
        doc.setTextColor(...rgbText);
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        const lines = doc.splitTextToSize(text, A4_W - 2 * margin - 16);
        doc.text(lines, A4_W / 2, lines.length > 1 ? 65 : 71, { align: 'center' });
      }

      // Zeichnet Hinweise + Gitter; Rückgabe unnötig
      function drawPuzzle(p, showSolution, top, availH) {
        const n = p.size;
        const cw = Math.max(...p.rowClues.map(c => c.length));
        const rh = Math.max(...p.colClues.map(c => c.length));
        const cell = Math.min(34, (A4_W - 2 * margin) / (n + cw), availH / (n + rh));
        const totalW = (n + cw) * cell;
        const x0 = (A4_W - totalW) / 2, y0 = top;
        const gx = x0 + cw * cell, gy = y0 + rh * cell;

        // Hinweisbereiche
        doc.setFillColor(240, 244, 248);
        doc.rect(x0, gy, cw * cell, n * cell, 'F');
        doc.rect(gx, y0, n * cell, rh * cell, 'F');

        // ausgefüllte Felder (Lösung)
        if (showSolution) {
          doc.setFillColor(26, 26, 46);
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            if (p.solution[r][c]) doc.rect(gx + c * cell, gy + r * cell, cell, cell, 'F');
          }
        }

        // Hinweiszahlen
        doc.setTextColor(26, 26, 46);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(Math.max(6, cell * 0.5));
        const baseOff = cell * 0.5 + Math.max(6, cell * 0.5) * 0.35;
        p.rowClues.forEach((clue, r) => clue.forEach((v, k) => {
          doc.text(String(v), x0 + (cw - clue.length + k + 0.5) * cell, gy + r * cell + baseOff, { align: 'center' });
        }));
        p.colClues.forEach((clue, c) => clue.forEach((v, k) => {
          doc.text(String(v), gx + (c + 0.5) * cell, y0 + (rh - clue.length + k) * cell + baseOff, { align: 'center' });
        }));

        // Linien (alle 5 Felder dicker)
        doc.setDrawColor(26, 26, 46);
        for (let i = 0; i <= n; i++) {
          doc.setLineWidth(i % 5 === 0 || i === n ? 1.4 : 0.5);
          doc.line(gx, gy + i * cell, gx + n * cell, gy + i * cell);
          doc.line(gx + i * cell, gy, gx + i * cell, gy + n * cell);
        }
        // Hinweisbereich begrenzen
        doc.setLineWidth(0.5);
        for (let r = 0; r <= n; r++) doc.line(x0, gy + r * cell, gx, gy + r * cell);
        for (let c = 0; c <= n; c++) doc.line(gx + c * cell, y0, gx + c * cell, gy);
        doc.setLineWidth(1.4);
        doc.rect(x0, gy, cw * cell, n * cell);
        doc.rect(gx, y0, n * cell, rh * cell);
      }

      puzzles.forEach((p, idx) => {
        if (idx > 0) doc.addPage();
        header(TL('pdf.no.header', { label }));
        banner(TL('pdf.no.hint'), [234, 244, 251], [41, 128, 185]);
        doc.setTextColor(26, 26, 46);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(TL('pdf.no.puzzle', { n: idx + 1 }), A4_W / 2, 104, { align: 'center' });
        drawPuzzle(p, false, 116, A4_H - 116 - 44);
        footer(TL('pdf.no.footer', { i: idx + 1 }));
      });

      puzzles.forEach((p, idx) => {
        doc.addPage();
        header(TL('pdf.no.solheader', { label }));
        banner(TL('pdf.no.legend'), [254, 249, 231], [230, 126, 34]);
        doc.setTextColor(26, 26, 46);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(TL('pdf.no.solution', { n: idx + 1 }), A4_W / 2, 104, { align: 'center' });
        drawPuzzle(p, true, 116, A4_H - 116 - 44);
        footer(TL('pdf.no.solfooter', { i: idx + 1 }));
      });

      return doc.output('arraybuffer');
    },

    generateWordSearch(puzzles, difficultyLabelDe, jsPDF, difficultyKey) {
      // Alle Texte im PDF richten sich nach der Sprache der Wörter
      const L = puzzles[0].lang || 'de';
      const TL = (key, vars) => window.I18N.t(key, vars, L);
      const difficultyLabel = difficultyKey ? TL('diff.' + difficultyKey) : difficultyLabelDe;
      // compress: true – sonst werden die Gitterbilder unkomprimiert eingebettet (mehrere MB pro Seite)
      const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait', compress: true });
      const margin = 40;
      const levelStr = LEVEL_NO[difficultyKey] ? ' ' + TL('level', { n: LEVEL_NO[difficultyKey] }) : '';

      function header(title) {
        doc.setFillColor(26, 26, 46);
        doc.rect(0, 0, A4_W, 44, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(title, A4_W / 2, 28, { align: 'center' });
      }

      function footer(text) {
        doc.setTextColor(189, 195, 199);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text(text, A4_W / 2, A4_H - 14, { align: 'center' });
      }

      // Gitter in hoher Auflösung auf Canvas zeichnen
      function gridImage(p, showSolution) {
        const px = 1400, n = p.size, cell = px / n;
        const canvas = document.createElement('canvas');
        canvas.width = px; canvas.height = px;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, px, px);

        const inWord = new Set();
        p.placed.forEach(w => {
          for (let i = 0; i < w.word.length; i++) inWord.add((w.row + w.dr * i) * n + (w.col + w.dc * i));
        });

        if (showSolution) {
          ctx.lineCap = 'round';
          ctx.lineWidth = cell * 0.74;
          ctx.strokeStyle = 'rgba(231,76,60,0.30)';
          p.placed.forEach(w => {
            const L = w.word.length - 1;
            ctx.beginPath();
            ctx.moveTo((w.col + 0.5) * cell, (w.row + 0.5) * cell);
            ctx.lineTo((w.col + w.dc * L + 0.5) * cell, (w.row + w.dr * L + 0.5) * cell);
            ctx.stroke();
          });
        }

        ctx.font = `bold ${Math.round(cell * 0.56)}px 'Helvetica Neue', Helvetica, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const hit = showSolution && inWord.has(r * n + c);
            ctx.fillStyle = hit ? '#c0392b' : (showSolution ? '#9aa5ad' : '#1a1a2e');
            ctx.fillText(p.grid[r][c], (c + 0.5) * cell, (r + 0.5) * cell + cell * 0.03);
          }
        }

        ctx.strokeStyle = '#1a1a2e';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, px - 6, px - 6);
        return canvas.toDataURL('image/png');
      }

      // ── Rätselseiten ──
      puzzles.forEach((p, idx) => {
        if (idx > 0) doc.addPage();
        header(TL('pdf.ws.header', { theme: TL('theme.' + p.themeId), label: difficultyLabel + levelStr }));

        doc.setFillColor(234, 244, 251);
        doc.roundedRect(margin, 54, A4_W - 2 * margin, 20, 4, 4, 'F');
        doc.setTextColor(41, 128, 185);
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.text(TL('pdf.ws.hint'), A4_W / 2, 67, { align: 'center' });

        doc.setTextColor(26, 26, 46);
        doc.setFontSize(11);
        doc.text(TL('pdf.ws.puzzle', { n: idx + 1 }), A4_W / 2, 92, { align: 'center' });

        // Wortliste vorab berechnen, damit das Gitter den Rest der Seite nutzt
        const nW = p.words.length;
        const cols = nW <= 24 ? 3 : (nW <= 44 ? 4 : 5);
        const rowH = cols === 5 ? 13.5 : 15;
        const listRows = Math.ceil(nW / cols);
        const listH = listRows * rowH + 8;
        const maxGrid = A4_W - 2 * margin;
        const gridSize = Math.min(maxGrid, A4_H - 100 - 40 - listH - 24);
        const gx = (A4_W - gridSize) / 2;
        doc.addImage(gridImage(p, false), 'PNG', gx, 100, gridSize, gridSize);

        // Wortliste
        const ly = 100 + gridSize + 24;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(26, 26, 46);
        doc.text(TL('pdf.ws.words'), margin, ly - 8);
        const colW = (A4_W - 2 * margin) / cols;
        p.words.forEach((w, i) => {
          const col = Math.floor(i / listRows);
          const row = i % listRows;
          const x = margin + col * colW;
          const y = ly + 6 + row * rowH;
          doc.setDrawColor(149, 165, 166);
          doc.setLineWidth(0.8);
          doc.rect(x, y - 7, 7, 7);
          doc.setFont('helvetica', 'normal');
          let fs = cols === 5 ? 9 : 10;
          doc.setFontSize(fs);
          while (doc.getTextWidth(w) > colW - 18 && fs > 6) { fs -= 0.5; doc.setFontSize(fs); }
          doc.text(w, x + 13, y);
        });
        footer(TL('pdf.ws.footer', { i: idx + 1, n: puzzles.length }));
      });

      // ── Lösungsseiten (2 pro Seite) ──
      const perPage = 2;
      const solPages = Math.ceil(puzzles.length / perPage);
      for (let pg = 0; pg < solPages; pg++) {
        doc.addPage();
        header(TL('pdf.ws.solheader', { label: difficultyLabel + levelStr }));
        doc.setFillColor(254, 249, 231);
        doc.roundedRect(margin, 54, A4_W - 2 * margin, 20, 4, 4, 'F');
        doc.setTextColor(230, 126, 34);
        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'bold');
        doc.text(TL('pdf.ws.legend'), A4_W / 2, 67, { align: 'center' });

        const slotH = (A4_H - 90 - 30) / perPage;
        const size = Math.min(A4_W - 2 * margin, slotH - 26);
        for (let k = 0; k < perPage; k++) {
          const i = pg * perPage + k;
          if (i >= puzzles.length) break;
          const y0 = 84 + k * slotH;
          doc.setTextColor(26, 26, 46);
          doc.setFontSize(11);
          doc.setFont('helvetica', 'bold');
          doc.text(TL('pdf.ws.solution', { n: i + 1 }), A4_W / 2, y0 + 8, { align: 'center' });
          doc.addImage(gridImage(puzzles[i], true), 'PNG', (A4_W - size) / 2, y0 + 16, size, size);
        }
        footer(TL('pdf.ws.solfooter', { i: pg + 1, n: solPages }));
      }

      return doc.output('arraybuffer');
    }
  };
})();
