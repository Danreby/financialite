import React, { useState, useRef, useEffect } from 'react'
import ScrollArea from '@/Components/common/ScrollArea'

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

export default function FaturaMonthDropdownGrid({ months = [], value, onChange }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const panelRef = useRef(null)

  const selected = months.find((m) => m.month_key === value) || months[0] || null

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  if (!months || months.length === 0) return null

  const handleSelect = (key) => {
    if (onChange) {
      onChange(key)
    }
    setOpen(false)
  }

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        ref={buttonRef}
        onClick={() => setOpen((prev) => !prev)}
				className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-xs lg:text-xs 2xl:text-xs shadow-sm themed-focus text-content-primary"
     >
        <span className="inline-flex flex-col text-left">
					<span className="text-xs lg:text-xs 2xl:text-xs font-medium text-content-primary">
            {selected ? selected.month_label : 'Selecione um mês'}
            {selected && selected.is_paid ? ' (paga)' : ''}
          </span>
        </span>
        <svg
          className={classNames(
            'h-4 w-4 text-content-muted transition-transform',
            open ? 'rotate-180' : 'rotate-0',
          )}
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5.25 7.5L10 12.25L14.75 7.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div
          ref={panelRef}
					className="absolute right-0 z-20 mt-2 w-64 sm:w-80 2xl:w-80 origin-top-right rounded-2xl bg-surface-raised p-3 shadow-xl ring-1 ring-black/5 dark:ring-black/40"
        >

					<ScrollArea maxHeightClassName="max-h-56 2xl:max-h-56">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mr-2">
              {months.map((month) => {
                const isSelected = month.month_key === (selected && selected.month_key)
                const isPaid = month.is_paid

                return (
                  <button
                    key={month.month_key}
                    type="button"
                    onClick={() => handleSelect(month.month_key)}
                    className={classNames(
                      'flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-colors themed-item-hover',
                      isSelected
                        ? 'themed-selected'
                        : 'border-line bg-surface-sunken',
                    )}
                  >
								<span className="text-sm 2xl:text-sm font-medium text-content-primary leading-tight">
                      {month.month_label}
                    </span>
                    {/* <span
                      className={classNames(
                        'mt-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-semibold',
                        isPaid
                          ? 'bg-success-soft text-success-strong'
                          : 'bg-danger-soft text-danger-strong',
                      )}
                    >
                      {isPaid ? 'Paga' : 'Pendente'}
                    </span> */}
                  </button>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}
