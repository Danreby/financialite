/*
 * Baseado no componente Chart do Spell UI (spell.sh), licença MIT.
 * Portado para JSX e adaptado ao Financialite: tokens do tema no lugar das
 * cores fixas, várias séries, eixo de valores com grade, degradê na cor da
 * série, teclado, toque (pointer events), prefers-reduced-motion, anúncio do
 * ponto ativo e onSelect.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/Hooks/useMediaQuery';
import { formatCurrencyBRL } from '@/Lib/formatters';
import cx from './cx';

const VIEWBOX_W = 640;
const VIEWBOX_H = 220; // proporção padrão 640:220
const MIN_VIEWBOX_H = 110; // limite do achatamento quando há maxHeight
const PAD_Y_TOP = 10;
const PAD_Y_BOTTOM = 2;
const CORNER_RADIUS = 2.5;
const CURSOR_WIDTH = 2;
const TRANSITION = '200ms cubic-bezier(0.16, 1, 0.3, 1)';
const TWEEN_MS = 650; // escala e pontos deslizam juntos quando os dados mudam
const DRAW_MS = 900; // a linha se desenha da esquerda para a direita
const DOT_SHADOW = '0 0 0 2px rgb(var(--surface-raised)), 0 0 8px 2px rgb(0 0 0 / 0.12)';

const compactBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 });
const formatAxisBRL = (value) => (value === 0 ? 'R$ 0' : compactBRL.format(value));

/** Polilinha com cantos levemente arredondados (curva quadrática em cada vértice). */
function buildRoundedPath(pts, radius) {
    if (pts.length === 0) return '';
    const f = (n) => n.toFixed(3);
    if (pts.length === 1) return `M${f(pts[0].x)} ${f(pts[0].y)}`;
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 1; i < pts.length - 1; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const next = pts[i + 1];
        const inDx = curr.x - prev.x;
        const inDy = curr.y - prev.y;
        const inLen = Math.hypot(inDx, inDy) || 1;
        const outDx = next.x - curr.x;
        const outDy = next.y - curr.y;
        const outLen = Math.hypot(outDx, outDy) || 1;
        const r = Math.min(radius, inLen / 2, outLen / 2);
        const bx = curr.x - (inDx / inLen) * r;
        const by = curr.y - (inDy / inLen) * r;
        const ax = curr.x + (outDx / outLen) * r;
        const ay = curr.y + (outDy / outLen) * r;
        d += ` L${f(bx)} ${f(by)} Q${f(curr.x)} ${f(curr.y)} ${f(ax)} ${f(ay)}`;
    }
    const last = pts[pts.length - 1];
    return `${d} L${f(last.x)} ${f(last.y)}`;
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const easeOutQuart = (t) => 1 - (1 - t) ** 4;
const EMPTY = [];

/** Escala "redonda" (passos 1, 2, 2,5, 5 × 10ⁿ) com cerca de `count` divisões. */
function niceScale(min, max, count) {
    let lo = min;
    let hi = max;
    if (hi <= lo) hi = lo + (lo === 0 ? 100 : Math.abs(lo));
    const raw = (hi - lo) / count;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const n = raw / mag;
    const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
    lo = Math.floor(lo / step) * step;
    hi = Math.ceil(hi / step) * step;
    const ticks = [];
    for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 100) / 100);
    return { min: lo, max: hi, ticks };
}

/**
 * Gráfico de linha em SVG, sem dependências, com uma ou mais séries.
 *
 * - series: [{ key, name, data, color, fill, width, hidden }]. `fill` desenha a
 *   área em degradê; `hidden` some com a série (ela sai da escala e esmaece).
 *   Sem `series`, usa `data`, `name` e `color` como uma série só.
 * - labels: rótulos curtos do eixo x; tooltipLabels: rótulos completos da dica.
 * - details(index): linhas extras da dica, [{ label, value }].
 * - showTotal: com duas ou mais séries visíveis, a dica soma o total.
 * - selectedIndex: ponto marcado (guia tracejada) e onde o cursor descansa.
 * - onSelect(index): clique, toque ou Enter/Espaço.
 * - zeroBaseline: a escala começa em zero (padrão: mínimo a máximo).
 * - showYAxis: grade horizontal com os valores à esquerda (formatAxis).
 * - maxHeight: altura máxima da área do gráfico em px; em contêiner largo a
 *   proporção alarga (o gráfico achata) em vez de crescer sem fim.
 *
 * Movimento: na primeira pintura as linhas se desenham da esquerda para a
 * direita, a área aparece, a grade e os rótulos entram em sequência e, no fim
 * do traço, surge o ponto do último valor. Quando os dados ou as séries
 * visíveis mudam, pontos e escala deslizam até os novos valores; quando muda a
 * quantidade de pontos (6 ↔ 12 meses), a linha se redesenha e a escala
 * desliza. A guia do ponto marcado cresce da base. Tudo desliga com prefers-reduced-motion ou animated={false}.
 * A dica, o cursor e os pontos aparecem só com o mouse (ou o dedo) sobre o
 * gráfico ou com foco de teclado, e seguem o cursor ou as setas. Fora disso
 * fica só a linha, mais a guia tracejada do mês marcado. Teclado: setas, Home
 * e End.
 */
