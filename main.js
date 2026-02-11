const { app, BrowserWindow, ipcMain, Menu, dialog, screen } = require('electron');
const path = require('path');

let mainWindow;
let savedBounds = null;   // remembers position before mini mode
const COLLAPSED_HEIGHT = 220;
const EXPANDED_HEIGHT = 520;
const MINI_WIDTH = 260;
const MINI_HEIGHT = 68;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: COLLAPSED_HEIGHT,
    frame: false,
    transparent: true,
    hasShadow: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // Keep window on top even when losing focus
  mainWindow.setAlwaysOnTop(true, 'floating');
  mainWindow.setVisibleOnAllWorkspaces(true);
}

// Handle window resize requests from renderer
ipcMain.on('resize-window', (event, expanded, dims) => {
  if (mainWindow) {
    if (dims) {
      const height = expanded ? dims.expanded : dims.collapsed;
      mainWindow.setSize(dims.width, height, true);
    } else {
      const height = expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;
      mainWindow.setSize(400, height, true);
    }
  }
});

// Mini mode – shrink & move to top-right corner
ipcMain.on('enter-mini-mode', () => {
  if (!mainWindow) return;
  savedBounds = mainWindow.getBounds();
  const display = screen.getDisplayNearestPoint({
    x: savedBounds.x,
    y: savedBounds.y
  });
  const { width: screenW } = display.workArea;
  const x = display.workArea.x + screenW - MINI_WIDTH - 16;
  const y = display.workArea.y + 16;
  mainWindow.setBounds({ x, y, width: MINI_WIDTH, height: MINI_HEIGHT }, true);
});

// Full mode – restore to previous position & size
ipcMain.on('exit-mini-mode', (event, expanded, dims) => {
  if (!mainWindow) return;
  const w = dims ? dims.width : 400;
  const h = expanded
    ? (dims ? dims.expanded : EXPANDED_HEIGHT)
    : (dims ? dims.collapsed : COLLAPSED_HEIGHT);
  if (savedBounds) {
    mainWindow.setBounds({ x: savedBounds.x, y: savedBounds.y, width: w, height: h }, true);
    savedBounds = null;
  } else {
    mainWindow.setSize(w, h, true);
  }
});

// Set window opacity
ipcMain.on('set-opacity', (event, opacity) => {
  if (!mainWindow) return;
  mainWindow.setOpacity(opacity);
});

// Set window size preset
ipcMain.on('set-window-size', (event, dims, expanded) => {
  if (!mainWindow) return;
  const height = expanded ? dims.expanded : dims.collapsed;
  mainWindow.setSize(dims.width, height, true);
});

// Toggle always-on-top from renderer
ipcMain.on('set-always-on-top', (event, enabled) => {
  if (!mainWindow) return;
  mainWindow.setAlwaysOnTop(enabled, enabled ? 'floating' : 'normal');
});

// Toggle launch on system startup
ipcMain.on('set-launch-on-startup', (event, enabled) => {
  app.setLoginItemSettings({
    openAtLogin: enabled
  });
});

// Handle right-click context menu
ipcMain.on('show-context-menu', (event) => {
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '⚙️  Settings',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.send('toggle-settings');
        }
      }
    },
    { type: 'separator' },
    {
      label: 'ℹ️  About',
      click: () => {
        dialog.showMessageBox(mainWindow, {
          type: 'info',
          title: 'About FocusTimer',
          message: 'FocusTimer',
          detail: 'made by yousuf for people with adhd 😊\n\na simple, always-on-top focus timer to help you stay on task.',
          buttons: ['OK']
        });
      }
    },
    { type: 'separator' },
    {
      label: '🚪  Quit',
      click: () => {
        app.quit();
      }
    }
  ]);

  contextMenu.popup({ window: mainWindow });
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
