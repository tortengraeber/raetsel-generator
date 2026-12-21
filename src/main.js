const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

app.setName('Rätsel Generator'); // nur Anzeigename im Menü; Build-Konfiguration bleibt wie in 1.4.2

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 960,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    vibrancy: 'sidebar',
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ── IPC: Generate & Save PDF ──────────────────────────────────────────────────
ipcMain.handle('save-pdf', async (event, pdfBuffer, suggestedName, lang) => {
  const en = lang === 'en';
  const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
    title: en ? 'Save PDF' : 'PDF speichern',
    defaultPath: path.join(app.getPath('downloads'), suggestedName),
    filters: [{ name: en ? 'PDF Document' : 'PDF Dokument', extensions: ['pdf'] }],
  });

  if (canceled || !filePath) return { success: false, canceled: true };

  try {
    fs.writeFileSync(filePath, Buffer.from(pdfBuffer));
  } catch (err) {
    return { success: false, error: err.message };
  }

  // Finder öffnen ist nur Komfort: ein Fehler hier darf den erfolgreichen Export nicht als Fehler melden
  try {
    shell.showItemInFinder(filePath);
  } catch (err) {
    console.error('showItemInFinder fehlgeschlagen:', err);
  }
  return { success: true, filePath };
});
