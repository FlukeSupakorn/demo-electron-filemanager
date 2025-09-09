import { FileInfo } from '@/lib/api'
import { useFileStore } from '@/store/fileStore'
import { formatFileSize, getFileIcon } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface FileGridProps {
  files: FileInfo[]
}

export function FileGrid({ files }: FileGridProps) {
  const { selectedFiles, selectFile, toggleSelection, loadFiles } = useFileStore()

  const handleClick = (file: FileInfo, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      toggleSelection(file.path)
    } else if (e.shiftKey) {
      selectFile(file.path, true)
    } else {
      selectFile(file.path)
    }
  }

  const handleDoubleClick = (file: FileInfo) => {
    if (file.isDir) {
      loadFiles(file.path)
    } else {
      window.electronAPI.openPath(file.path)
    }
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2 p-4">
      {files.map((file) => (
        <div
          key={file.path}
          data-file-item
          className={cn(
            "flex flex-col items-center p-2 rounded-lg hover:bg-accent cursor-pointer",
            selectedFiles.has(file.path) && "bg-accent"
          )}
          onClick={(e) => handleClick(file, e)}
          onDoubleClick={() => handleDoubleClick(file)}
        >
          <div className="text-4xl mb-1">
            {getFileIcon(file.name, file.isDir)}
          </div>
          <div className="text-sm text-center w-full">
            <div className="truncate">{file.name}</div>
            {!file.isDir && (
              <div className="text-xs text-muted-foreground">
                {formatFileSize(file.size)}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}