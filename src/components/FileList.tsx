import { useEffect } from 'react'
import { useFileStore } from '@/store/fileStore'
import { useSettingsStore } from '@/store/settingsStore'
import { FileTable } from '@/components/FileTable'
import { FileGrid } from '@/components/FileGrid'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/ui/context-menu'
import { useToast } from '@/components/ui/use-toast'
import { Copy, Scissors, Clipboard, Trash2, Edit3, FolderPlus } from 'lucide-react'

export function FileList() {
  const { 
    files, 
    loading, 
    error, 
    selectedFiles,
    copyFiles,
    cutFiles,
    paste,
    moveToTrash,
    clearSelection,
    loadFiles
  } = useFileStore()
  
  const { viewMode, showHiddenFiles, sortBy, sortOrder } = useSettingsStore()
  const { toast } = useToast()

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      })
    }
  }, [error, toast])

  // Filter and sort files
  const displayFiles = files
    .filter(file => showHiddenFiles || !file.name.startsWith('.'))
    .sort((a, b) => {
      // Directories first
      if (a.isDir && !b.isDir) return -1
      if (!a.isDir && b.isDir) return 1

      // Then sort by selected criteria
      let result = 0
      switch (sortBy) {
        case 'name':
          result = a.name.localeCompare(b.name)
          break
        case 'size':
          result = a.size - b.size
          break
        case 'date':
          result = new Date(a.modTime).getTime() - new Date(b.modTime).getTime()
          break
      }

      return sortOrder === 'asc' ? result : -result
    })

  const handleContextMenu = (e: React.MouseEvent) => {
    // If right-clicking on empty space, clear selection
    const target = e.target as HTMLElement
    if (!target.closest('[data-file-item]')) {
      clearSelection()
    }
  }

  const handleCopy = () => {
    copyFiles()
    toast({
      title: 'Copied',
      description: `${selectedFiles.size} item(s) copied to clipboard`,
    })
  }

  const handleCut = () => {
    cutFiles()
    toast({
      title: 'Cut',
      description: `${selectedFiles.size} item(s) cut to clipboard`,
    })
  }

  const handlePaste = async () => {
    await paste()
    toast({
      title: 'Pasted',
      description: 'Items pasted successfully',
    })
  }

  const handleDelete = async () => {
    await moveToTrash()
    toast({
      title: 'Deleted',
      description: `${selectedFiles.size} item(s) moved to trash`,
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <ScrollArea className="h-full" onContextMenu={handleContextMenu}>
          {viewMode === 'list' ? (
            <FileTable files={displayFiles} />
          ) : (
            <FileGrid files={displayFiles} />
          )}
        </ScrollArea>
      </ContextMenuTrigger>
      
      <ContextMenuContent className="w-48">
        {selectedFiles.size > 0 ? (
          <>
            <ContextMenuItem onClick={handleCopy}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </ContextMenuItem>
            <ContextMenuItem onClick={handleCut}>
              <Scissors className="mr-2 h-4 w-4" />
              Cut
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Move to Trash
            </ContextMenuItem>
            <ContextMenuItem>
              <Edit3 className="mr-2 h-4 w-4" />
              Rename
            </ContextMenuItem>
          </>
        ) : (
          <>
            <ContextMenuItem onClick={handlePaste}>
              <Clipboard className="mr-2 h-4 w-4" />
              Paste
            </ContextMenuItem>
            <ContextMenuItem onClick={() => loadFiles()}>
              <FolderPlus className="mr-2 h-4 w-4" />
              New Folder
            </ContextMenuItem>
          </>
        )}
      </ContextMenuContent>
    </ContextMenu>
  )
}