const { app, BrowserWindow, ipcMain, Menu, dialog, screen } = require('electron');
const path = require('path');

let mainWindow;
let settingsWindow = null;
let currentTheme = 'yellow';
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
ipcMain.on('resize-window', (event, expanded) => {
  if (mainWindow) {
    const height = expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;
    mainWindow.setSize(400, height, true);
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
ipcMain.on('exit-mini-mode', (event, expanded) => {
  if (!mainWindow) return;
  const height = expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;
  if (savedBounds) {
    mainWindow.setBounds({ x: savedBounds.x, y: savedBounds.y, width: 400, height }, true);
    savedBounds = null;
  } else {
    mainWindow.setSize(400, height, true);
  }
});

// Open settings window
function openSettings() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 380,
    height: 420,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: 'Settings',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  settingsWindow.loadFile('settings.html');

  // Send the current theme once the window is ready
  settingsWindow.webContents.on('did-finish-load', () => {
    settingsWindow.webContents.send('current-theme', currentTheme);
  });

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

// Handle theme changes from settings window
ipcMain.on('theme-changed', (event, theme) => {
  currentTheme = theme;
  // Forward to the main timer window
  if (mainWindow) {
    mainWindow.webContents.send('apply-theme', theme);
  }
});

// Handle right-click context menu
ipcMain.on('show-context-menu', (event) => {
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '⚙️  Settings',
      click: () => {
        openSettings();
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
