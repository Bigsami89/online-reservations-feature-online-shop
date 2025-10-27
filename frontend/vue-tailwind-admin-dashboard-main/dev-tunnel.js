// dev-tunnel.js
import { spawn } from 'cross-spawn'
import ngrok from '@ngrok/ngrok'
import 'dotenv/config'

async function startVite() {
  return new Promise((resolve, reject) => {
    const vite = spawn('npm', ['run', 'dev'], { stdio: 'inherit', shell: true })
    vite.on('error', reject)
    // Wait a couple of seconds to give Vite time to start
    setTimeout(resolve, 3000)
  })
}

async function startNgrok() {
  // Replace with your ngrok authtoken if you have one, or set it in your env
  const listener = await ngrok.connect({
    addr: process.env.VITE_PORT || 5173,
    authtoken_from_env: true,
  })
  console.log(`\n🚀 ngrok tunnel is live: ${listener.url()}\n`)
  console.log(`Use this URL as your public Vite frontend!`)
}

;(async () => {
  await startVite()
  await startNgrok()
  // Keep the process alive
  process.stdin.resume()
})()
