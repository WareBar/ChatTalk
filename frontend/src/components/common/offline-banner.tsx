// src/components/OfflineBanner.tsx
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export function OfflineBanner() {
  const online = useOnlineStatus()
console.log(online)


  if (!online) return null

  return (
    <div className="w-full h-20 bg-green-50 border-t border-green-700 px-4 py-2.5 flex items-center gap-3 dark:bg-green-900 dark:border-green-400">
      <svg
        width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="text-green-800 dark:text-green-200 shrink-0"
      >
        <line x1="1" y1="1" x2="23" y2="23"/>
        <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
        <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
        <path d="M10.71 5.05A16 16 0 0 1 22.56 9"/>
        <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
        <line x1="12" y1="20" x2="12.01" y2="20"/>
      </svg>
      <div>
        <p className="text-[13px] font-medium text-green-900 dark:text-green-100 m-0">
          You're offline
        </p>
        <p className="text-[12px] text-green-700 dark:text-green-300 m-0">
          Viewing saved data. Changes are disabled.
        </p>
      </div>
    </div>
  )
}