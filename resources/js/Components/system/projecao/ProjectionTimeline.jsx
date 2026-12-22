import React, { useMemo } from 'react';
import ProjectionMonthBar from '@/Components/system/projecao/ProjectionMonthBar';
import { formatCurrencyBRL } from '@/Lib/formatters';

const RANGE_OPTIONS = [
    { label: '6m',  value: 6 },
    { label: '12m', value: 12 },
    { label: '24m', value: 24 },
];

export default function ProjectionTimeline({ projectionData, onChangeMonthsAhead, monthsAhead }) {
    const { months = [], highestCombinedMonth, totals = {} } = projectionData;

    const maxValue = useMemo(
        () => Math.max(...months.map((m) => m.combinedTotal), 1),
        [months],
    );

    const visibleMonths = months.filter((m) => m.combinedTotal > 0 || m.isCurrentMonth);
    const hasAny = visibleMonths.length > 0;
    const hasSimulated = (totals.simulatedAll ?? 0) > 0;
    const hasRecurring = months.some((m) => (m.realRecurringTotal ?? 0) > 0);
    const hasBills = months.some((m) => (m.billBreakdown?.length ?? 0) > 0);

    return (
        <div className="flex flex-col gap-0">
            <div className="flex items-start justify-between gap-3 px-1 pb-4">
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-content-primary">
                            Projeção mês a mês
                        </h2>
                        <div className="flex items-center gap-2">
                            <span className="flex items-center gap-1 text-xs text-content-muted">
                                <span className="h-2 w-2 rounded-full bg-info shrink-0" />
                                Parcelado
                            </span>
                            {hasRecurring && (
                                <span className="flex items-center gap-1 text-xs text-content-muted">
                                    <span className="h-2 w-2 rounded-full bg-info shrink-0" />
                                    Recorrente
                                </span>
                            )}
                            {hasBills && (
                                <span className="flex items-center gap-1 text-xs text-content-muted">
                                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: 'rgba(251,146,60,0.85)' }} />
                                    Contas
                                </span>
                            )}
                            {hasSimulated && (
                                <span className="flex items-center gap-1 text-xs text-content-muted">
                                    <span
                                        className="h-2 w-2 rounded-full shrink-0"
                                        style={{ backgroundColor: 'var(--theme-accent)' }}
                                    />
                                    Simulado
                                </span>
                            )}
                        </div>
                    </div>
                    {highestCombinedMonth?.combinedTotal > 0 && (
                        <p className="text-xs text-content-muted">
                            Pico{' '}
                            <span className="font-semibold" style={{ color: 'var(--theme-accentText)' }}>
                                {formatCurrencyBRL(highestCombinedMonth.combinedTotal)}
                            </span>
                            {' '}em {highestCombinedMonth.ym}
                        </p>
                    )}
                </div>

                <div
                    className="flex rounded-lg overflow-hidden border border-line shrink-0"
                >
                    {RANGE_OPTIONS.map(({ label, value }) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => onChangeMonthsAhead(value)}
                            className={`px-3 py-1.5 text-xs font-semibold transition ${
                                monthsAhead === value
                                    ? ''
                                    : 'text-content-muted hover:bg-surface-sunken'
                            }`}
                            style={monthsAhead === value ? {
                                backgroundColor: 'color-mix(in srgb, var(--theme-accent) 14%, transparent)',
                                color: 'var(--theme-accentText)',
                            } : {}}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="h-px bg-surface-sunken mb-1" />

            {!hasAny ? (
                <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        className="h-12 w-12 text-content-muted"
                        aria-hidden="true"
                    >
                        <path fillRule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5z" />
                    </svg>
                    <div>
                        <p className="text-sm font-medium text-content-muted">
                            Nenhum gasto projetado
                        </p>
                        <p className="text-xs text-content-muted mt-1">
                            Adicione parcelamentos, transações recorrentes ou simulações para visualizar
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-0 pt-1">
                    {visibleMonths.map((monthData, idx) => (
                        <ProjectionMonthBar
                            key={monthData.ym}
                            data={monthData}
                            maxValue={maxValue}
                            index={idx}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
