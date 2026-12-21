// emoji.js – Smiley- und Emoji-Motive für Nonogramme
// Die Motive sind selbst gezeichnet (Vektoren auf einem Canvas) und werden auf das Raster heruntergerechnet.
// So sehen sie auf jedem Gerät gleich aus und hängen nicht von einer Emoji-Schrift ab.
// Schwarz = gefülltes Feld, Weiß = leer. Zeichenfläche ist das Einheitsquadrat (0..1).

(function () {
  const INK = '#000', PAPER = '#fff';

  function disc(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  function ell(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  function arc(c, x, y, r, a0, a1, w, col) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke();
  }
  function line(c, x0, y0, x1, y1, w, col) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function poly(c, pts, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fill();
  }
  function heart(c, x, y, k, col) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x, y + 0.34 * k);
    c.bezierCurveTo(x - 0.75 * k, y - 0.02 * k, x - 0.38 * k, y - 0.50 * k, x, y - 0.18 * k);
    c.bezierCurveTo(x + 0.38 * k, y - 0.50 * k, x + 0.75 * k, y - 0.02 * k, x, y + 0.34 * k);
    c.fill();
  }
  function star(c, x, y, R, r, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? R : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }

  // Bausteine
  const face = (c, r = 0.46) => disc(c, 0.5, 0.5, r, INK);
  const eyes = (c, r = 0.062, y = 0.40) => { disc(c, 0.33, y, r, PAPER); disc(c, 0.67, y, r, PAPER); };
  const smile = (c, w = 0.065) => arc(c, 0.5, 0.50, 0.25, 0.16 * Math.PI, 0.84 * Math.PI, w, PAPER);
  const frown = (c) => arc(c, 0.5, 0.80, 0.20, 1.15 * Math.PI, 1.85 * Math.PI, 0.06, PAPER);
  const openMouth = (c, r = 0.27, y = 0.54) => {
    c.fillStyle = PAPER; c.beginPath(); c.arc(0.5, y, r, 0, Math.PI); c.closePath(); c.fill();
  };

  // min = kleinste sinnvolle Rastergröße für das Motiv
  const MOTIFS = [
    { id: 'lachen', name: 'Lächeln', min: 10, draw(c) { face(c); eyes(c); smile(c); } },
    { id: 'grinsen', name: 'Grinsen', min: 10, draw(c) { face(c); eyes(c); openMouth(c); } },
    { id: 'lachen2', name: 'Lachen', min: 20, draw(c) {
      face(c); arc(c, 0.33, 0.43, 0.075, Math.PI, 2 * Math.PI, 0.055, PAPER); arc(c, 0.67, 0.43, 0.075, Math.PI, 2 * Math.PI, 0.055, PAPER);
      openMouth(c, 0.29, 0.52);
    } },
    { id: 'zwinkern', name: 'Zwinkern', min: 10, draw(c) {
      face(c); disc(c, 0.33, 0.40, 0.065, PAPER); arc(c, 0.67, 0.42, 0.075, Math.PI, 2 * Math.PI, 0.055, PAPER); smile(c);
    } },
    { id: 'cool', name: 'Cool mit Sonnenbrille', min: 20, draw(c) {
      face(c); rect(c, 0.12, 0.30, 0.76, 0.20, PAPER);
      ell(c, 0.34, 0.41, 0.13, 0.08, INK); ell(c, 0.66, 0.41, 0.13, 0.08, INK); rect(c, 0.45, 0.37, 0.10, 0.04, INK);
      smile(c);
    } },
    { id: 'herzaugen', name: 'Herzaugen', min: 20, draw(c) {
      face(c); heart(c, 0.32, 0.40, 0.26, PAPER); heart(c, 0.68, 0.40, 0.26, PAPER); smile(c);
    } },
    { id: 'sternaugen', name: 'Sternaugen', min: 20, draw(c) {
      face(c); star(c, 0.32, 0.40, 0.13, 0.06, PAPER); star(c, 0.68, 0.40, 0.13, 0.06, PAPER); openMouth(c, 0.25, 0.56);
    } },
    { id: 'staunen', name: 'Erstaunt', min: 10, draw(c) {
      face(c); eyes(c, 0.075, 0.38); ell(c, 0.5, 0.68, 0.09, 0.12, PAPER);
    } },
    { id: 'traurig', name: 'Traurig', min: 10, draw(c) { face(c); eyes(c); frown(c); } },
    { id: 'weinen', name: 'Weinend', min: 20, draw(c) {
      face(c); eyes(c, 0.06, 0.38); frown(c);
      line(c, 0.30, 0.47, 0.28, 0.66, 0.05, PAPER); line(c, 0.70, 0.47, 0.72, 0.66, 0.05, PAPER);
    } },
    { id: 'wuetend', name: 'Wütend', min: 20, draw(c) {
      face(c); disc(c, 0.34, 0.46, 0.055, PAPER); disc(c, 0.66, 0.46, 0.055, PAPER);
      line(c, 0.19, 0.28, 0.43, 0.38, 0.055, PAPER); line(c, 0.81, 0.28, 0.57, 0.38, 0.055, PAPER); frown(c);
    } },
    { id: 'zunge', name: 'Zunge raus', min: 20, draw(c) {
      face(c); eyes(c); arc(c, 0.5, 0.48, 0.26, 0.12 * Math.PI, 0.88 * Math.PI, 0.06, PAPER);
      c.fillStyle = PAPER; c.beginPath(); c.ellipse(0.5, 0.72, 0.11, 0.14, 0, 0, Math.PI * 2); c.fill();
      line(c, 0.5, 0.66, 0.5, 0.80, 0.025, INK);
    } },
    { id: 'kuss', name: 'Kuss', min: 20, draw(c) {
      face(c); disc(c, 0.33, 0.40, 0.062, PAPER); arc(c, 0.67, 0.42, 0.075, Math.PI, 2 * Math.PI, 0.055, PAPER);
      disc(c, 0.56, 0.68, 0.075, PAPER);
    } },
    { id: 'neutral', name: 'Neutral', min: 10, draw(c) { face(c); eyes(c); line(c, 0.32, 0.68, 0.68, 0.68, 0.06, PAPER); } },
    { id: 'schlafen', name: 'Müde', min: 20, draw(c) {
      disc(c, 0.45, 0.56, 0.40, INK);
      arc(c, 0.31, 0.50, 0.07, 0, Math.PI, 0.05, PAPER); arc(c, 0.58, 0.50, 0.07, 0, Math.PI, 0.05, PAPER);
      disc(c, 0.45, 0.72, 0.05, PAPER);
      c.strokeStyle = INK; c.lineWidth = 0.06; c.lineJoin = 'round'; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0.72, 0.07); c.lineTo(0.92, 0.07); c.lineTo(0.72, 0.27); c.lineTo(0.92, 0.27); c.stroke();
    } },
    { id: 'schwindel', name: 'Schwindlig', min: 20, draw(c) {
      face(c);
      for (const x of [0.33, 0.67]) { line(c, x - 0.07, 0.33, x + 0.07, 0.47, 0.05, PAPER); line(c, x + 0.07, 0.33, x - 0.07, 0.47, 0.05, PAPER); }
      line(c, 0.36, 0.72, 0.64, 0.72, 0.05, PAPER);
    } },
    { id: 'herz', name: 'Herz', min: 10, draw(c) { heart(c, 0.5, 0.50, 1.15, INK); } },
    { id: 'stern', name: 'Stern', min: 10, draw(c) { star(c, 0.5, 0.54, 0.50, 0.21, INK); } },
    { id: 'katze', name: 'Katze', min: 20, draw(c) {
      disc(c, 0.5, 0.60, 0.35, INK);
      poly(c, [[0.14, 0.52], [0.16, 0.08], [0.46, 0.30]], INK); poly(c, [[0.86, 0.52], [0.84, 0.08], [0.54, 0.30]], INK);
      disc(c, 0.36, 0.55, 0.05, PAPER); disc(c, 0.64, 0.55, 0.05, PAPER);
      poly(c, [[0.46, 0.64], [0.54, 0.64], [0.5, 0.69]], PAPER);
      arc(c, 0.45, 0.70, 0.05, 0, 0.9 * Math.PI, 0.03, PAPER); arc(c, 0.55, 0.70, 0.05, 0.1 * Math.PI, Math.PI, 0.03, PAPER);
    } },
    { id: 'geist', name: 'Geist', min: 20, draw(c) {
      c.fillStyle = INK; c.beginPath();
      c.arc(0.5, 0.42, 0.36, Math.PI, 2 * Math.PI);
      c.lineTo(0.86, 0.90); c.lineTo(0.72, 0.78); c.lineTo(0.58, 0.90); c.lineTo(0.5, 0.78); c.lineTo(0.42, 0.90);
      c.lineTo(0.28, 0.78); c.lineTo(0.14, 0.90); c.closePath(); c.fill();
      ell(c, 0.37, 0.42, 0.06, 0.09, PAPER); ell(c, 0.63, 0.42, 0.06, 0.09, PAPER); ell(c, 0.5, 0.62, 0.065, 0.085, PAPER);
    } },
    { id: 'totenkopf', name: 'Totenkopf', min: 30, draw(c) {
      disc(c, 0.5, 0.42, 0.37, INK); rect(c, 0.29, 0.60, 0.42, 0.30, INK);
      disc(c, 0.36, 0.44, 0.09, PAPER); disc(c, 0.64, 0.44, 0.09, PAPER);
      poly(c, [[0.46, 0.57], [0.54, 0.57], [0.5, 0.65]], PAPER);
      for (const x of [0.40, 0.50, 0.60]) line(c, x, 0.76, x, 0.90, 0.03, PAPER);
    } },
    { id: 'roboter', name: 'Roboter', min: 30, draw(c) {
      line(c, 0.5, 0.06, 0.5, 0.18, 0.05, INK); disc(c, 0.5, 0.07, 0.05, INK);
      rect(c, 0.14, 0.18, 0.72, 0.70, INK); rect(c, 0.06, 0.42, 0.08, 0.22, INK); rect(c, 0.86, 0.42, 0.08, 0.22, INK);
      rect(c, 0.26, 0.33, 0.17, 0.17, PAPER); rect(c, 0.57, 0.33, 0.17, 0.17, PAPER);
      rect(c, 0.28, 0.64, 0.44, 0.13, PAPER); for (const x of [0.39, 0.50, 0.61]) line(c, x, 0.64, x, 0.77, 0.025, INK);
    } },
  ];

  // Handgezeichnete Pixelbilder für 10×10 (dort wären gerechnete Rundungen zu grob)
  const PX10 = {
    lachen: ['..######..', '.########.', '###.##.###', '###.##.###', '##########', '##########', '##.####.##', '###....###', '.########.', '..######..'],
    grinsen: ['..######..', '.########.', '###.##.###', '###.##.###', '##########', '##......##', '###....###', '####..####', '.########.', '..######..'],
    staunen: ['..######..', '.########.', '###.##.###', '###.##.###', '##########', '####..####', '###....###', '###....###', '.###..###.', '..######..'],
    traurig: ['..######..', '.########.', '###.##.###', '###.##.###', '##########', '##########', '###....###', '##.####.##', '.########.', '..######..'],
    neutral: ['..######..', '.########.', '###.##.###', '###.##.###', '##########', '##########', '##########', '###....###', '.########.', '..######..'],
    zwinkern: ['..######..', '.########.', '###.######', '###.##..##', '##########', '##########', '##.####.##', '###....###', '.########.', '..######..'],
    herz: ['.###..###.', '##########', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........'],
    stern: ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '..........'],
  };

  // Rendert ein Motiv auf n×n Felder (1 = gefüllt). Mehrfach überabgetastet, Schwelle 50 % Deckung.
  function bitmap(motif, n) {
    if (n === 10 && PX10[motif.id]) return PX10[motif.id].map(r => Array.from(r, ch => (ch === '#' ? 1 : 0)));
    const SS = 8, S = n * SS;
    const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.fillStyle = PAPER; c.fillRect(0, 0, S, S);
    c.save(); c.scale(S, S); motif.draw(c); c.restore();
    const d = c.getImageData(0, 0, S, S).data;
    const g = [];
    for (let r = 0; r < n; r++) {
      const row = [];
      for (let q = 0; q < n; q++) {
        let sum = 0;
        for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) sum += d[((r * SS + y) * S + q * SS + x) * 4];
        row.push(sum / (SS * SS * 255) < 0.5 ? 1 : 0);
      }
      g.push(row);
    }
    return g;
  }

  window.NonogramMotifs = { list: MOTIFS, bitmap };
})();
