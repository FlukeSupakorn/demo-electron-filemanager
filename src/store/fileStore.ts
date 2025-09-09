import { create } from 'zustand';
import { FileInfo } from '@/lib/api';
import { api } from '@/lib/api';

interface FileItem {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  modTime: string;
  extension?: string;
  permissions: string;
}

interface ActionLog {
  id: number;
  action: string;
  path: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

interface FileState {
  roots: string[];
  currentPath: string;
  items: FileItem[];
  selection: Set<string>;
  logs: ActionLog[];
  favorites: string[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  sortBy: 'name' | 'size' | 'modified' | 'type';
  sortOrder: 'asc' | 'desc';

  // Actions
  setRoots: (roots: string[]) => void;
  setCurrentPath: (path: string) => void;
  loadDirectory: (path: string) => Promise<void>;
  selectItem: (path: string) => void;
  deselectItem: (path: string) => void;
  toggleSelection: (path: string) => void;
  clearSelection: () => void;
  selectAll: () => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: 'name' | 'size' | 'modified' | 'type') => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  loadFavorites: () => Promise<void>;
  loadRecentLogs: (limit?: number) => Promise<void>;
  refreshCurrentDirectory: () => Promise<void>;
  
  // Additional operations
  createFolder: (name: string) => Promise<void>;
  renameItem: (oldPath: string, newName: string) => Promise<void>;
  deleteItems: (paths: string[]) => Promise<void>;
  moveItems: (paths: string[], destination: string) => Promise<void>;
  undoLastAction: () => Promise<void>;
}

// Convert FileInfo to FileItem
const convertFileInfo = (info: FileInfo): FileItem => ({
  name: info.name,
  path: info.path,
  isDir: info.isDir,
  size: info.size,
  modTime: info.modTime,
  extension: info.extension,
  permissions: info.permissions,
});

export const useFileStore = create<FileState>((set, get) => ({
  roots: [],
  currentPath: '',
  items: [],
  selection: new Set(),
  logs: [],
  favorites: [],
  loading: false,
  error: null,
  searchQuery: '',
  sortBy: 'name',
  sortOrder: 'asc',

  setRoots: (roots) => {
    set({ roots });
    // Store roots in localStorage for persistence
    localStorage.setItem('filemanager-roots', JSON.stringify(roots));
  },

  setCurrentPath: (path) => {
    set({ currentPath: path, selection: new Set() });
  },

  loadDirectory: async (path) => {
    set({ loading: true, error: null });
    try {
      const response = await api.listFiles(path);
      const items = response.files.map(convertFileInfo);
      set({ 
        items, 
        currentPath: response.path, 
        loading: false,
        selection: new Set()
      });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load directory',
        loading: false 
      });
    }
  },

  selectItem: (path) => {
    set((state) => ({
      selection: new Set([...state.selection, path])
    }));
  },

  deselectItem: (path) => {
    set((state) => {
      const newSelection = new Set(state.selection);
      newSelection.delete(path);
      return { selection: newSelection };
    });
  },

  toggleSelection: (path) => {
    const state = get();
    if (state.selection.has(path)) {
      state.deselectItem(path);
    } else {
      state.selectItem(path);
    }
  },

  clearSelection: () => {
    set({ selection: new Set() });
  },

  selectAll: () => {
    set((state) => ({
      selection: new Set(state.items.map(item => item.path))
    }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSortBy: (sortBy) => {
    set({ sortBy });
  },

  setSortOrder: (order) => {
    set({ sortOrder: order });
  },

  loadFavorites: async () => {
    try {
      // Load common favorites - this would be configurable in a real app
      const favorites = [
        window.electronAPI.platform === 'win32' ? 'C:\\Users\\%USERNAME%\\Downloads' : '/home',
        window.electronAPI.platform === 'win32' ? 'C:\\Users\\%USERNAME%\\Documents' : '/home/Documents',
        window.electronAPI.platform === 'win32' ? 'C:\\Users\\%USERNAME%\\Desktop' : '/home/Desktop',
      ];
      set({ favorites });
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  },

  loadRecentLogs: async (limit = 100) => {
    try {
      const response = await api.getActivityLogs(limit, 0);
      set({ logs: response.logs });
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  },

  refreshCurrentDirectory: async () => {
    const { currentPath } = get();
    if (currentPath) {
      await get().loadDirectory(currentPath);
    }
  },

  createFolder: async (name: string) => {
    const { currentPath } = get();
    const folderPath = `${currentPath}/${name}`;
    
    set({ loading: true, error: null });
    try {
      await api.createFolder(folderPath);
      await get().refreshCurrentDirectory();
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create folder',
        loading: false 
      });
    }
  },

  renameItem: async (oldPath: string, newName: string) => {
    set({ loading: true, error: null });
    try {
      await api.renameFile(oldPath, newName);
      await get().refreshCurrentDirectory();
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to rename item',
        loading: false 
      });
    }
  },

  deleteItems: async (paths: string[]) => {
    set({ loading: true, error: null });
    try {
      for (const path of paths) {
        await api.moveToTrash(path);
      }
      await get().refreshCurrentDirectory();
      set({ loading: false, selection: new Set() });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete items',
        loading: false 
      });
    }
  },

  moveItems: async (paths: string[], destination: string) => {
    set({ loading: true, error: null });
    try {
      for (const path of paths) {
        const fileName = path.split('/').pop() || path.split('\\').pop() || '';
        const newPath = `${destination}/${fileName}`;
        await api.moveFile(path, newPath);
      }
      await get().refreshCurrentDirectory();
      set({ loading: false, selection: new Set() });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to move items',
        loading: false 
      });
    }
  },

  undoLastAction: async () => {
    // This would require more sophisticated undo tracking in the backend
    console.log('Undo not yet implemented');
  },
}));