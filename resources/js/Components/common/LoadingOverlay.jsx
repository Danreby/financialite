import React from 'react'

export default function LoadingOverlay({ visible = false, message = '' }) {
  if (!visible) return null

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-surface-raised backdrop-blur-[2px] transition-opacity">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-theme-accent dark:border-t-theme-accent" />
      {message && (
        <p className="mt-2 text-xs text-content-secondary">{message}</p>
      )}
    </div>
  )
}
