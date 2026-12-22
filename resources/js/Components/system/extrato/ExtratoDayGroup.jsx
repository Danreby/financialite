import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ExtratoTransactionRow from './ExtratoTransactionRow'
import { formatCurrencyBRL } from '@/Lib/formatters'

export default function ExtratoDayGroup({ group, onSelectTransaction }) {
  const { label, day_total, transactions = [] } = group
  const [isExpanded, setIsExpanded] = useState(true)
  const transactionCount = transactions.length

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-2.5 sticky top-0 z-10 bg-surface-sunken backdrop-blur-sm border-b border-line hover:bg-surface-sunken transition-colors group"
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Ocultar' : 'Mostrar'} transações de ${label}`}
      >
        <div className="flex items-center gap-2">
          <motion.svg
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="h-3 w-3 text-content-muted group-hover:text-content-secondary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </motion.svg>

          <span className="text-xs font-semibold text-content-secondary">
            {label}
          </span>

          <span className="rounded-full bg-surface-sunken px-2 py-0.5 text-xs font-semibold text-content-secondary">
            {transactionCount}
          </span>
        </div>

        <span className="text-xs font-medium text-content-muted">
          Total: <strong className="text-content-secondary">{formatCurrencyBRL(day_total)}</strong>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5 pb-1">
              {transactions.map((tx, index) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.02 }}
                >
                  <ExtratoTransactionRow transaction={tx} onSelect={onSelectTransaction} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
