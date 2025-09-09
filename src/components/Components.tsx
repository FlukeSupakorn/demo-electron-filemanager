import React, { useState, useEffect, useCallback } from 'react';
import { 
  Folder, File, Home, Download, FileText, Monitor,
  Plus, Trash2, Edit2, Move, RefreshCw, Undo,
  Grid, List, Search, ChevronRight, ChevronDown,
  X, Check, AlertCircle, Info, FolderOpen
} from 'lucide-react';
import { useFileStore } from '../store/fileStore';
import { useUIStore } from '../store/uiStore';
import { cn, formatFileSize, formatDate } from '../lib/utils';
import { Button } from './ui/button';

// Helper to get appropriate icon for a folder/file
const getItemIcon = (item: any, size = 16) => {
  if (item.isDir) {
    const name = item.name.toLowerCase();
    if (name.includes('download')) return <Download className={`h-${size/4} w-${size/4} text-blue-500`} />;
    if (name.includes('document')) return <FileText className={`h-${size/4} w-${size/4} text-green-500`} />;
    if (name.includes('desktop')) return <Monitor className={`h-${size/4} w-${size/4} text-purple-500`} />;
    return <Folder className={`h-${size/4} w-${size/4} text-blue-500`} />;
  }
  return <File className={`h-${size/4} w-${size/4} text-gray-500`} />;
};

