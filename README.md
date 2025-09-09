# Modern File Manager (Electron + Go)

A modern desktop file manager built with Electron, React, TypeScript, and Go backend. This application showcases a production-ready file management interface with safety features, real-time updates, and preparation for AI integration.

## Features

### Core Functionality
- 📁 **Browse & Navigate** - Explore folders with sidebar tree and breadcrumb navigation
- ✨ **File Operations** - Move, rename, create folders, and soft delete with undo
- 🔍 **Search** - Real-time file filtering and search
- 📊 **Multiple Views** - Switch between list and grid views
- ⌨️ **Keyboard Shortcuts** - Productivity shortcuts for common operations
- 🗄️ **Activity Logging** - SQLite database tracks all file operations
- ↩️ **Undo System** - Restore deleted files and reverse operations
- 🔄 **Real-time Updates** - File system watching with fsnotify

### Safety Features
- 🔒 **Sandboxed Access** - Restricts file operations to user-selected roots
- 🗑️ **Soft Delete** - Files moved to .trash folder instead of permanent deletion
- ✅ **Path Validation** - Prevents path traversal attacks and invalid operations
- 👁️ **Preview Operations** - See changes before applying them
- 🛡️ **Context Isolation** - Secure Electron preload with no Node.js access

### UI/UX
- 🎨 **Modern Interface** - Clean design with shadcn/ui components
- 🌓 **Theme Support** - Light/dark mode toggle
- 📱 **Responsive Layout** - Adapts to different window sizes
- 🎯 **Multi-select** - Batch operations with Shift/Ctrl selection
- 🎨 **Professional Styling** - Tailwind CSS with custom design system

### Architecture
- ⚡ **Electron Frontend** - Cross-platform desktop app
- 🐹 **Go Backend** - High-performance REST API server
- 🗃️ **SQLite Database** - Persistent storage for logs and preferences
- 🔄 **Real-time Sync** - File system watcher for live updates

## Prerequisites

- **Node.js** 18+ and npm
- **Go** 1.21+ (optional - will use Node.js mock backend if not available)
- **Platform Requirements:**
  - Windows: Windows 10/11
  - macOS: macOS 10.15+
  - Linux: Modern distribution with desktop environment

### Installation Instructions

#### Windows
```powershell
# Install Node.js (if not already installed)
winget install OpenJS.NodeJS

# Install Go (optional for full backend features)
winget install GoLang.Go

# Verify installations
node --version
npm --version
go version  # Optional
```

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/FlukeSupakorn/demo-filemanager.git
cd demo-electron-filemanager

# 2. Install dependencies
npm install

# 3. Run the application
npm run dev:easy
```

That's it! The application will:
- ✅ Automatically detect if Go is available
- ✅ Use Go backend if available, otherwise Node.js mock backend
- ✅ Start the Electron desktop application
- ✅ Open with hot-reload enabled for development

## Development

### Available Scripts

#### Automatic Development (Recommended)
```bash
npm run dev:easy
```
Automatically detects Go and starts appropriate backend + Electron app.

#### Manual Development
```bash
# Option 1: With Go backend
npm run dev

# Option 2: With Node.js mock backend
npm run dev:simple

# Option 3: Step-by-step manual
# Terminal 1 - Backend
npm run dev:mock          # Node.js backend
# OR
cd backend && go run main.go  # Go backend

# Terminal 2 - Frontend
npm run dev:frontend
```

#### Windows Users
```batch
# Double-click to run
start-dev.bat
```

### Development Features
- 🔄 **Hot Module Replacement** - Instant React updates
- 🛠️ **TypeScript** - Full type safety and IntelliSense
- 🎨 **Tailwind CSS** - Rapid styling with utility classes
- 🔧 **ESLint/Prettier** - Code quality and formatting
- 📱 **Responsive Design** - Works on all screen sizes

## Building

### Development Build
```bash
npm run build:vite
```

### Production Build
```bash
# Build everything
npm run build

# Individual builds
npm run build:backend    # Go backend binary
npm run build:electron   # Electron application
```

The built application will be in the `release/` directory.

## Architecture

### Frontend (Electron + React)
```
src/
├── components/          # React UI components
│   ├── ui/             # shadcn/ui components
│   └── dialogs/        # Modal dialogs
├── store/              # Zustand state management
├── lib/                # Utilities and API client
└── styles/             # CSS and styling
```

### Backend (Go)
```
backend/
├── main.go             # HTTP server entry point
├── handlers/           # REST API handlers
├── services/           # Business logic
│   ├── filesystem.go   # File operations
│   ├── database.go     # SQLite operations
│   ├── trash.go        # Trash management
│   └── watcher.go      # File system watching
└── models/             # Data structures
```

### Electron Process
```
electron/
├── main.js             # Main process
└── preload.js          # Preload script (secure bridge)
```

## API Endpoints

### File Operations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/files?path=<path>` | List directory contents |
| POST | `/api/files/create-folder` | Create new folder |
| POST | `/api/files/copy` | Copy files/folders |
| POST | `/api/files/move` | Move files/folders |
| PUT | `/api/files/rename` | Rename file/folder |
| DELETE | `/api/files/delete?path=<path>` | Delete file/folder |
| GET | `/api/files/search` | Search files |

