import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Dialog methods
  openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  
  // Shell methods
  openPath: (path: string) => ipcRenderer.invoke('shell:openPath', path),
  showItemInFolder: (path: string) => ipcRenderer.invoke('shell:showItemInFolder', path),
  moveToTrash: (path: string) => ipcRenderer.invoke('shell:moveToTrash', path),
  
  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  
  // Backend API base URL
  getApiUrl: () => 'http://localhost:8080/api',
  
  // Platform info
  platform: process.platform,
})

// Type definitions for TypeScript
export interface IElectronAPI {
  openDirectory: () => Promise<string | null>
  openFile: () => Promise<string[]>
  openPath: (path: string) => Promise<string>
  showItemInFolder: (path: string) => Promise<void>
  moveToTrash: (path: string) => Promise<void>
  minimizeWindow: () => Promise<void>
  maximizeWindow: () => Promise<void>
  closeWindow: () => Promise<void>
  getApiUrl: () => string
  platform: NodeJS.Platform
}

declare global {
  interface Window {
    electronAPI: IElectronAPI
  }
}