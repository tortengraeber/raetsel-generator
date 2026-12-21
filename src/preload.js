const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  savePDF: (pdfBuffer, name, lang) => ipcRenderer.invoke('save-pdf', pdfBuffer, name, lang),
});
