import basicSsl from '@vitejs/plugin-basic-ssl'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { defineConfig } from 'vitest/config'

const commit = () => {
  try {
    return execSync('git rev-parse --short=12 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return 'unknown'
  }
}

// Browsers only allow peer connections over HTTPS, hence the self-signed certificate on the local network.
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'lan' && basicSsl()],
  define: { __RELEASE_NAME__: JSON.stringify(mode === 'production' ? commit() : `${commit()}-dev`) },
  server: { port: 5180 },
  build: { sourcemap: 'hidden', chunkSizeWarningLimit: 1500 },
  test: { server: { deps: { inline: ['@micoli/p2p-game'] } } },
}))
