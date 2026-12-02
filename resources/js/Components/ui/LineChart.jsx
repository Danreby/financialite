/*
 * Baseado no componente Chart do Spell UI (spell.sh), licença MIT.
 * Portado para JSX e adaptado ao Financialite: tokens do tema no lugar das
 * cores fixas, degradê na cor da série, teclado, toque (pointer events),
 * prefers-reduced-motion, anúncio do ponto ativo e onSelect.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/Hooks/useMediaQuery';
import { formatCurrencyBRL } from '@/Lib/formatters';
import cx from './cx';

const VIEWBOX_W = 640;
const VIEWBOX_H = 220; // proporção padrão 640:220
const MIN_VIEWBOX_H = 110; // limite do achatamento quando há maxHeight
const PAD_Y_TOP = 24;
const PAD_Y_BOTTOM = 12;
const LINE_WIDTH = 2;
const CORNER_RADIUS = 2.5;
const TRANSITION = '200ms cubic-bezier(0.16, 1, 0.3, 1)';
const DOT_SHADOW = '0 0 0 2px rgb(var(--surface-raised)), 0 0 8px 2px rgb(0 0 0 / 0.12)';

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

/**
 * Gráfico de linha de uma série, em SVG, sem dependências.
 *
 * - data: números; labels: rótulos curtos do eixo x; tooltipLabels: rótulos
 *   completos da dica e do anúncio (cai em labels).
 * - color: qualquer cor CSS; o padrão é a série 1 do tema (`--chart-1`).
 * - details(index): linhas extras da dica, [{ label, value }].
 * - selectedIndex: ponto marcado (guia tracejada) e onde o cursor descansa.
 * - onSelect(index): clique, toque ou Enter/Espaço.
 * - zeroBaseline: a escala começa em zero (padrão: mínimo a máximo, como no original).
 * - maxHeight: altura máxima da área do gráfico em px; em contêiner largo a
 *   proporção alarga (o gráfico achata) em vez de crescer sem fim.
 * A dica fica sempre visível: no ponto de descanso (o último ou o marcado) e
 * segue o cursor, o dedo ou as setas.
 * Teclado: setas, Home e End movem o ponto ativo; a dica aparece com o foco.
 */
