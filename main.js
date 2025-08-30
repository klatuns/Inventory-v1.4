const electron = require("electron");
if (!electron.app || !electron.BrowserWindow) {
    console.error("Electron's app or BrowserWindow is not defined.");
    process.exit(1);
}

const { app, BrowserWindow } = electron;
const server = require("./app");
const path = require('path');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        icon: __dirname + "inventory.ico",
        webPreferences: {
            nodeIntegration: true,
            nativeWindowOpen: true,
        },
    });

    mainWindow.loadURL("http://localhost:1234");
    mainWindow.on("closed", function() {
        mainWindow = null;
    });

    mainWindow.on("resize", function(e) {
        // Handle resize event
    });
    // Handle page load failure
    const handleLoadFailure = () => {
        mainWindow.loadFile(path.join(__dirname, 'error.html'));
        mainWindow.webContents.removeListener('did-fail-load', handleLoadFailure);
    };

    mainWindow.webContents.on('did-fail-load', handleLoadFailure);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.on("ready", createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});