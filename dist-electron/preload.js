"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  // Dialog methods
  openDirectory: () => electron.ipcRenderer.invoke("dialog:openDirectory"),
  openFile: () => electron.ipcRenderer.invoke("dialog:openFile"),
  // Shell methods
  openPath: (path) => electron.ipcRenderer.invoke("shell:openPath", path),
  showItemInFolder: (path) => electron.ipcRenderer.invoke("shell:showItemInFolder", path),
  moveToTrash: (path) => electron.ipcRenderer.invoke("shell:moveToTrash", path),
  // Window controls
  minimizeWindow: () => electron.ipcRenderer.invoke("window:minimize"),
  maximizeWindow: () => electron.ipcRenderer.invoke("window:maximize"),
  closeWindow: () => electron.ipcRenderer.invoke("window:close"),
  // Backend API base URL
  getApiUrl: () => "http://localhost:8080/api",
  // Platform info
  platform: process.platform
});
