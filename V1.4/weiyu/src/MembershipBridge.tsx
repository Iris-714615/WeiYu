import { useEffect } from 'react'
import { refreshMembershipFromCommerce } from './membership'

export function MembershipBridge() {
  useEffect(() => {
    let disposed = false
    const refresh = async () => {
      if (disposed) return
      const next = await refreshMembershipFromCommerce()
      window.dispatchEvent(new CustomEvent('weiyu:membership-updated', { detail: next }))
    }
    void refresh()
    const onFocus = () => { if (document.visibilityState === 'visible') void refresh() }
    const onAccountChanged = () => { void refresh() }
    window.addEventListener('focus', onFocus)
    window.addEventListener('starter:account-changed', onAccountChanged)
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      disposed = true
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('starter:account-changed', onAccountChanged)
      document.removeEventListener('visibilitychange', onFocus)
    }
  }, [])
  return null
}
