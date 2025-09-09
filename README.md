# Electron File Manager

A modern desktop file manager built with Electron, React, TypeScript, and Go backend.

## Features

- **Modern UI**: Built with React, TypeScript, and Tailwind CSS
- **File Operations**: Copy, cut, paste, rename, delete files and folders
- **Safety Features**: Soft delete to trash with undo capability
- **Search**: Fast file search with configurable depth
- **View Modes**: List and grid view modes
- **Security**: Sandboxed file access with path validation
- **Activity Logging**: SQLite database for operation tracking
- **Real-time Updates**: File system watching with fsnotify
- **Cross-platform**: Windows, macOS, and Linux support

## Tech Stack

### Frontend
- **Electron**: Desktop app framework
- **React**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **shadcn/ui**: UI components
- **Zustand**: State management

### Backend
- **Go**: Backend API server
- **Fiber**: Web framework
- **SQLite**: Database for logs and preferences
- **fsnotify**: File system watching

## Project Structure

```
demo-electron-filemanager/
├── electron/           # Electron main process
│   ├── main.ts        # Main process entry point
│   └── preload.ts     # Preload script
├── backend/           # Go backend
│   ├── main.go       # Backend entry point
│   ├── handlers/     # API handlers
│   ├── services/     # Business logic
│   │   ├── filesystem.go
│   │   ├── database.go
│   │   ├── trash.go
│   │   └── watcher.go
│   └── models/       # Data models
├── src/              # React frontend
│   ├── components/   # UI components
│   ├── store/       # Zustand stores
│   ├── lib/         # Utilities and API
│   └── styles/      # CSS files
└── dist/            # Built files
```

## Setup Instructions

### Prerequisites

- **Node.js** 18+ and npm
- **Go** 1.21+
- **Git**

### Installation

1. **Clone the repository**:
   ```bash
   cd /mnt/c/Work/MyProject/Senior-Project/demo-electron-filemanager
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Install Go dependencies**:
   ```bash
   cd backend
   go mod tidy
   cd ..
   ```

### Development

#### Option 1: Automatic Setup
```bash
npm run dev
```
This script will:
- Detect if Go is installed
- Use Go backend if available, otherwise use Node.js mock backend
- Start the Electron app automatically

#### Option 2: Windows Batch File
For Windows users, double-click:
```
start-dev.bat
```

#### Option 3: Simple Concurrent Mode
```bash
npm run dev:simple
```
This uses concurrently to run mock backend + frontend together.

#### Option 4: Manual Step-by-Step

1. **Start backend** (choose one):
   ```bash
   # Mock backend (always works)
   npm run dev:mock
   
   # OR Go backend (requires Go installation)
   cd backend && go mod tidy && go run main.go
   ```

2. **Start frontend** (in another terminal):
   ```bash
   npm run dev:frontend
   ```

### Troubleshooting Development Issues

1. **"Go not found" message**: This is expected if Go isn't installed. The app will use the Node.js mock backend instead.

2. **Electron process not found**: 
   - Make sure the mock backend is running first
   - Try running `npm run dev:vite` directly
   - Check that port 8080 is not in use by another service

3. **Build errors**: 
   - Delete `node_modules` and run `npm install`
   - Make sure all dependencies are installed
   - Try `npm run build:vite` first to check for compilation errors

### Building

1. **Build frontend**:
   ```bash
   npm run build:vite
   ```

2. **Build backend**:
   ```bash
   npm run build:backend
   ```

3. **Build Electron app**:
   ```bash
   npm run build:electron
   ```

4. **Build everything**:
   ```bash
   npm run build
   ```

## API Endpoints

### File Operations
- `GET /api/files?path=<path>` - List files in directory
- `POST /api/files/create-folder` - Create new folder
- `POST /api/files/copy` - Copy files
- `POST /api/files/move` - Move files
- `PUT /api/files/rename` - Rename file
- `DELETE /api/files/delete?path=<path>` - Delete file (move to trash)
- `GET /api/files/search?path=<path>&query=<query>` - Search files

### Settings
- `GET /api/settings` - Get user preferences
- `PUT /api/settings` - Update user preferences

### Activity Logs
- `GET /api/logs?limit=<n>&offset=<n>` - Get activity logs

## Security Features

- **Path Validation**: All file paths are validated to prevent directory traversal
- **Sandboxed Access**: Only user-selected directories are accessible
- **Context Isolation**: Electron preload script with context isolation
- **No Node Integration**: Renderer process runs without Node.js access

## Keyboard Shortcuts

- `Ctrl+A` / `Cmd+A` - Select all files
- `Ctrl+C` / `Cmd+C` - Copy selected files
- `Ctrl+X` / `Cmd+X` - Cut selected files
- `Ctrl+V` / `Cmd+V` - Paste files
- `Delete` - Move selected files to trash
- `F5` - Refresh file list
- `Ctrl+F` / `Cmd+F` - Focus search box

## Database Schema

### activity_logs
- `id` INTEGER PRIMARY KEY
- `action` TEXT (create_folder, copy, move, delete, etc.)
- `path` TEXT (file/folder path)
- `timestamp` DATETIME
- `metadata` TEXT (JSON metadata)

### undo_history
- `id` INTEGER PRIMARY KEY
- `action` TEXT
- `original_path` TEXT
- `target_path` TEXT
- `timestamp` DATETIME
- `data` BLOB (backup data if needed)

### user_preferences
- `key` TEXT PRIMARY KEY
- `value` TEXT (JSON value)

## Development Notes

- Backend runs on port 8080
- Frontend dev server runs on port 5173
- SQLite database is created as `filemanager.db` in the backend directory
- Trash folder is created as `~/.trash`
- Activity logs track all file operations for audit purposes

## Troubleshooting

1. **Backend not starting**: Ensure Go 1.21+ is installed and port 8080 is available
2. **Frontend build errors**: Delete `node_modules` and run `npm install`
3. **File permissions**: Ensure the app has necessary file system permissions
4. **Database issues**: Delete `filemanager.db` to reset (will lose logs and preferences)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details