export default function LineChart({
    series: seriesProp,
    data = EMPTY,
    labels,
    tooltipLabels,
    name,
    label = 'Gráfico de linha',
    color = 'rgb(var(--chart-1))',
    width,
    formatValue = (value) => formatCurrencyBRL(value),
    formatAxis = formatAxisBRL,
    details,
    showTotal = false,
    totalLabel = 'Total',
    defaultIndex,
    selectedIndex = -1,
    onSelect,
    showXAxis = true,
    showYAxis = true,
    yTickCount = 4,
    tickCount = 6,
    reveal = false,
    showFill = true,
    showDot = true,
    animated = true,
    zeroBaseline = false,
    maxHeight,
    className = '',
}) {
    const reducedMotion = usePrefersReducedMotion();
    const motion = animated && !reducedMotion;
    const transition = motion ? TRANSITION : '0ms';
    const reactId = useId().replace(/:/g, '');
    const clipId = `${reactId}-clip`;
    const hintId = `${reactId}-hint`;
    const root = useRef(null);
    const tip = useRef(null);

    const series = useMemo(
        () =>
            (seriesProp ?? [{ key: 'serie', name, data, color, fill: showFill }]).map((s, i) => ({
                key: s.key ?? `s${i}`,
                name: s.name,
                color: s.color ?? 'rgb(var(--chart-1))',
                fill: s.fill ?? (i === 0 && showFill),
                width: s.width ?? 2,
                hidden: !!s.hidden,
                values: (s.data ?? []).map((v) => Number(v) || 0),
            })),
        [seriesProp, name, data, color, showFill],
    );
    const visible = series.filter((s) => !s.hidden);
    const count = series.reduce((n, s) => Math.max(n, s.values.length), 0);

    // Escala-alvo: só as séries visíveis entram.
    const target = useMemo(() => {
        const shownSeries = series.filter((s) => !s.hidden);
        const pool = (shownSeries.length ? shownSeries : series).flatMap((s) => s.values);
        if (!pool.length) return { min: 0, max: 1, ticks: [0, 1] };
        const lo = zeroBaseline ? Math.min(0, ...pool) : Math.min(...pool);
        return niceScale(lo, Math.max(...pool), yTickCount);
    }, [series, zeroBaseline, yTickCount]);

    // Valores exibidos: interpolam do estado atual até o alvo (rAF).
    const [shown, setShown] = useState(() => ({ min: target.min, max: target.max, values: series.map((s) => s.values) }));
    const shownRef = useRef(shown);
    shownRef.current = shown;
    useEffect(() => {
        const to = { min: target.min, max: target.max, values: series.map((s) => s.values) };
        const from = shownRef.current;
        const sameShape = from.values.length === to.values.length && from.values.every((v, i) => v.length === to.values[i].length);
        if (!motion) {
            setShown(to);
            return undefined;
        }
        // Com outra quantidade de pontos (6 ↔ 12 meses) não há par para
        // interpolar: os valores trocam de uma vez (a linha se redesenha, ver
        // drawKey) e só a escala desliza.
        let frame;
        const start = performance.now();
        const step = (now) => {
            const t = easeOutQuart(Math.min(1, (now - start) / TWEEN_MS));
            const mix = (a, b) => a + (b - a) * t;
            setShown({
                min: mix(from.min, to.min),
                max: mix(from.max, to.max),
                values: sameShape ? to.values.map((vals, si) => vals.map((v, i) => mix(from.values[si][i], v))) : to.values,
            });
            if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
    }, [target, series, motion]);

    const lastIndex = Math.max(0, count - 1);
    const restIndex = selectedIndex >= 0 && selectedIndex <= lastIndex ? selectedIndex : clamp(defaultIndex ?? lastIndex, 0, lastIndex);
    const [activeIndex, setActiveIndex] = useState(restIndex);
    const [hovering, setHovering] = useState(false);
    const [focused, setFocused] = useState(false);
    const [containerWidth, setContainerWidth] = useState(width ?? VIEWBOX_W);
    const [tipHeight, setTipHeight] = useState(0);
    const hasPoints = count > 0;

    // Volta ao ponto de descanso quando os dados ou o mês marcado mudam.
    useEffect(() => {
        setActiveIndex(restIndex);
    }, [restIndex, count]);

    // Mede antes de pintar: a altura (com maxHeight) não pula na primeira tela.
    useLayoutEffect(() => {
        const node = root.current;
        if (!node) return undefined;
        const initial = node.getBoundingClientRect().width;
        if (initial) setContainerWidth(initial);
        if (typeof ResizeObserver === 'undefined') return undefined;
        const ro = new ResizeObserver((entries) => {
            const w = entries[0]?.contentRect.width;
            if (w) setContainerWidth(w);
        });
        ro.observe(node);
        return () => ro.disconnect();
    }, [hasPoints]);

    // Altura da dica, para mantê-la dentro da área do gráfico.
    useLayoutEffect(() => {
        const h = tip.current?.offsetHeight ?? 0;
        if (h !== tipHeight) setTipHeight(h);
    });

    // Altura do viewBox: 220 (640:220) ou menos, para caber em maxHeight.
    const viewH =
        maxHeight && containerWidth > 0 && (containerWidth * VIEWBOX_H) / VIEWBOX_W > maxHeight
            ? Math.max(MIN_VIEWBOX_H, (VIEWBOX_W * maxHeight) / containerWidth)
            : VIEWBOX_H;
    // Unidades do viewBox por pixel: traços com espessura exata em px.
    const unit = VIEWBOX_W / Math.max(1, containerWidth);
    const innerH = viewH - PAD_Y_TOP - PAD_Y_BOTTOM;
    const range = shown.max - shown.min || 1;
    const yOf = (value) => PAD_Y_TOP + (1 - (value - shown.min) / range) * innerH;
    const xOf = (i) => (count === 1 ? VIEWBOX_W / 2 : (i / (count - 1)) * VIEWBOX_W);
    const baseY = viewH - PAD_Y_BOTTOM;

    const drawn = series.map((s, si) => {
        const pts = (shown.values[si] ?? s.values).map((value, i) => ({ value, index: i, x: xOf(i), y: yOf(value) }));
        const stroke = buildRoundedPath(pts, CORNER_RADIUS);
        const fill = pts.length ? `${stroke} L${pts[pts.length - 1].x.toFixed(3)} ${baseY} L${pts[0].x.toFixed(3)} ${baseY} Z` : '';
        return { ...s, pts, stroke, fillPath: fill };
    });

    const axisVisible = showXAxis && Array.isArray(labels) && labels.length > 0;
    const tickIndices = useMemo(() => {
        if (!axisVisible) return [];
        const maxFit = Math.max(2, Math.floor(containerWidth / 48));
        const n = Math.min(tickCount, maxFit, count);
        if (n <= 1) return [count - 1];
        // Passo fixo contado a partir do último ponto: o mais recente sempre rotulado.
        const step = Math.ceil((count - 1) / (n - 1));
        const ticks = [];
        for (let i = count - 1; i >= 0; i -= step) ticks.unshift(i);
        return ticks;
    }, [axisVisible, count, tickCount, containerWidth]);

    if (!hasPoints) return null;

    const active = clamp(activeIndex, 0, count - 1);
    // Dica, cursor e pontos só aparecem com o mouse em cima ou com foco de teclado.
    const engaged = hovering || focused;
    const activeX = xOf(active);
    const visibleDrawn = drawn.filter((s) => !s.hidden);
    const activeYs = visibleDrawn.map((s) => s.pts[active]?.y ?? baseY);
    const topY = activeYs.length ? Math.min(...activeYs) : baseY;

    const indexFromPointer = (clientX) => {
        const rect = root.current.getBoundingClientRect();
        const rel = (clientX - rect.left) / rect.width;
        return clamp(Math.round(rel * (count - 1)), 0, count - 1);
    };
    const onPointerMove = (event) => {
        if (!root.current) return;
        setHovering(true);
        setActiveIndex(indexFromPointer(event.clientX));
    };
    // `focused` só vale para foco de teclado (:focus-visible): depois de um
    // clique, sair com o mouse devolve a dica ao ponto de descanso.
    const onPointerLeave = () => {
        setHovering(false);
        if (!focused) setActiveIndex(restIndex);
    };
    const onClick = (event) => {
        if (!onSelect || !root.current) return;
        const index = indexFromPointer(event.clientX);
        setActiveIndex(index);
        onSelect(index);
    };
    const onKeyDown = (event) => {
        let next = null;
        if (event.key === 'ArrowRight') next = Math.min(count - 1, active + 1);
        else if (event.key === 'ArrowLeft') next = Math.max(0, active - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = count - 1;
        else if ((event.key === 'Enter' || event.key === ' ') && onSelect) {
            event.preventDefault();
            onSelect(active);
            return;
        }
        if (next === null) return;
        event.preventDefault();
        setActiveIndex(next);
    };

    const fullLabel = (i) => tooltipLabels?.[i] ?? labels?.[i] ?? `Ponto ${i + 1}`;
    // A dica mostra os valores reais, não os interpolados.
    const rows = visible.map((s) => ({ key: s.key, name: s.name, color: s.color, value: s.values[active] ?? 0 }));
    const total = showTotal && rows.length > 1 ? rows.reduce((sum, r) => sum + r.value, 0) : null;
    const extra = details ? details(active) ?? [] : [];

    const activeXPct = activeX / VIEWBOX_W;
    const cursorPx = activeXPct * containerWidth;
    const containerHeight = (containerWidth * viewH) / VIEWBOX_W;
    const pxOfY = (y) => (y / viewH) * containerHeight;
    const tooltipOnLeft = activeXPct > 0.5;
    // Centralizada no ponto mais alto, mas presa entre o topo e a base da área.
    const tipTop = clamp(pxOfY(topY) - tipHeight / 2, 0, Math.max(0, containerHeight - tipHeight));
    const marked = selectedIndex >= 0 && selectedIndex < count ? xOf(selectedIndex) : null;
    const markColor = visible[0]?.color ?? color;
    const guideTop = `${(PAD_Y_TOP / viewH) * 100}%`;
    const guideHeight = `${((viewH - PAD_Y_TOP - PAD_Y_BOTTOM) / viewH) * 100}%`;
    const move = { transition: `transform ${transition}, opacity ${transition}`, willChange: 'transform' };
    const drawIn = motion ? { animation: `lc-draw ${DRAW_MS}ms cubic-bezier(0.16, 1, 0.3, 1) both` } : undefined;
    const fadeIn = motion ? { animation: 'lc-fade 600ms ease-out 250ms both' } : undefined;
    // Grade, valores e meses entram em sequência (só opacidade: a posição já usa transform).
    const stagger = (i, base = 0) => (motion ? { animation: `lc-fade 420ms ease-out ${base + i * 45}ms both` } : undefined);
    // Ponto do último mês: aparece quando a linha termina de se desenhar.
    const popIn = motion ? { animation: `lc-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) ${DRAW_MS - 250}ms both` } : undefined;
    const growIn = motion ? { animation: 'lc-grow 380ms cubic-bezier(0.16, 1, 0.3, 1) both' } : undefined;
    // A linha se redesenha quando muda a quantidade de pontos (6 ↔ 12 meses).
    const drawKey = count;
    const longestTick = target.ticks.map((t) => formatAxis(t)).reduce((a, b) => (b.length > a.length ? b : a), '');

    const strokeProps = (s) => ({
        d: s.stroke,
        strokeWidth: s.width * unit,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        pathLength: 1,
        strokeDasharray: 1,
    });

    return (
        <div style={{ maxWidth: width }} className={cx('w-full select-none [--lc-fill-opacity:0.18] dark:[--lc-fill-opacity:0.28]', className)}>
            <div className={cx('grid', showYAxis ? 'grid-cols-[auto_minmax(0,1fr)] gap-x-3' : 'grid-cols-1')}>
                {showYAxis && (
                    <div aria-hidden="true" className="relative">
                        <span className="invisible block h-0 overflow-hidden whitespace-nowrap text-xs tabular-nums">{longestTick}</span>
                        {target.ticks.map((t, i) => (
                            <span
                                key={`${t}-${drawKey}`}
                                className="absolute right-0 top-0 whitespace-nowrap text-xs leading-none tabular-nums text-content-muted"
                                style={{ transform: `translateY(calc(${pxOfY(yOf(t))}px - 50%))`, ...stagger(target.ticks.length - 1 - i) }}
                            >
                                {formatAxis(t)}
                            </span>
                        ))}
                    </div>
                )}

                <div
                    ref={root}
                    role="group"
                    aria-roledescription="gráfico"
                    aria-label={label}
                    aria-describedby={hintId}
                    tabIndex={0}
                    onPointerMove={onPointerMove}
                    onPointerDown={onPointerMove}
                    onPointerLeave={onPointerLeave}
                    onPointerCancel={onPointerLeave}
                    onClick={onClick}
                    onKeyDown={onKeyDown}
                    style={{ aspectRatio: `${VIEWBOX_W} / ${viewH}` }}
                    onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
                    onBlur={() => {
                        setFocused(false);
                        if (!hovering) setActiveIndex(restIndex);
                    }}
                    className={cx(
                        'relative w-full rounded-chip outline-none [touch-action:pan-y]',
                        'focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-4 focus-visible:ring-offset-surface-raised',
                        onSelect && 'cursor-pointer',
                    )}
                >
                    <svg
                        aria-hidden="true"
                        width="100%"
                        height="100%"
                        viewBox={`0 0 ${VIEWBOX_W} ${viewH}`}
                        fill="none"
                        preserveAspectRatio="xMidYMid meet"
                        style={{ overflow: 'visible' }}
                    >
                        <defs>
                            {drawn.map((s) =>
                                s.fill ? (
                                    <linearGradient key={s.key} id={`${reactId}-fill-${s.key}`} x1="0" y1={PAD_Y_TOP} x2="0" y2={baseY} gradientUnits="userSpaceOnUse">
                                        <stop style={{ stopColor: s.color, stopOpacity: 'var(--lc-fill-opacity)' }} />
                                        <stop offset="1" style={{ stopColor: s.color, stopOpacity: 0 }} />
                                    </linearGradient>
                                ) : null,
                            )}
                            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                                <rect
                                    x={0}
                                    y={0}
                                    width={VIEWBOX_W}
                                    height={viewH}
                                    style={{ transform: `scaleX(${engaged ? activeXPct : 1})`, transformOrigin: 'left center', transition: `transform ${transition}` }}
                                />
                            </clipPath>
                        </defs>

                        {showYAxis &&
                            target.ticks.map((t, i) => (
                                <line
                                    key={`${t}-${drawKey}`}
                                    x1={0}
                                    x2={VIEWBOX_W}
                                    y1={yOf(t)}
                                    y2={yOf(t)}
                                    strokeWidth={unit}
                                    style={{ stroke: t === 0 ? 'rgb(var(--line-strong))' : 'var(--chart-grid)', ...stagger(target.ticks.length - 1 - i) }}
                                />
                            ))}

                        {/* Ordem inversa: a primeira série (a principal) fica por cima. */}
                        {[...drawn].reverse().map((s) => (
                            <g
                                key={`${s.key}-${drawKey}`}
                                style={{ opacity: s.hidden ? 0 : 1, transition: `opacity ${motion ? '300ms ease-out' : '0ms'}` }}
                            >
                                {s.fill && <path d={s.fillPath} fill={`url(#${reactId}-fill-${s.key})`} style={fadeIn} />}
                                {reveal ? (
                                    <>
                                        <path {...strokeProps(s)} style={{ stroke: 'rgb(var(--line-strong))', ...drawIn }} />
                                        <g clipPath={`url(#${clipId})`}>
                                            <path {...strokeProps(s)} style={{ stroke: s.color, ...drawIn }} />
                                        </g>
                                    </>
                                ) : (
                                    <path {...strokeProps(s)} style={{ stroke: s.color, ...drawIn }} />
                                )}
                            </g>
                        ))}
                    </svg>

                    {marked !== null && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0"
                            style={{
                                top: guideTop,
                                height: guideHeight,
                                transform: `translate3d(${(marked / VIEWBOX_W) * containerWidth - 0.5}px, 0, 0)`,
                            }}
                        >
                            <div
                                key={`${selectedIndex}-${drawKey}`}
                                className="h-full origin-bottom border-l border-dashed opacity-70"
                                style={{ borderColor: markColor, ...growIn }}
                            />
                        </div>
                    )}
                    {showDot &&
                        visibleDrawn.map((s) => {
                            const last = s.pts[count - 1];
                            if (!last) return null;
                            return (
                                <div
                                    key={`end-${s.key}-${drawKey}`}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5"
                                    style={{
                                        transform: `translate3d(${(last.x / VIEWBOX_W) * containerWidth - 5}px, ${pxOfY(last.y) - 5}px, 0)`,
                                        opacity: engaged ? 0 : 1,
                                        transition: `opacity ${transition}`,
                                    }}
                                >
                                    <span className="block h-full w-full rounded-full" style={{ background: s.color, boxShadow: DOT_SHADOW, ...popIn }} />
                                </div>
                            );
                        })}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 rounded-full bg-line-strong"
                        style={{ width: CURSOR_WIDTH, top: guideTop, height: guideHeight, transform: `translate3d(${cursorPx - CURSOR_WIDTH / 2}px, 0, 0)`, opacity: engaged ? 1 : 0, ...move }}
                    />
                    {showDot &&
                        visibleDrawn.map((s) => (
                            <div
                                key={s.key}
                                aria-hidden="true"
                                className="pointer-events-none absolute left-0 top-0 z-10 h-3 w-3 rounded-full"
                                style={{
                                    background: s.color,
                                    transform: `translate3d(${cursorPx - 6}px, ${pxOfY(s.pts[active]?.y ?? baseY) - 6}px, 0)`,
                                    boxShadow: DOT_SHADOW,
                                    opacity: engaged ? 1 : 0,
                                    ...move,
                                }}
                            />
                        ))}
                    <div
                        aria-hidden="true"
                        ref={tip}
                        className="pointer-events-none absolute left-0 top-0 z-20 grid min-w-[10rem] items-start gap-1.5 rounded-chip border border-line bg-surface-raised px-2.5 py-2 text-xs shadow-pop"
                        style={{
                            transform: tooltipOnLeft
                                ? `translate3d(calc(${cursorPx}px - 100% - 14px), ${tipTop}px, 0)`
                                : `translate3d(${cursorPx + 14}px, ${tipTop}px, 0)`,
                            opacity: engaged ? 1 : 0,
                            ...move,
                        }}
                    >
                        <div className="font-semibold text-content-primary">{fullLabel(active)}</div>
                        {rows.map((row) => (
                            <div key={row.key} className="flex w-full items-center gap-2">
                                <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: row.color }} />
                                <div className="flex flex-1 items-center justify-between gap-3 leading-none">
                                    {row.name && <span className="whitespace-nowrap text-content-muted">{row.name}</span>}
                                    <span className="ml-auto font-semibold tabular-nums text-content-primary">{formatValue(row.value, active)}</span>
                                </div>
                            </div>
                        ))}
                        {total !== null && (
                            <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-line ps-[1.125rem] pt-1.5 leading-none">
                                <span className="whitespace-nowrap text-content-secondary">{totalLabel}</span>
                                <span className="font-semibold tabular-nums text-content-primary">{formatValue(total, active)}</span>
                            </div>
                        )}
                        {extra.map((row) => (
                            <div key={row.label} className="flex items-center justify-between gap-3 ps-[1.125rem] leading-none text-content-muted">
                                <span className="whitespace-nowrap">{row.label}</span>
                                <span className="tabular-nums text-content-secondary">{formatValue(row.value, active)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {axisVisible && (
                    <>
                        {showYAxis && <span aria-hidden="true" />}
                        <div aria-hidden="true" className="relative mt-2 h-5">
                            {tickIndices.map((i, n) => (
                                <div
                                    key={`${i}-${drawKey}`}
                                    className={cx(
                                        'absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs leading-none tabular-nums transition-colors duration-150',
                                        engaged && i === active ? 'font-medium text-content-primary' : 'text-content-muted',
                                    )}
                                    style={{ left: `${(xOf(i) / VIEWBOX_W) * 100}%`, ...stagger(n, 120) }}
                                >
                                    {labels[i]}
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <p id={hintId} className="sr-only">
                Use as setas para percorrer os pontos{onSelect ? ' e Enter para escolher um' : ''}.
            </p>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {focused
                    ? `${fullLabel(active)}: ${rows.map((r) => `${r.name ? `${r.name} ` : ''}${formatValue(r.value, active)}`).join(', ')}${
                          total !== null ? `, ${totalLabel} ${formatValue(total, active)}` : ''
                      }${extra.map((row) => `, ${row.label} ${formatValue(row.value, active)}`).join('')}`
                    : ''}
            </p>
        </div>
    );
}
