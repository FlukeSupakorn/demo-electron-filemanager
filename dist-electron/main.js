"use strict";
const electron = require("electron");
const child_process = require("child_process");
const path = require("path");
const url = require("url");
var _documentCurrentScript = typeof document !== "undefined" ? document.currentScript : null;
const __dirname$1 = path.dirname(url.fileURLToPath(typeof document === "undefined" ? require("url").pathToFileURL(__filename).href : _documentCurrentScript && _documentCurrentScript.tagName.toUpperCase() === "SCRIPT" && _documentCurrentScript.src || new URL("main.js", document.baseURI).href));
let mainWindow = null;
let backendProcess = null;
function startBackend() {
  var _a, _b;
  const backendPath = electron.app.isPackaged ? path.join(process.resourcesPath, "backend", "filemanager") : path.join(__dirname$1, "..", "backend");
  const backendExecutable = electron.app.isPackaged ? backendPath : "go";
  const backendArgs = electron.app.isPackaged ? [] : ["run", "main.go"];
  backendProcess = child_process.spawn(backendExecutable, backendArgs, {
    cwd: electron.app.isPackaged ? void 0 : path.join(__dirname$1, "..", "backend"),
    env: { ...process.env }
  });
  (_a = backendProcess.stdout) == null ? void 0 : _a.on("data", (data) => {
    console.log(`Backend: ${data}`);
  });
  (_b = backendProcess.stderr) == null ? void 0 : _b.on("data", (data) => {
    console.error(`Backend Error: ${data}`);
  });
  backendProcess.on("close", (code) => {
    console.log(`Backend process exited with code ${code}`);
    backendProcess = null;
  });
}
function stopBackend() {
  if (backendProcess) {
    backendProcess.kill("SIGTERM");
    backendProcess = null;
  }
}
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname$1, "..", "public", "icon.png"),
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: "#2f3241",
      symbolColor: "#74b1be"
    }
  });
  if (electron.app.isPackaged) {
    mainWindow.loadFile(path.join(__dirname$1, "..", "dist", "index.html"));
  } else {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
electron.app.whenReady().then(() => {
  startBackend();
  setTimeout(() => {
    createWindow();
  }, 2e3);
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
electron.app.on("before-quit", () => {
  stopBackend();
});
electron.ipcMain.handle("dialog:openDirectory", async () => {
  const result = await electron.dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"]
  });
  if (!result.canceled) {
    return result.filePaths[0];
  }
  return null;
});
electron.ipcMain.handle("dialog:openFile", async () => {
  const result = await electron.dialog.showOpenDialog(mainWindow, {
    properties: ["openFile", "multiSelections"]
  });
  if (!result.canceled) {
    return result.filePaths;
  }
  return [];
});
electron.ipcMain.handle("shell:openPath", async (_, path2) => {
  return electron.shell.openPath(path2);
});
electron.ipcMain.handle("shell:showItemInFolder", async (_, path2) => {
  electron.shell.showItemInFolder(path2);
});
electron.ipcMain.handle("shell:moveToTrash", async (_, path2) => {
  return electron.shell.trashItem(path2);
});
electron.ipcMain.handle("window:minimize", () => {
  mainWindow == null ? void 0 : mainWindow.minimize();
});
electron.ipcMain.handle("window:maximize", () => {
  if (mainWindow == null ? void 0 : mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow == null ? void 0 : mainWindow.maximize();
  }
});
electron.ipcMain.handle("window:close", () => {
  mainWindow == null ? void 0 : mainWindow.close();
});
