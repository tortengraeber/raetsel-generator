// i18n.js – Texte der Oberfläche (immer Deutsch) sowie Überschriften/PDF-Texte der Wortsuche in Deutsch oder Englisch

(function () {
  const STRINGS = {
    de: {
      'app.title': 'Rätsel Generator',
      'mode.sudoku': 'Sudoku',
      'mode.wordsearch': 'Wortsuche',
      'mode.nonogram': 'Nonogramm',
      'mode.pyramid': 'Zahlenpyramide',
      'label.mode': 'Rätselart',
      'sub.sudoku': 'SUDOKU',
      'sub.wordsearch': 'WORTSUCHE',
      'sub.nonogram': 'NONOGRAMM',
      'sub.pyramid': 'ZAHLENPYRAMIDE',

      'label.difficulty': 'Schwierigkeit',
      'label.theme': 'Thema',
      'label.count': 'Anzahl Rätsel',
      'label.nonostyle': 'Motiv',
      'nonostyle.motif': 'Smileys (zufällig)',
      'nonostyle.random': 'Zufallsmuster (schwerer)',
      'label.wordlang': 'Sprache der Wörter',
      'wlang.de': 'Deutsch',
      'wlang.en': 'Englisch',
      'diff.supereasy': 'Super Einfach',
      'diff.easy': 'Einfach',
      'diff.medium': 'Mittel',
      'diff.hard': 'Schwer',
      'diff.expert': 'Experte',
      'diff.superhard': 'Super Schwer',
      'level': 'Stufe {n}',
      'level.info': '{s} × {s} Felder · {w} Wörter · {d}',
      'level.info.nono': '{s} × {s} Felder',
      'level.info.pyramid': '{r} Reihen · {b} Steine',
      'dirs.2': 'waagerecht und senkrecht',
      'dirs.3': 'waagerecht, senkrecht, diagonal',
      'dirs.4': 'vorwärts, auch diagonal',
      'dirs.6': 'auch rückwärts',
      'dirs.8': 'alle 8 Richtungen',

      'theme.tiere': 'Tiere',
      'theme.natur': 'Natur',
      'theme.essen': 'Essen',
      'theme.berufe': 'Berufe',
      'theme.sport': 'Sport',
      'group.classic': 'Klassiker',
      'group.more': 'Alltag und Freizeit',
      'theme.gemischt': 'Gemischt',
      'theme.haushalt': 'Haushalt',
      'theme.reisen': 'Reisen',
      'theme.musik': 'Musik',
      'theme.koerper': 'Körper',
      'theme.kleidung': 'Kleidung',
      'theme.verkehr': 'Verkehr',
      'theme.garten': 'Garten',
      'theme.schule': 'Schule',
      'theme.weltraum': 'Weltraum',
      'theme.feste': 'Feste',
      'theme.custom': 'Eigene Wörter',
      'custom.placeholder': 'Ein Wort pro Zeile oder mit Komma getrennt',
      'custom.hint': 'Umlaute sind erlaubt, ß wird zu SS. Das Gitter wächst automatisch mit, bis alle Wörter passen.',

      'btn.generate': 'Rätsel generieren',
      'btn.export': 'Als PDF exportieren',
      'view.puzzle': 'Rätsel',
      'view.solution': 'Lösungen',
      'card.puzzle': 'Rätsel',
      'card.solution': 'Lösung',

      'empty.title': 'Willkommen!',
      'empty.text': 'Wähle eine Schwierigkeit und klicke auf <strong>Rätsel generieren</strong>, um loszulegen.',

      'stats.empty.sudoku': 'Noch keine Rätsel generiert.<br>Wähle eine Schwierigkeit,<br>dann klicke auf <strong>Generieren</strong>.',
      'stats.empty.wordsearch': 'Noch keine Wortsuche generiert.<br>Wähle Schwierigkeit und Thema,<br>dann klicke auf <strong>Generieren</strong>.',
      'stats.empty.nonogram': 'Noch kein Nonogramm generiert.<br>Wähle eine Schwierigkeit,<br>dann klicke auf <strong>Generieren</strong>.',
      'stats.nonogram': '<strong>{n}</strong> Rätsel generiert<br>Schwierigkeit: <strong>{d}</strong><br>Gitter: <strong>{s} × {s}</strong>, eindeutig lösbar',
      'stats.empty.pyramid': 'Noch keine Zahlenpyramide generiert.<br>Wähle eine Schwierigkeit,<br>dann klicke auf <strong>Generieren</strong>.',
      'stats.pyramid': '<strong>{n}</strong> Rätsel generiert<br>Schwierigkeit: <strong>{d}</strong><br>Pyramiden mit <strong>{r}</strong> Reihen, eindeutig lösbar',
      'stats.sudoku': '<strong>{n}</strong> Rätsel generiert<br>Schwierigkeit: <strong>{d}</strong><br>Vorgegebene Zahlen: <strong>~{c}</strong> pro Rätsel',
      'stats.wordsearch': '<strong>{n}</strong> Rätsel generiert<br>Thema: <strong>{theme}</strong><br>Gitter: <strong>{s} × {s}</strong>, {w} Wörter{skipped}',
      'stats.skipped': '<br>Nicht platziert: <strong>{list}</strong>',

      'status.ready': 'Bereit',
      'status.ready.n': '{n} Rätsel bereit',
      'status.generating': 'Generiere Rätsel …',
      'status.generating.ws': 'Generiere Wortsuche …',
      'status.generating.no': 'Generiere Nonogramm …',
      'status.generating.pyr': 'Generiere Zahlenpyramiden …',
      'status.pdf.working': 'Erstelle PDF …',
      'status.pdf.done': 'PDF exportiert',
      'status.error': 'Fehler',

      'toast.generated': '{n} Rätsel generiert!',
      'toast.skipped': '{n} Wort/Wörter passten nicht ins Gitter.',
      'toast.nowords': 'Bitte mindestens ein Wort eingeben.',
      'toast.pdf.saved': 'PDF gespeichert! Öffne Finder …',
      'toast.pdf.cancel': 'Export abgebrochen.',
      'toast.pdf.fail': 'Export fehlgeschlagen: {e}',
      'toast.pdf.err': 'Fehler beim PDF-Export: {e}',
      'toast.gen.err': 'Fehler beim Generieren: {e}',
      'err.unknown': 'unbekannter Fehler',
      'err.nowords': 'Keine passenden Wörter gefunden.',

      // PDF (ohne Sonderzeichen außer Umlauten, damit jsPDF-Standardschriften sie darstellen)
      'pdf.su.header': 'Sudoku  –  {label}   Stufe {lv}',
      'pdf.su.solheader': 'Sudoku  –  Loesungen   ({label}  Stufe {lv})',
      'pdf.su.tip': 'Tipp: Beginne mit Zeilen, Spalten oder Bloecken, die bereits viele Zahlen enthalten.',
      'pdf.su.legend': 'Rot = eingetragene Loesungsziffern   |   Schwarz = vorgegebene Zahlen',
      'pdf.su.puzzle': 'Rätsel {n}',
      'pdf.su.solution': 'Lösung {n}',
      'pdf.su.footer': 'Seite 1 - Raetsel',
      'pdf.su.solfooter': 'Seite 2 - Loesungen',

      'pdf.ws.header': 'Wortsuche  -  {theme}   {label}',
      'pdf.ws.hint': 'Finde alle Woerter im Gitter und streiche sie durch. Sie koennen in jede Richtung laufen.',
      'pdf.ws.puzzle': 'Raetsel {n}',
      'pdf.ws.words': 'Gesuchte Woerter',
      'pdf.ws.footer': 'Seite {i} - Raetsel {i} von {n}',
      'pdf.ws.solheader': 'Wortsuche  -  Loesungen   ({label})',
      'pdf.ws.legend': 'Rot markiert = gesuchte Woerter',
      'pdf.ws.solution': 'Loesung {n}',
      'pdf.ws.solfooter': 'Loesungen - Seite {i} von {n}',

      'pdf.no.header': 'Nonogramm  -  {label}',
      'pdf.no.hint': 'Die Zahlen nennen, wie viele Felder in einer Reihe nacheinander ausgemalt werden. Zwischen zwei Gruppen bleibt mindestens ein Feld leer.',
      'pdf.no.puzzle': 'Raetsel {n}',
      'pdf.no.footer': 'Seite {i} - Raetsel',
      'pdf.no.solheader': 'Nonogramm  -  Loesung   ({label})',
      'pdf.no.legend': 'Schwarz = ausgemalte Felder',
      'pdf.no.solution': 'Loesung {n}',
      'pdf.no.solfooter': 'Seite {i} - Loesung',

      'pdf.pyr.header': 'Zahlenpyramide  -  {label}',
      'pdf.pyr.hint': 'Jeder Stein ist die Summe der beiden Steine direkt darunter. Trage die fehlenden Zahlen ein.',
      'pdf.pyr.puzzle': 'Raetsel {n}',
      'pdf.pyr.footer': 'Seite 1 - Raetsel',
      'pdf.pyr.solheader': 'Zahlenpyramide  -  Loesungen   ({label})',
      'pdf.pyr.legend': 'Rot = eingetragene Loesungszahlen   |   Schwarz = vorgegebene Zahlen',
      'pdf.pyr.solution': 'Loesung {n}',
      'pdf.pyr.solfooter': 'Seite 2 - Loesungen',

      'dialog.save': 'PDF speichern',
    },

    // Englisch: nur die Texte, die zu einem englischen Wortsuchrätsel gehören (Überschriften, PDF)
    en: {
      'diff.supereasy': 'Very Easy',
      'diff.easy': 'Easy',
      'diff.medium': 'Medium',
      'diff.hard': 'Hard',
      'diff.expert': 'Expert',
      'diff.superhard': 'Very Hard',
      'level': 'Level {n}',
      'theme.tiere': 'Animals',
      'theme.natur': 'Nature',
      'theme.essen': 'Food',
      'theme.berufe': 'Jobs',
      'theme.sport': 'Sports',
      'theme.gemischt': 'Mixed',
      'theme.haushalt': 'Household',
      'theme.reisen': 'Travel',
      'theme.musik': 'Music',
      'theme.koerper': 'Body',
      'theme.kleidung': 'Clothing',
      'theme.verkehr': 'Vehicles',
      'theme.garten': 'Garden',
      'theme.schule': 'School',
      'theme.weltraum': 'Space',
      'theme.feste': 'Holidays',
      'theme.custom': 'Custom words',
      'card.puzzle': 'Puzzle',
      'card.solution': 'Solution',
      'pdf.ws.header': 'Word Search  -  {theme}   {label}',
      'pdf.ws.hint': 'Find all the words in the grid and cross them out. They can run in any direction.',
      'pdf.ws.puzzle': 'Puzzle {n}',
      'pdf.ws.words': 'Words to find',
      'pdf.ws.footer': 'Page {i} - Puzzle {i} of {n}',
      'pdf.ws.solheader': 'Word Search  -  Solutions   ({label})',
      'pdf.ws.legend': 'Highlighted in red = words to find',
      'pdf.ws.solution': 'Solution {n}',
      'pdf.ws.solfooter': 'Solutions - Page {i} of {n}',
    },
  };

  const UI_LANG = 'de'; // Die Oberfläche bleibt Deutsch

  function t(key, vars, forLang) {
    const table = STRINGS[forLang || UI_LANG] || STRINGS.de;
    let s = table[key];
    if (s === undefined) s = STRINGS.de[key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }

  // Alle Elemente mit data-i18n / data-i18n-html / data-i18n-ph neu beschriften
  function apply() {
    document.documentElement.lang = UI_LANG;
    document.title = t('app.title');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.dataset.i18n, { n: el.dataset.n });
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
      el.label = t(el.dataset.i18nLabel);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPh);
    });
  }

  window.I18N = {
    t,
    apply,
    lang: UI_LANG,
  };
})();
