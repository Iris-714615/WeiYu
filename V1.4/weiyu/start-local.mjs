import { spawn } from 'node:child_process'
import { closeSync, existsSync, openSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('.', import.meta.url))
const site = 'http://127.0.0.1:5273/'
const qwen = 'http://127.0.0.1:8080'

async function ready(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) })
    return response.ok && (url === site ? (await response.text()).includes('WeiYu') : (await response.json()).status === 'ok')
  } catch {
    return false
  }
}

async function start(url, program, args, options = {}) {
  if (await ready(url)) return
  if (!existsSync(program)) throw new Error('找不到 ' + program)
  const { log, ...settings } = options
  const logFd = log ? openSync(log, 'a') : undefined
  let child
  try {
    child = spawn(program, args, {
      cwd,
      windowsHide: true,
      detached: true,
      stdio: logFd === undefined ? 'ignore' : ['ignore', logFd, logFd],
      ...settings,
    })
  } finally {
    if (logFd !== undefined) closeSync(logFd)
  }
  let failed = false
  child.once('error', () => { failed = true })
  child.unref()
  for (let attempt = 0; attempt < 60; attempt++) {
    await delay(1000)
    if (await ready(url)) return
    if (failed || child.exitCode !== null) break
  }
  throw new Error(`未能启动 ${url}${log ? `，日志在 ${log}` : ''}`)
}

const runtime = 'D:/llama.cpp'
const modelName = 'Qwen4-35B-A3B-Q4_K_M'
const model = `D:/models/${modelName}/${modelName}-00001-of-00003.gguf`
await start(qwen + '/health', join(runtime, 'llama-server.exe'), [
  '-m', model, '-cmoe', '--moe-cache-mib', '4096', '-nr', '-lm', 'mmap', '--no-host',
  '-c', '4096', '-ub', '2048', '-b', '2048', '-t', '12', '--no-reasoning-preserve',
  '--host', '127.0.0.1', '--port', '8080',
], {
  cwd: runtime,
  env: { ...process.env, PATH: `${join(runtime, 'cuda_v13')};${process.env.PATH}` },
  log: join(cwd, 'qwen4-server.log'),
})
const response = await fetch(qwen + '/v1/models', { signal: AbortSignal.timeout(3000) })
const models = response.ok ? (await response.json()).data : []
if (!Array.isArray(models) || !models.some(({ id }) => /qwen4/i.test(id))) {
  throw new Error('本机 8080 端口没有提供 Qwen4，请检查模型服务。')
}

const python = join(process.env.USERPROFILE, '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe')
if (existsSync(python) && existsSync(join(cwd, '../voice-model'))) {
  await start('http://127.0.0.1:18994/health', python, ['speech.py']).catch(() => console.warn('语音服务启动失败'))
}
if (existsSync(python) && existsSync(join(cwd, '../asr-model/model.bin'))) {
  await start('http://127.0.0.1:18993/health', python, ['listen.py']).catch(() => console.warn('听写服务启动失败'))
}
await start(site, process.execPath, ['node_modules/vite/bin/vite.js', '--port', '5273', '--strictPort'])
console.log(site)
