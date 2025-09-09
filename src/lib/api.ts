const API_URL = window.electronAPI.getApiUrl()

export interface FileInfo {
  name: string
  path: string
  isDir: boolean
  size: number
  modTime: string
  extension?: string
  permissions: string
}

export interface FileListResponse {
  path: string
  files: FileInfo[]
}

export interface ActivityLog {
  id: number
  action: string
  path: string
  timestamp: string
  metadata?: Record<string, any>
}

export interface UserPreferences {
  viewMode: 'list' | 'grid'
  showHiddenFiles: boolean
  sortBy: 'name' | 'size' | 'date'
  sortOrder: 'asc' | 'desc'
  theme: 'light' | 'dark'
}

class FileManagerAPI {
  private async request(endpoint: string, options?: RequestInit) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || error.error || 'Request failed')
    }

    return response.json()
  }

  // File operations
  async listFiles(path?: string): Promise<FileListResponse> {
    const params = path ? `?path=${encodeURIComponent(path)}` : ''
    return this.request(`/files${params}`)
  }

  async createFolder(path: string) {
    return this.request('/files/create-folder', {
      method: 'POST',
      body: JSON.stringify({ path }),
    })
  }

  async copyFile(source: string, destination: string) {
    return this.request('/files/copy', {
      method: 'POST',
      body: JSON.stringify({ source, destination }),
    })
  }

  async moveFile(source: string, destination: string) {
    return this.request('/files/move', {
      method: 'POST',
      body: JSON.stringify({ source, destination }),
    })
  }

  async deleteFile(path: string) {
    return this.request(`/files/delete?path=${encodeURIComponent(path)}`, {
      method: 'DELETE',
    })
  }

  async renameFile(path: string, newName: string) {
    return this.request('/files/rename', {
      method: 'PUT',
      body: JSON.stringify({ path, newName }),
    })
  }

  async moveToTrash(path: string) {
    return this.request('/files/trash', {
      method: 'POST',
      body: JSON.stringify({ path }),
    })
  }

  async restoreFromTrash(trashPath: string, originalPath: string) {
    return this.request('/files/restore', {
      method: 'POST',
      body: JSON.stringify({ trashPath, originalPath }),
    })
  }

  async searchFiles(path: string, query: string, maxDepth = 5) {
    const params = new URLSearchParams({
      path,
      query,
      maxDepth: maxDepth.toString(),
    })
    return this.request(`/files/search?${params}`)
  }

  // Settings
  async getSettings(): Promise<UserPreferences> {
    return this.request('/settings')
  }

  async updateSettings(settings: UserPreferences) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    })
  }

  // Activity logs
  async getActivityLogs(limit = 50, offset = 0) {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    })
    return this.request(`/logs?${params}`)
  }
}

export const api = new FileManagerAPI()