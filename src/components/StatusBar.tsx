import { useFileStore } from '@/store/fileStore'
import { formatFileSize } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

export function StatusBar() {
  const { files, selectedFiles, loading } = useFileStore()

  const selectedCount = selectedFiles.size
  const totalFiles = files.length
  const totalSize = files.reduce((sum, file) => sum + (file.isDir ? 0 : file.size), 0)
  const selectedSize = files
    .filter(file => selectedFiles.has(file.path))
    .reduce((sum, file) => sum + (file.isDir ? 0 : file.size), 0)

  return (
    <div className="border-t px-4 py-1 text-xs text-muted-foreground bg-muted/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {loading ? (
            <span>Loading...</span>
          ) : (
            <>
              <span>
                {selectedCount > 0 
                  ? `${selectedCount} of ${totalFiles} items selected`
                  : `${totalFiles} items`
                }
              </span>
              {selectedCount > 0 && (
                <>
                  <Separator orientation="vertical" className="h-3" />
                  <span>{formatFileSize(selectedSize)}</span>
                </>
              )}
            </>
          )}
        </div>
        
        <div className="flex items-center gap-4">
          {!loading && (
            <span>Total: {formatFileSize(totalSize)}</span>
          )}
        </div>
      </div>
    </div>
  )
}