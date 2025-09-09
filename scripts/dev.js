const { spawn } = require('child_process')
const { execSync } = require('child_process')

function checkGo() {
  try {
    execSync('go version', { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

function runCommand(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
      ...options
    })

    proc.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`Process exited with code ${code}`))
      }
    })

    proc.on('error', reject)
    return proc
  })
}

async function startDev() {
  const hasGo = checkGo()
  
  console.log('🚀 Starting File Manager Development Environment')
  console.log('================================================')
  
  if (!hasGo) {
    console.log('⚠️  Go not detected - using Node.js mock backend')
    console.log('   Install Go 1.21+ for full backend features')
    console.log('   Download: https://golang.org/dl/')
    console.log('')
    
    // Start mock backend
    console.log('📦 Starting mock backend server...')
    const mockBackend = spawn('node', ['mock-backend/server.js'], {
      stdio: 'inherit',
      shell: true
    })
    
    // Wait for backend to start
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Start Electron with Vite
    console.log('⚡ Starting Electron app...')
    const isWindows = process.platform === 'win32'
    const npmCmd = isWindows ? 'npm.cmd' : 'npm'
    const frontendScript = isWindows ? 'dev:frontend-win' : 'dev:frontend'
    const electronApp = spawn(npmCmd, ['run', frontendScript], {
      stdio: 'inherit',
      shell: true
    })
    
    // Handle cleanup
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down services...')
      mockBackend.kill('SIGTERM')
      electronApp.kill('SIGTERM')
      setTimeout(() => process.exit(0), 1000)
    })
    
    process.on('SIGTERM', () => {
      mockBackend.kill('SIGTERM')
      electronApp.kill('SIGTERM')
      setTimeout(() => process.exit(0), 1000)
    })
    
    return { mockBackend, electronApp }
    
  } else {
    console.log('✅ Go detected - using full backend')
    
    // Initialize Go dependencies
    try {
      console.log('📦 Installing Go dependencies...')
      execSync('cd backend && go mod tidy', { stdio: 'inherit' })
    } catch (error) {
      console.error('❌ Failed to install Go dependencies:', error.message)
      return
    }
    
    // Start Go backend
    console.log('🐹 Starting Go backend...')
    const goBackend = spawn('go', ['run', 'main.go'], {
      cwd: 'backend',
      stdio: 'inherit',
      shell: true
    })
    
    // Wait for backend to start
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Start Electron with Vite
    console.log('⚡ Starting Electron app...')
    const isWindows = process.platform === 'win32'
    const npmCmd = isWindows ? 'npm.cmd' : 'npm'
    const frontendScript = isWindows ? 'dev:frontend-win' : 'dev:frontend'
    const electronApp = spawn(npmCmd, ['run', frontendScript], {
      stdio: 'inherit',
      shell: true
    })
    
    // Handle cleanup
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down services...')
      goBackend.kill('SIGTERM')
      electronApp.kill('SIGTERM')
      setTimeout(() => process.exit(0), 1000)
    })
    
    process.on('SIGTERM', () => {
      goBackend.kill('SIGTERM')
      electronApp.kill('SIGTERM')
      setTimeout(() => process.exit(0), 1000)
    })
    
    return { goBackend, electronApp }
  }
}

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
  process.exit(1)
})

// Start the development environment
startDev().catch(console.error)