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

async function startDev() {
  const hasGo = checkGo()
  
  console.log('🚀 Starting File Manager (Simple Mode)')
  console.log('====================================')
  
  let backendProcess
  
  if (hasGo) {
    console.log('✅ Go detected - starting Go backend')
    try {
      console.log('📦 Installing Go dependencies...')
      execSync('cd backend && go mod tidy', { stdio: 'inherit' })
      
      console.log('🐹 Starting Go backend...')
      backendProcess = spawn('go', ['run', 'main.go'], {
        cwd: 'backend',
        stdio: 'inherit',
        shell: true
      })
    } catch (error) {
      console.error('❌ Go backend failed, falling back to mock backend')
      hasGo = false
    }
  }
  
  if (!hasGo) {
    console.log('📦 Starting Node.js mock backend...')
    backendProcess = spawn('node', ['mock-backend/server.js'], {
      stdio: 'inherit',
      shell: true
    })
  }
  
  // Wait for backend to start
  console.log('⏳ Waiting for backend to start...')
  await new Promise(resolve => setTimeout(resolve, 3000))
  
  // Start Vite dev server
  console.log('⚡ Starting Vite dev server...')
  const viteProcess = spawn('npm', ['run', 'dev:vite-only'], {
    stdio: 'inherit',
    shell: true
  })
  
  // Wait for Vite to start
  console.log('⏳ Waiting for Vite dev server...')
  await new Promise(resolve => setTimeout(resolve, 5000))
  
  // Start Electron
  console.log('🖥️  Starting Electron app...')
  const electronProcess = spawn('electron', ['.'], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, NODE_ENV: 'development' }
  })
  
  // Handle cleanup
  const cleanup = () => {
    console.log('\n🛑 Shutting down services...')
    if (backendProcess) backendProcess.kill('SIGTERM')
    if (viteProcess) viteProcess.kill('SIGTERM')
    if (electronProcess) electronProcess.kill('SIGTERM')
    setTimeout(() => process.exit(0), 1000)
  }
  
  process.on('SIGINT', cleanup)
  process.on('SIGTERM', cleanup)
  
  // Handle process exits
  backendProcess.on('close', () => console.log('Backend stopped'))
  viteProcess.on('close', () => console.log('Vite stopped'))
  electronProcess.on('close', () => {
    console.log('Electron stopped')
    cleanup()
  })
}

startDev().catch(console.error)