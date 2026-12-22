import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, X } from 'lucide-react'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { getIconEmoji } from '@/Utils/categoryIcons'

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function getDotColor(total, maxTotal) {
  if (total <= 0) return ''
  const ratio = maxTotal > 0 ? total / maxTotal : 0
  if (ratio > 0.75) return 'bg-danger'
  if (ratio > 0.5) return 'bg-warning'
  if (ratio > 0.25) return 'bg-warning'
  return 'bg-success'
}

function getCellBg(total, maxTotal) {
  if (total <= 0) return ''
  const ratio = maxTotal > 0 ? total / maxTotal : 0
  if (ratio > 0.75) return 'bg-danger-soft'
  if (ratio > 0.5) return 'bg-warning-soft'
  if (ratio > 0.25) return 'bg-warning-soft'
  return 'bg-success-soft'
}

export default function ResumoCalendar({ days = [], monthKey = '' }) {
  const [selectedDay, setSelectedDay] = useState(null)

  const maxDayTotal = useMemo(() => {
    return days.reduce((max, d) => Math.max(max, d.total || 0), 0)
  }, [days])

  const firstWeekday = days.length > 0 ? days[0].weekday : 0

  const paddingDays = Array.from({ length: firstWeekday }, (_, i) => ({
    key: `pad-${i}`,
    empty: true,
  }))

  const today = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }, [])

  const selectedDayData = useMemo(() => {
    if (!selectedDay) return null
    return days.find(d => d.date === selectedDay)
  }, [selectedDay, days])

  const handleDayClick = (day) => {
    if (day.count > 0) {
      setSelectedDay(prev => prev === day.date ? null : day.date)
    }
  }

  return (
    <div className="surface-card relative overflow-hidden">
      <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-3 border-b border-line">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-semibold text-content-primary flex items-center gap-2">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-theme-accent" />
            Calendário
          </h2>
          <div className="flex items-center gap-2 text-xs text-content-muted">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-success" /> Baixo
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-warning" /> Médio
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-danger" /> Alto
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 px-3 sm:px-4 pt-3">
        {WEEKDAY_LABELS.map(label => (
          <div
            key={label}
            className="text-center text-xs font-semibold text-content-muted pb-2"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 px-3 sm:px-4 pb-3 sm:pb-4 gap-px">
        {paddingDays.map(p => (
          <div key={p.key} className="aspect-square" />
        ))}
        {days.map(day => {
          const hasTransactions = day.count > 0
          const isSelected = selectedDay === day.date
          const isToday = day.date === today
          const cellBg = hasTransactions ? getCellBg(day.total, maxDayTotal) : ''
          const dotColor = hasTransactions ? getDotColor(day.total, maxDayTotal) : ''

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => handleDayClick(day)}
              disabled={!hasTransactions}
              className={`
                aspect-square rounded-xl flex flex-col items-center justify-center relative
 transition-all duration-150 text-center p-0.5
 ${hasTransactions
 ? `cursor-pointer hover:scale-105 hover:shadow-sm ${cellBg} ${isSelected ? 'ring-2 ring-theme-accent shadow-md scale-105' : ''}`
                  : 'cursor-default'
                }
                ${isToday && !isSelected ? 'ring-1 ring-theme-accent/40' : ''}
              `}
            >
              <span className={`
                text-xs sm:text-sm leading-none
                ${isToday ? 'font-bold' : 'font-medium'}
                ${hasTransactions
                  ? 'text-content-primary'
                  : 'text-content-muted'
                }
                ${isToday && !hasTransactions ? 'text-theme-accent' : ''}
              `}>
                {day.day}
              </span>

              {hasTransactions && (
                <div className="flex items-center gap-0.5 mt-0.5">
                  {day.count <= 3 ? (
                    Array.from({ length: day.count }, (_, i) => (
                      <span key={i} className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${dotColor}`} />
                    ))
                  ) : (
                    <>
                      <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${dotColor}`} />
                      <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${dotColor}`} />
                      <span className="text-[7px] sm:text-[8px] font-bold text-content-muted leading-none">
                        +{day.count - 2}
                      </span>
                    </>
                  )}
                </div>
              )}

              {hasTransactions && (
                <span className="hidden sm:block text-[7px] sm:text-[8px] font-medium text-content-muted mt-0.5 leading-none truncate max-w-full">
                  {formatCurrencyBRL(day.total)}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <AnimatePresence>
        {selectedDayData && selectedDayData.transactions.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-line px-4 sm:px-5 py-3 sm:py-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-content-primary">
                    {new Date(selectedDayData.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                      weekday: 'long',
                      day: '2-digit',
                      month: 'long',
                    })}
                  </h3>
                  <p className="text-xs text-content-muted mt-0.5">
                    {selectedDayData.count} {selectedDayData.count === 1 ? 'transação' : 'transações'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-danger-strong">
                    {formatCurrencyBRL(selectedDayData.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedDay(null)}
                    className="p-1 rounded-lg hover:bg-surface-sunken transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-content-muted" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 max-h-[180px] overflow-y-auto scrollbar-custom pr-1">
                {selectedDayData.transactions.map((t, idx) => (
                  <div
                    key={t.id ?? idx}
                    className="flex items-center justify-between rounded-lg px-3 py-2 bg-surface-sunken hover:bg-surface-sunken transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {t.category_icon && (
                        <span className="text-sm flex-shrink-0">{getIconEmoji(t.category_icon) || t.category_icon}</span>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-content-primary truncate">
                          {t.title}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          {t.category_name && (
                            <span className="text-xs text-content-muted">{t.category_name}</span>
                          )}
                          {t.bank_name && (
                            <>
                              <span className="text-content-muted">·</span>
                              <span className="text-xs text-content-muted">{t.bank_name}</span>
                            </>
                          )}
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                            t.type === 'credit'
                              ? 'bg-theme-accent-soft text-theme-accent'
                              : 'bg-info-soft text-info-strong'
                          }`}>
                            {t.type === 'credit' ? 'Crédito' : 'Débito'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-content-primary flex-shrink-0 ml-2">
                      {formatCurrencyBRL(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
