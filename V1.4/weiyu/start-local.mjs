import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const cwd = fileURLToPath(new URL('.', import.meta.url))
const site = 'http://127.0.0.1:5273/'

async function ready(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) })
    return response.ok && (await response.text()).includes('WeiYu')
  } catch {
    return false
  }
}

if (await ready(site)) {
  console.log(site)
  process.exit(0)
}

const cf = join(cwd, 'node_modules', 'cf', 'bin', 'cf')
if (!existsSync(cf)) throw new Error('请先在 V1.4/weiyu 目录运行 pnpm install')
// Run the Cloudflare dev worker instead of bare Vite. This loads .dev.vars,
// so the server-side Qwen and voice credentials are available to /api routes.
const child = spawn(process.execPath, [cf, 'dev', '--', '--host', '127.0.0.1', '--port', '5273', '--strictPort'], {
  cwd,
  windowsHide: true,
  detached: true,
  stdio: 'ignore',
})
child.unref()
for (let attempt = 0; attempt < 30; attempt += 1) {
  await delay(1000)
  if (await ready(site)) {
    console.log(site)
    process.exit(0)
  }
}
throw new Error('未能启动未语陪伴版，请检查 Vite 日志。')