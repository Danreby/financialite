import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import MoneyText from './MoneyText';
import Skeleton from './Skeleton';
import cx from './cx';
import renderIcon from './renderIcon';

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };
const TONE_CLASS = { positive: 'text-success-strong', negative: 'text-danger-strong', neutral: 'text-content-muted', warning: 'text-warning-strong' };

/**
 * Indicador (KPI) como na referência: chip com ícone + rótulo, valor grande,
 * linha de variação com seta + texto + legenda.
 * - icon: componente lucide
 * - value: número (com `money`, vira MoneyText) ou nó pronto
 * - change: texto da variação ("+4,8%"); trend: up | down | flat | none (sem seta, para textos)
 * - tone: positive | negative | neutral | warning (padrão: up = positivo, down = negativo).
 *   Para gastos, subir é ruim: passe tone="negative" com trend="up".
 * - caption: "vs mês anterior"
 * - highlight: indicador principal (brilho e borda da paleta, rótulo na cor dela).
 *   O valor fica no texto neutro: um número rosa ou laranja se passaria por
 *   valor negativo/alerta, e a paleta nunca pode disfarçar um alerta.
 * O chip do ícone fica na cor da paleta; a variação continua com as cores semânticas.
 */
export default function StatCard({ label, value, money = false, icon, change, trend = 'flat', tone, caption, highlight = false, loading = false, className = '' }) {
    const resolvedTone = tone ?? (trend === 'up' ? 'positive' : trend === 'down' ? 'negative' : 'neutral');
    const TrendIcon = trend === 'none' ? null : TREND_ICON[trend] ?? Minus;
    const iconNode = renderIcon(icon);

    return (
        <div className={cx('surface-card flex flex-col gap-3 p-4', highlight && 'stat-hero', className)} aria-busy={loading || undefined}>
            <div className="flex items-center gap-2.5">
                {iconNode && <span className="icon-chip icon-chip-accent">{iconNode}</span>}
                <span className={cx('min-w-0 text-sm font-medium leading-tight', highlight ? 'font-semibold text-theme-accent' : 'text-content-secondary')}>{label}</span>
            </div>

            {loading ? (
                <div className="flex flex-col gap-2.5 py-1">
                    <span className="sr-only">Carregando {label}</span>
                    <Skeleton shape="block" className="h-7 w-32" />
                    <Skeleton className="w-40" />
                </div>
            ) : (
                <>
                    <div className="text-[1.625rem] font-semibold leading-8 tracking-tight text-content-primary tabular-nums">
                        {money ? <MoneyText value={value} /> : value}
                    </div>
                    {(change || caption) && (
                        <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
                            {change && (
                                <span className={cx('inline-flex shrink-0 items-center gap-0.5 font-semibold tabular-nums', TONE_CLASS[resolvedTone])}>
                                    {TrendIcon && <TrendIcon aria-hidden="true" className="h-3.5 w-3.5" />}
                                    {change}
                                </span>
                            )}
                            {caption && <span className="min-w-0 text-content-muted">{caption}</span>}
                        </p>
                    )}
                </>
            )}
        </div>
    );
}
