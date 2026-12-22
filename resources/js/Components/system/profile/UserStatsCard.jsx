import React from 'react'
import { motion } from 'framer-motion'

const STAT_ITEMS = [
  {
    key: 'banks_count',
    label: 'Bancos',
    icon: '🏦',
    format: (v) => String(v ?? 0),
    color: 'bg-info-soft text-info-strong',
    ring: 'ring-info/30',
  },
  {
    key: 'categories_count',
    label: 'Categorias',
    icon: '📂',
    format: (v) => String(v ?? 0),
    color: 'bg-theme-accent-soft text-theme-accent',
    ring: 'ring-theme-accent/30',
  },
  {
    key: 'incomes_count',
    label: 'Rendas ativas',
    icon: '💵',
    format: (v) => String(v ?? 0),
    color: 'bg-success-soft text-success-strong',
    ring: 'ring-success/30',
  },
  {
    key: 'savings_goals_count',
    label: 'Metas',
    icon: '🎯',
    format: (v) => String(v ?? 0),
    color: 'bg-warning-soft text-warning-strong',
    ring: 'ring-warning/30',
  },
  {
    key: 'transactions_count',
    label: 'Transações',
    icon: '💳',
    format: (v) => Number(v ?? 0).toLocaleString('pt-BR'),
    color: 'bg-danger-soft text-danger-strong',
    ring: 'ring-danger/30',
  },
]

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

const item = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function UserStatsCard({ stats = {} }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
    >
      {STAT_ITEMS.map((s) => (
        <motion.div
          key={s.key}
          variants={item}
          className={`p-4 ring-1 surface-card relative overflow-hidden flex items-center gap-3 ${s.ring}`}
        >
          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${s.color}`}>
            <span className="text-xl">{s.icon}</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-content-muted leading-none mb-0.5">{s.label}</p>
            <p className="text-xl font-bold text-content-primary leading-none">
              {s.format(stats[s.key])}
            </p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
