import { useEffect } from 'react'
import { syncAccountSnapshot } from './account-sync'

export function AccountSyncBridge() {
  useEffect(() => {
    let running = false
    let disposed = false
    const run = async () => {
      if (running || disposed) return
      running = true
      try {
        const result = await syncAccountSnapshot()
        if (result === 'conflict') localStorage.setItem('weiyu.account-sync.status', 'conflict')
        else if (result === 'uploaded' || result === 'unchanged') localStorage.setItem('weiyu.account-sync.status', 'ok')
      } catch {
        localStorage.setItem('weiyu.account-sync.status', 'error')
      } finally {
        running = false
      }
    }
    void run()
    const onFocus = () => { void run() }
    window.addEventListener('focus', onFocus)
    const timer = window.setInterval(run, 5 * 60 * 1000)
    return () => {
      disposed = true
      window.removeEventListener('focus', onFocus)
      window.clearInterval(timer)
    }
  }, [])
  return null
}