export default function LineChart({
    data = [],
    labels,
    tooltipLabels,
    name,
    label = 'Gráfico de linha',
    color = 'rgb(var(--chart-1))',
    width,
    formatValue = (value) => formatCurrencyBRL(value),
    details,
    defaultIndex,
    selectedIndex = -1,
    onSelect,
    showXAxis = true,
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
    const transition = animated && !reducedMotion ? TRANSITION : '0ms';
    const reactId = useId().replace(/:/g, '');
    const fillId = `${reactId}-fill`;
    const clipId = `${reactId}-clip`;
    const hintId = `${reactId}-hint`;
    const root = useRef(null);
    const tip = useRef(null);

    const lastIndex = Math.max(0, data.length - 1);
    const restIndex = selectedIndex >= 0 && selectedIndex <= lastIndex ? selectedIndex : clamp(defaultIndex ?? lastIndex, 0, lastIndex);
    const [activeIndex, setActiveIndex] = useState(restIndex);
    const [hovering, setHovering] = useState(false);
    const [focused, setFocused] = useState(false);
    const [containerWidth, setContainerWidth] = useState(width ?? VIEWBOX_W);
    const [tipHeight, setTipHeight] = useState(0);
    const hasPoints = data.length > 0;

    // Volta ao ponto de descanso quando os dados ou o mês marcado mudam.
    useEffect(() => {
        setActiveIndex(restIndex);
    }, [restIndex, data.length]);

    // Mede antes de pintar: a altura (com maxHeight) não pula na primeira tela.
    // Depende de hasPoints: sem dados o gráfico não monta o nó, e o observador
    // precisa ligar quando os dados chegam.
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
    const viewH = maxHeight && containerWidth > 0 && (containerWidth * VIEWBOX_H) / VIEWBOX_W > maxHeight
        ? Math.max(MIN_VIEWBOX_H, (VIEWBOX_W * maxHeight) / containerWidth)
        : VIEWBOX_H;

    const points = useMemo(() => {
        const n = data.length;
        if (n === 0) return [];
        const values = data.map((v) => Number(v) || 0);
        const minV = zeroBaseline ? Math.min(0, ...values) : Math.min(...values);
        const maxV = Math.max(...values);
        const range = maxV - minV || 1;
        const innerH = viewH - PAD_Y_TOP - PAD_Y_BOTTOM;
        return values.map((value, i) => ({
            value,
            index: i,
            x: n === 1 ? VIEWBOX_W / 2 : (i / (n - 1)) * VIEWBOX_W,
            y: PAD_Y_TOP + (1 - (value - minV) / range) * innerH,
        }));
    }, [data, zeroBaseline, viewH]);

    const { strokePath, fillPath } = useMemo(() => {
        if (points.length === 0) return { strokePath: '', fillPath: '' };
        const stroke = buildRoundedPath(points, CORNER_RADIUS);
        const first = points[0];
        const last = points[points.length - 1];
        const baseY = viewH - PAD_Y_BOTTOM;
        return { strokePath: stroke, fillPath: `${stroke} L${last.x.toFixed(3)} ${baseY} L${first.x.toFixed(3)} ${baseY} Z` };
    }, [points, viewH]);

    const axisVisible = showXAxis && Array.isArray(labels) && labels.length > 0;
    const tickIndices = useMemo(() => {
        if (!axisVisible) return [];
        const n = points.length;
        const maxFit = Math.max(2, Math.floor(containerWidth / 48));
        const count = Math.min(tickCount, maxFit, n);
        if (count <= 1) return [n - 1];
        // Passo fixo contado a partir do último ponto: espaçamento regular e o
        // ponto mais recente sempre rotulado.
        const step = Math.ceil((n - 1) / (count - 1));
        const ticks = [];
        for (let i = n - 1; i >= 0; i -= step) ticks.unshift(i);
        return ticks;
    }, [axisVisible, points.length, tickCount, containerWidth]);

    if (points.length === 0) return null;

    const active = points[clamp(activeIndex, 0, points.length - 1)];
    const indexFromPointer = (clientX) => {
        const rect = root.current.getBoundingClientRect();
        const rel = (clientX - rect.left) / rect.width;
        return clamp(Math.round(rel * (points.length - 1)), 0, points.length - 1);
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
        const n = points.length;
        let next = null;
        if (event.key === 'ArrowRight') next = Math.min(n - 1, active.index + 1);
        else if (event.key === 'ArrowLeft') next = Math.max(0, active.index - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = n - 1;
        else if ((event.key === 'Enter' || event.key === ' ') && onSelect) {
            event.preventDefault();
            onSelect(active.index);
            return;
        }
        if (next === null) return;
        event.preventDefault();
        setActiveIndex(next);
    };

    const fullLabel = (i) => tooltipLabels?.[i] ?? labels?.[i] ?? `Ponto ${i + 1}`;
    const extra = details ? details(active.index) ?? [] : [];

    const activeXPct = active.x / VIEWBOX_W;
    const activeYPct = active.y / viewH;
    const cursorPx = activeXPct * containerWidth;
    const containerHeight = (containerWidth * viewH) / VIEWBOX_W;
    const cursorYpx = activeYPct * containerHeight;
    const tooltipOnLeft = activeXPct > 0.5;
    // Centralizada no ponto, mas presa entre o topo e a base da área do gráfico.
    const tipTop = clamp(cursorYpx - tipHeight / 2, 0, Math.max(0, containerHeight - tipHeight));
    const marked = selectedIndex >= 0 && selectedIndex < points.length ? points[selectedIndex] : null;
    const guideTop = `${(PAD_Y_TOP / viewH) * 100}%`;
    const guideHeight = `${((viewH - PAD_Y_TOP - PAD_Y_BOTTOM / 2) / viewH) * 100}%`;
    const move = { transition: `transform ${transition}, opacity ${transition}`, willChange: 'transform' };

    return (
        <div
            style={{ maxWidth: width, '--lc-color': color }}
            className={cx('w-full select-none [--lc-fill-opacity:0.2] dark:[--lc-fill-opacity:0.3]', className)}
        >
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
                        <linearGradient id={fillId} x1={VIEWBOX_W / 2} y1={PAD_Y_TOP} x2={VIEWBOX_W / 2} y2={viewH} gradientUnits="userSpaceOnUse">
                            <stop style={{ stopColor: 'var(--lc-color)', stopOpacity: 'var(--lc-fill-opacity)' }} />
                            <stop offset="1" style={{ stopColor: 'var(--lc-color)', stopOpacity: 0 }} />
                        </linearGradient>
                        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                            <rect
                                x={0}
                                y={0}
                                width={VIEWBOX_W}
                                height={viewH}
                                style={{ transform: `scaleX(${activeXPct})`, transformOrigin: 'left center', transition: `transform ${transition}` }}
                            />
                        </clipPath>
                    </defs>
                    {showFill && <path d={fillPath} fill={`url(#${fillId})`} />}
                    {reveal ? (
                        <>
                            <path d={strokePath} style={{ stroke: 'rgb(var(--line-strong))' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            <g clipPath={`url(#${clipId})`}>
                                <path d={strokePath} style={{ stroke: 'var(--lc-color)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </g>
                        </>
                    ) : (
                        <path d={strokePath} style={{ stroke: 'var(--lc-color)' }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    )}
                </svg>

                {marked && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 border-l border-dashed opacity-70"
                        style={{
                            top: guideTop,
                            height: guideHeight,
                            borderColor: 'var(--lc-color)',
                            transform: `translate3d(${(marked.x / VIEWBOX_W) * containerWidth - 0.5}px, 0, 0)`,
                        }}
                    />
                )}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 rounded-full bg-line-strong"
                    style={{ width: LINE_WIDTH, top: guideTop, height: guideHeight, transform: `translate3d(${cursorPx - LINE_WIDTH / 2}px, 0, 0)`, ...move }}
                />
                {showDot && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-10 h-3 w-3 rounded-full"
                        style={{ background: 'var(--lc-color)', transform: `translate3d(${cursorPx - 6}px, ${cursorYpx - 6}px, 0)`, boxShadow: DOT_SHADOW, ...move }}
                    />
                )}
                <div
                    aria-hidden="true"
                    ref={tip}
                    className="pointer-events-none absolute left-0 top-0 z-20 grid min-w-[9rem] items-start gap-1.5 rounded-chip border border-line bg-surface-raised px-2.5 py-2 text-xs shadow-pop"
                    style={{
                        transform: tooltipOnLeft
                            ? `translate3d(calc(${cursorPx}px - 100% - 12px), ${tipTop}px, 0)`
                            : `translate3d(${cursorPx + 12}px, ${tipTop}px, 0)`,
                        ...move,
                    }}
                >
                    <div className="font-semibold text-content-primary">{fullLabel(active.index)}</div>
                    <div className="flex w-full items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: 'var(--lc-color)' }} />
                        <div className="flex flex-1 items-center justify-between gap-3 leading-none">
                            {name && <span className="whitespace-nowrap text-content-muted">{name}</span>}
                            <span className="ml-auto font-semibold tabular-nums text-content-primary">{formatValue(active.value, active.index)}</span>
                        </div>
                    </div>
                    {extra.map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-3 ps-[1.125rem] leading-none text-content-muted">
                            <span className="whitespace-nowrap">{row.label}</span>
                            <span className="tabular-nums text-content-secondary">{formatValue(row.value, active.index)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {axisVisible && (
                <div aria-hidden="true" className="relative mt-2 h-5">
                    {tickIndices.map((i) => (
                        <div
                            key={i}
                            className={cx(
                                'absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs leading-none tabular-nums',
                                i === active.index ? 'font-medium text-content-primary' : 'text-content-muted',
                            )}
                            style={{ left: `${(points[i].x / VIEWBOX_W) * 100}%` }}
                        >
                            {labels[i]}
                        </div>
                    ))}
                </div>
            )}

            <p id={hintId} className="sr-only">
                Use as setas para percorrer os pontos{onSelect ? ' e Enter para escolher um' : ''}.
            </p>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {focused
                    ? `${fullLabel(active.index)}: ${name ? `${name} ` : ''}${formatValue(active.value, active.index)}${extra.map((row) => `, ${row.label} ${formatValue(row.value, active.index)}`).join('')}`
                    : ''}
            </p>
        </div>
    );
}
