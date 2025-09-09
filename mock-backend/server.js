const express = require('express')
const cors = require('cors')
const fs = require('fs').promises
const path = require('path')
const os = require('os')

const app = express()
const PORT = 8080

app.use(cors())
app.use(express.json())

// Mock file info structure
function createFileInfo(name, fullPath, stats) {
  return {
    name,
    path: fullPath,
    isDir: stats.isDirectory(),
    size: stats.size,
    modTime: stats.mtime.toISOString(),
    extension: stats.isDirectory() ? '' : path.extname(name),
    permissions: stats.mode.toString(8)
  }
}

// List files endpoint
app.get('/api/files', async (req, res) => {
  try {
    const dirPath = req.query.path || os.homedir()
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    
    const files = []
    for (const entry of entries) {
      try {
        const fullPath = path.join(dirPath, entry.name)
        const stats = await fs.stat(fullPath)
        files.push(createFileInfo(entry.name, fullPath, stats))
      } catch (error) {
        // Skip files we can't access
      }
    }
    
    res.json({
      path: dirPath,
      files: files
    })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// Create folder endpoint
app.post('/api/files/create-folder', async (req, res) => {
  try {
    const { path: folderPath } = req.body
    await fs.mkdir(folderPath, { recursive: true })
    res.json({ success: true, message: 'Folder created successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Search files endpoint
app.get('/api/files/search', async (req, res) => {
  try {
    const { path: searchPath, query, maxDepth = 3 } = req.query
    const results = []
    
    async function searchRecursive(dir, depth) {
      if (depth > maxDepth) return
      
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true })
        
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name)
          
          if (entry.name.toLowerCase().includes(query.toLowerCase())) {
            try {
              const stats = await fs.stat(fullPath)
              results.push(createFileInfo(entry.name, fullPath, stats))
            } catch (error) {
              // Skip inaccessible files
            }
          }
          
          if (entry.isDirectory() && depth < maxDepth) {
            await searchRecursive(fullPath, depth + 1)
          }
        }
      } catch (error) {
        // Skip inaccessible directories
      }
    }
    
    await searchRecursive(searchPath || os.homedir(), 0)
    
    res.json({
      results,
      count: results.length
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Copy file endpoint
app.post('/api/files/copy', async (req, res) => {
  try {
    const { source, destination } = req.body
    await fs.copyFile(source, destination)
    res.json({ success: true, message: 'File copied successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Move file endpoint
app.post('/api/files/move', async (req, res) => {
  try {
    const { source, destination } = req.body
    await fs.rename(source, destination)
    res.json({ success: true, message: 'File moved successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Delete file endpoint
app.delete('/api/files/delete', async (req, res) => {
  try {
    const { path: filePath } = req.query
    const stats = await fs.stat(filePath)
    
    if (stats.isDirectory()) {
      await fs.rmdir(filePath, { recursive: true })
    } else {
      await fs.unlink(filePath)
    }
    
    res.json({ success: true, message: 'File deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Rename file endpoint
app.put('/api/files/rename', async (req, res) => {
  try {
    const { path: filePath, newName } = req.body
    const dir = path.dirname(filePath)
    const newPath = path.join(dir, newName)
    
    await fs.rename(filePath, newPath)
    res.json({ success: true, message: 'File renamed successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Settings endpoints
app.get('/api/settings', (req, res) => {
  res.json({
    viewMode: 'list',
    showHiddenFiles: false,
    sortBy: 'name',
    sortOrder: 'asc',
    theme: 'light'
  })
})

app.put('/api/settings', (req, res) => {
  res.json({ success: true, message: 'Settings updated successfully' })
})

// Activity logs endpoint
app.get('/api/logs', (req, res) => {
  res.json({
    logs: [],
    limit: 50,
    offset: 0
  })
})

// Trash endpoints
app.post('/api/files/trash', async (req, res) => {
  try {
    const { path: filePath } = req.body
    // For demo purposes, just delete the file
    await fs.unlink(filePath)
    res.json({ success: true, message: 'File moved to trash' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/files/restore', (req, res) => {
  res.json({ success: true, message: 'File restored successfully' })
})

app.listen(PORT, () => {
  console.log(`Mock backend server running on http://localhost:${PORT}`)
  console.log('This is a simplified Node.js backend for development.')
  console.log('For full functionality, install Go and use the Go backend.')
})