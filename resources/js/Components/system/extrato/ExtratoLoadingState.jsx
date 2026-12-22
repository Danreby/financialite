import React from 'react'

export default function ExtratoLoadingState() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-line bg-surface-sunken p-3 sm:p-4 h-20"
          >
            <div className="h-3 bg-line-strong rounded w-2/3 mb-2" />
            <div className="h-5 bg-line-strong rounded w-1/2" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-surface-raised overflow-hidden">
        <div className="border-b border-line px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-line-strong rounded w-32" />
            <div className="h-3 bg-line-strong rounded w-24" />
          </div>
        </div>

        <div className="divide-y divide-line p-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-3">
              <div className="h-8 w-8 rounded-full bg-line-strong flex-shrink-0" />
              
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-line-strong rounded w-3/4" />
                <div className="flex gap-2">
                  <div className="h-3 bg-line-strong rounded w-20" />
                  <div className="h-3 bg-line-strong rounded w-16" />
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <div className="h-4 bg-line-strong rounded w-20" />
                <div className="h-3 bg-line-strong rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