### Settings & Logs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings` | Get user preferences |
| PUT | `/api/settings` | Update user preferences |
| GET | `/api/logs` | Get activity logs |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Delete` | Delete selected items |
| `F2` | Rename selected item |
| `Ctrl/Cmd + Z` | Undo last action |
| `Ctrl/Cmd + A` | Select all items |
| `Ctrl/Cmd + C` | Copy selected items |
| `Ctrl/Cmd + X` | Cut selected items |
| `Ctrl/Cmd + V` | Paste items |
| `F5` | Refresh current directory |
| `Ctrl/Cmd + F` | Focus search box |

## Platform-Specific Features

### Windows
- Native file associations and context menu integration
- Windows-style path handling (`C:\Users\...`)
- System trash integration
- Windows Explorer-like keyboard shortcuts

### macOS
- macOS-style navigation and shortcuts
- Finder integration
- System trash integration
- Native look and feel

### Linux
- Desktop environment integration
- System file manager compatibility
- Native theming support

## Database Schema

### Activity Logs
```sql
CREATE TABLE activity_logs (
    id INTEGER PRIMARY KEY,
    action TEXT NOT NULL,
    path TEXT NOT NULL, 
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT
);
```

### User Preferences
```sql
CREATE TABLE user_preferences (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
```

### Undo History
```sql
CREATE TABLE undo_history (
    id INTEGER PRIMARY KEY,
    action TEXT NOT NULL,
    original_path TEXT NOT NULL,
    target_path TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    data BLOB
);
```

## Security Features

### Electron Security
- ✅ **Context Isolation** enabled
- ✅ **Node Integration** disabled in renderer
- ✅ **Preload Script** with minimal API exposure
- ✅ **Content Security Policy** configured

### Backend Security
- ✅ **Path Validation** prevents directory traversal
- ✅ **Root Restriction** limits accessible directories
- ✅ **Input Sanitization** validates all user inputs
- ✅ **CORS Protection** restricts API access

## Troubleshooting

### Common Issues

**"Go not found" but app works**
- This is normal! App uses Node.js mock backend
- Install Go 1.21+ for full backend features
- All core functionality works with mock backend

**Electron app doesn't start**
- Check that port 8080 isn't in use by another service
- Ensure backend is running before starting Electron
- Try `npm run dev:mock` then `npm run dev:frontend` separately

**File operations fail**
- Check that selected root folders are accessible
- Ensure app has necessary file system permissions
- Verify paths don't contain invalid characters

**Database errors**
- App creates database automatically on first run
- Check for write permissions in app directory
- SQLite database is created as `filemanager.db`

### Getting Help

1. Check the [Issues](https://github.com/your-repo/issues) section
2. Ensure you have the latest version
3. Try running with mock backend: `npm run dev:simple`
4. Check the console for error messages

## What's Next (AI Integration Ready)

The application is architected for seamless AI integration:

### Prepared Features
- 🤖 **AI Suggestions Panel** - UI placeholder in right drawer
- 📊 **Smart File Organization** - Category-based auto-sorting
- 🔍 **Content Analysis** - File content understanding
- 🏷️ **Auto Tagging** - Intelligent file labeling
- 📝 **Bulk Operations** - AI-powered batch processing

### Integration Points
- REST API endpoints ready for AI services
- Metadata storage in SQLite database
- Real-time file watching for content analysis
- Extensible component architecture

## Tech Stack

### Frontend
- **Electron** 28+ - Desktop application framework
- **React** 18+ - UI library with hooks
- **TypeScript** 5+ - Type safety and developer experience
- **Vite** 5+ - Fast development and building
- **Tailwind CSS** 3+ - Utility-first styling
- **shadcn/ui** - High-quality component library
- **Zustand** 4+ - Lightweight state management
- **Lucide React** - Beautiful icon set

### Backend
- **Go** 1.21+ - High-performance backend language
- **Fiber** v2 - Express-inspired web framework
- **SQLite** 3 - Embedded database
- **fsnotify** - File system event notifications

### Development Tools
- **Concurrently** - Run multiple npm scripts
- **ESLint** - Code linting and quality
- **Prettier** - Code formatting
- **electron-builder** - Application packaging

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use semantic commit messages
- Add tests for new features
- Update documentation as needed
- Follow the existing code style

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [Electron](https://electronjs.org/) - Cross-platform desktop apps
- [React](https://react.dev/) - User interface library
- [Go](https://golang.org/) - Backend programming language
- [shadcn/ui](https://ui.shadcn.com/) - Component library
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [Lucide](https://lucide.dev/) - Icon library

---

**Built with ❤️ for modern file management**

*Experience the power of Electron + Go for desktop applications*