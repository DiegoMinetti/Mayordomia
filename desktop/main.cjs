const { app, BrowserWindow, shell } = require('electron');
const origin = 'https://mayordomia.fewlines.com.ar';

function trusted(url) {
  return URL.canParse(url) && new URL(url).origin === origin;
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 850,
    title: 'Mayordomía',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webviewTag: false,
    },
  });
  const contents = window.webContents;
  contents.session.setPermissionRequestHandler((_contents, _permission, reply) => reply(false));
  contents.session.setPermissionCheckHandler(() => false);
  function restrictNavigation(event, url) {
    if (!trusted(event.url ?? url)) event.preventDefault();
  }
  contents.on('will-navigate', restrictNavigation);
  contents.on('will-redirect', restrictNavigation);
  contents.setWindowOpenHandler(({ url }) => {
    if (URL.canParse(url) && new URL(url).protocol === 'https:') void shell.openExternal(url);
    return { action: 'deny' };
  });
  contents.on('did-fail-load', (_event, code, _description, url, mainFrame) => {
    if (mainFrame && code !== -3 && trusted(url)) {
      const message = '<h1>Mayordomía</h1><p>No se pudo conectar. Revisá tu conexión y volvé a abrir la aplicación.</p>';
      void window.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(message));
    }
  });
  void window.loadURL(origin);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