// Sidebar Component
export const Sidebar = () => {
  const { roots, currentPath, favorites, loadDirectory, setCurrentPath } = useFileStore();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [favoritesExpanded, setFavoritesExpanded] = useState(true);

  const toggleFolder = useCallback((path: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  }, []);

  const handleNavigation = useCallback(async (path: string) => {
    setCurrentPath(path);
    await loadDirectory(path);
  }, [setCurrentPath, loadDirectory]);

  return (
    <div className="w-64 bg-muted/50 border-r border-border flex flex-col">
      <div className="p-4">
        <h2 className="font-semibold text-sm text-muted-foreground mb-3">Navigation</h2>
        
        {/* Favorites Section */}
        <div className="mb-4">
          <button
            onClick={() => setFavoritesExpanded(!favoritesExpanded)}
            className="flex items-center gap-2 w-full text-left text-sm font-medium text-muted-foreground hover:text-foreground mb-2"
          >
            {favoritesExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            Favorites
          </button>
          
          {favoritesExpanded && (
            <div className="space-y-1">
              {favorites.map((path) => (
                <button
                  key={path}
                  onClick={() => handleNavigation(path)}
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm",
                    currentPath === path && "bg-accent"
                  )}
                >
                  {getItemIcon({ isDir: true, name: path }, 16)}
                  <span className="truncate">{path.split('/').pop() || path.split('\\').pop() || path}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Root Folders Section */}
        <div>
          <h3 className="font-medium text-sm text-muted-foreground mb-2">Root Folders</h3>
          <div className="space-y-1">
            {roots.map((path) => (
              <button
                key={path}
                onClick={() => handleNavigation(path)}
                className={cn(
                  "w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm",
                  currentPath === path && "bg-accent"
                )}
              >
                <FolderOpen className="h-4 w-4 text-orange-500" />
                <span className="truncate">{path.split('/').pop() || path.split('\\').pop() || path}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// TopBar Component
export const TopBar = () => {
  const { currentPath, loadDirectory, searchQuery, setSearchQuery } = useFileStore();
  const { openCreateDialog } = useUIStore();
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  const pathSegments = currentPath.split(/[/\\]/).filter(Boolean);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearchQuery);
  }, [localSearchQuery, setSearchQuery]);

  const handleBreadcrumbClick = useCallback(async (index: number) => {
    const newPath = pathSegments.slice(0, index + 1).join('/');
    await loadDirectory(newPath);
  }, [pathSegments, loadDirectory]);

  return (
    <div className="border-b border-border px-4 py-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => loadDirectory('/')}
            className="h-8 px-2"
          >
            <Home className="h-4 w-4" />
          </Button>
          
          {pathSegments.map((segment, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <button
                onClick={() => handleBreadcrumbClick(index)}
                className="hover:text-primary hover:underline"
              >
                {segment}
              </button>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search files..."
              value={localSearchQuery}
              onChange={(e) => setLocalSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-sm border rounded-md w-64 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </form>
          
          <Button
            onClick={openCreateDialog}
            size="sm"
            variant="outline"
          >
            <Plus className="h-4 w-4 mr-1" />
            New Folder
          </Button>
        </div>
      </div>
    </div>
  );
};

// Toolbar Component  
export const Toolbar = () => {
  const { selection, refreshCurrentDirectory, undoLastAction } = useFileStore();
  const { openMoveDialog, openRenameDialog, openDeleteDialog, viewMode, setViewMode } = useUIStore();

  const hasSelection = selection.size > 0;
  const hasOneSelection = selection.size === 1;

  return (
    <div className="border-b border-border px-4 py-2 flex items-center justify-between">
      <div className="flex items-center">
        <Button
          onClick={() => openMoveDialog()}
          disabled={!hasSelection}
          variant="ghost"
          size="sm"
        >
          <Move className="h-4 w-4 mr-1" />
          Move
        </Button>
        
        <Button
          onClick={() => {
            if (hasOneSelection) {
              const selectedPath = Array.from(selection)[0];
              openRenameDialog(selectedPath);
            }
          }}
          disabled={!hasOneSelection}
          variant="ghost"
          size="sm"
        >
          <Edit2 className="h-4 w-4 mr-1" />
          Rename
        </Button>
        
        <Button
          onClick={() => openDeleteDialog()}
          disabled={!hasSelection}
          variant="ghost"
          size="sm"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Delete
        </Button>

        <div className="w-px h-6 bg-border mx-2" />

        <Button
          onClick={refreshCurrentDirectory}
          variant="ghost"
          size="sm"
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh
        </Button>

        <Button
          onClick={undoLastAction}
          variant="ghost"
          size="sm"
        >
          <Undo className="h-4 w-4 mr-1" />
          Undo
        </Button>
      </div>

      <div className="flex items-center gap-1">
        <Button
          onClick={() => setViewMode('grid')}
          variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
          size="sm"
        >
          <Grid className="h-4 w-4" />
        </Button>
        
        <Button
          onClick={() => setViewMode('list')}
          variant={viewMode === 'list' ? 'secondary' : 'ghost'}
          size="sm"
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

// FileTable Component
export const FileTable = () => {
  const {
    items, selection, loading, error, searchQuery, sortBy, sortOrder,
    toggleSelection, selectAll, clearSelection, loadDirectory, setCurrentPath
  } = useFileStore();
  const { viewMode } = useUIStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete') {
        // Handle delete
      } else if (e.key === 'F2') {
        // Handle rename
      } else if (e.ctrlKey && e.key === 'a') {
        e.preventDefault();
        selectAll();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectAll]);

  const filteredItems = items.filter(item => 
    searchQuery === '' || item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedItems = [...filteredItems].sort((a, b) => {
    // Directories first
    if (a.isDir && !b.isDir) return -1;
    if (!a.isDir && b.isDir) return 1;

    let comparison = 0;
    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'size':
        comparison = a.size - b.size;
        break;
      case 'modified':
        comparison = new Date(a.modTime).getTime() - new Date(b.modTime).getTime();
        break;
      case 'type':
        comparison = (a.extension || '').localeCompare(b.extension || '');
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleItemClick = useCallback((item: any, e: React.MouseEvent) => {
    if (e.ctrlKey) {
      toggleSelection(item.path);
    } else {
      clearSelection();
      toggleSelection(item.path);
    }
  }, [toggleSelection, clearSelection]);

  const handleItemDoubleClick = useCallback(async (item: any) => {
    if (item.isDir) {
      setCurrentPath(item.path);
      await loadDirectory(item.path);
    }
  }, [setCurrentPath, loadDirectory]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-destructive">Error: {error}</div>
      </div>
    );
  }

  if (sortedItems.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">
          {searchQuery ? 'No files match your search' : 'This folder is empty'}
        </div>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="p-4 grid grid-cols-6 gap-4">
        {sortedItems.map((item) => (
          <div
            key={item.path}
            onClick={(e) => handleItemClick(item, e)}
            onDoubleClick={() => handleItemDoubleClick(item)}
            className={cn(
              "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-accent flex flex-col items-center gap-2",
              selection.has(item.path) && "bg-accent border-primary"
            )}
          >
            <input
              type="checkbox"
              checked={selection.has(item.path)}
              onChange={() => toggleSelection(item.path)}
              className="self-start"
              onClick={(e) => e.stopPropagation()}
            />
            {getItemIcon(item, 24)}
            <div className="text-center">
              <div className="text-sm font-medium truncate w-20" title={item.name}>
                {item.name}
              </div>
              {!item.isDir && (
                <div className="text-xs text-muted-foreground">
                  {formatFileSize(item.size)}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <table className="w-full">
      <thead>
        <tr className="border-b text-left text-sm text-muted-foreground">
          <th className="w-8 p-2">
            <input
              type="checkbox"
              checked={selection.size === sortedItems.length && sortedItems.length > 0}
              onChange={selection.size === sortedItems.length ? clearSelection : selectAll}
            />
          </th>
          <th className="p-2">Name</th>
          <th className="p-2">Size</th>
          <th className="p-2">Modified</th>
          <th className="p-2">Type</th>
        </tr>
      </thead>
      <tbody>
        {sortedItems.map((item) => (
          <tr
            key={item.path}
            onClick={(e) => handleItemClick(item, e)}
            onDoubleClick={() => handleItemDoubleClick(item)}
            className={cn(
              "border-b hover:bg-accent cursor-pointer",
              selection.has(item.path) && "bg-accent"
            )}
          >
            <td className="p-2">
              <input
                type="checkbox"
                checked={selection.has(item.path)}
                onChange={() => toggleSelection(item.path)}
                onClick={(e) => e.stopPropagation()}
              />
            </td>
            <td className="p-2">
              <div className="flex items-center gap-2">
                {getItemIcon(item, 16)}
                <span>{item.name}</span>
              </div>
            </td>
            <td className="p-2 text-sm text-muted-foreground">
              {item.isDir ? '—' : formatFileSize(item.size)}
            </td>
            <td className="p-2 text-sm text-muted-foreground">
              {formatDate(item.modTime)}
            </td>
            <td className="p-2 text-sm text-muted-foreground">
              {item.isDir ? 'Folder' : item.extension || 'File'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// RightDrawer Component
export const RightDrawer = () => {
  const { selection, items } = useFileStore();
  const { rightDrawerOpen } = useUIStore();

  if (!rightDrawerOpen) return null;

  const selectedItems = items.filter(item => selection.has(item.path));
  const singleItem = selectedItems.length === 1 ? selectedItems[0] : null;

  return (
    <div className="w-80 border-l border-border bg-muted/30 p-4">
      <div className="space-y-4">
        {singleItem ? (
          <>
            <div className="flex flex-col items-center p-4 bg-background rounded-lg">
              {getItemIcon(singleItem, 64)}
              <div className="mt-2 text-center">
                <div className="font-medium text-sm">{singleItem.name}</div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type:</span>
                <span>{singleItem.isDir ? 'Folder' : singleItem.extension || 'File'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size:</span>
                <span>{singleItem.isDir ? '—' : formatFileSize(singleItem.size)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Modified:</span>
                <span>{formatDate(singleItem.modTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Path:</span>
                <span className="truncate text-xs" title={singleItem.path}>
                  {singleItem.path}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <Info className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
            <div className="text-muted-foreground">
              {selection.size > 1 
                ? `${selection.size} items selected`
                : 'Select a file to view details'
              }
            </div>
          </div>
        )}

        <div className="mt-6 p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <div className="text-sm font-medium mb-1">AI Features</div>
            <div className="text-xs text-muted-foreground">
              Coming soon: Smart file organization, content analysis, and more.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// RootPicker Component
export const RootPicker = () => {
  const { favorites, setRoots } = useFileStore();
  const { closeRootPicker } = useUIStore();
  const [selectedRoots, setSelectedRoots] = useState<Set<string>>(new Set());

  const handleRootToggle = (path: string) => {
    setSelectedRoots(prev => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  };

  const handleConfirm = () => {
    if (selectedRoots.size > 0) {
      setRoots(Array.from(selectedRoots));
      closeRootPicker();
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <div className="w-96 p-6 border rounded-lg bg-card">
        <h2 className="text-lg font-semibold mb-4">Choose Accessible Folders</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Select which folders this file manager can access for security.
        </p>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {favorites.map((path) => (
            <label
              key={path}
              className="flex items-center gap-3 p-3 border rounded hover:bg-accent cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedRoots.has(path)}
                onChange={() => handleRootToggle(path)}
              />
              {getItemIcon({ isDir: true, name: path }, 16)}
              <span className="flex-1 text-sm truncate">{path}</span>
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            onClick={handleConfirm}
            disabled={selectedRoots.size === 0}
          >
            <Check className="h-4 w-4 mr-1" />
            Confirm Selection
          </Button>
        </div>
      </div>
    </div>
  );
};