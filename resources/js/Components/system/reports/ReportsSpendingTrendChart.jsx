import React, { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { formatCurrencyBRL } from '@/Lib/formatters'
import { Card } from '@/Components/ui'
import useThemeColors from '@/Hooks/useThemeColors'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

// Débito e crédito não são bom/ruim: as barras usam as séries 1 e 2 da
// paleta (palettes.json), e a legenda diz qual é qual.
export default function ReportsSpendingTrendChart({ months = [] }) {
  const { chartColors } = useThemeColors()

  const { labels, debitData, creditData } = useMemo(() => ({
    labels: months.map((month) => month.label),
    debitData: months.map((month) => month.debit),
    creditData: months.map((month) => month.credit),
  }), [months])

  const tooltipBg = chartColors.tooltipBg
  const tooltipBdr = chartColors.tooltipBorder
  const tooltipTxt = chartColors.tooltipText
  const gridColor = chartColors.grid
  const tickColor = chartColors.tick

  const chartData = useMemo(() => ({
    labels,
    datasets: [
      {
        label: 'Débito',
        data: debitData,
        backgroundColor: chartColors.series[0],
        borderRadius: 5,
        borderSkipped: false,
      },
      {
        label: 'Crédito (parcela)',
        data: creditData,
        backgroundColor: chartColors.series[1],
        borderRadius: 5,
        borderSkipped: false,
      },
    ],
  }), [labels, debitData, creditData, chartColors])

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 500, easing: 'easeOutQuart' },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: tickColor,
          boxWidth: 10,
          boxHeight: 10,
          borderRadius: 3,
          useBorderRadius: true,
          font: { size: 11 },
          padding: 12,
        },
      },
      tooltip: {
        backgroundColor: tooltipBg,
        borderColor: tooltipBdr,
        borderWidth: 1,
        titleColor: tooltipTxt,
        bodyColor: chartColors.tooltipBody,
        padding: { top: 9, bottom: 9, left: 13, right: 15 },
        cornerRadius: 10,
        callbacks: {
          label: (ctx) => `  ${ctx.dataset.label}: ${formatCurrencyBRL(ctx.parsed.y)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: tickColor, font: { size: 10 }, maxRotation: 45 },
        border: { display: false },
      },
      y: {
        grid: { color: gridColor },
        ticks: {
          color: tickColor,
          font: { size: 10 },
          callback: (value) => {
            if (value >= 1000) return `R$\u00a0${(value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`
            return `R$\u00a0${value}`
          },
        },
        border: { display: false },
      },
    },
  }), [chartColors, tooltipBg, tooltipBdr, tooltipTxt, gridColor, tickColor])

  return (
    <Card title="Gastos por mês" subtitle="Débito e crédito no período">
      <div className="h-72" role="img" aria-label="Gráfico de débito e crédito por mês. Os valores estão na tabela Mês a mês.">
        <Bar data={chartData} options={options} />
      </div>
    </Card>
  )
}
