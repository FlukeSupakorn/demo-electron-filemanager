/// <reference types="vite/client" />

interface Window {
  electronAPI: {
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
}