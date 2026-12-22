import { useEffect, useRef } from 'react';
import cx from './cx';
import renderIcon from './renderIcon';

/**
 * Abas (role=tablist). Tab entra na aba ativa e as setas trocam de aba.
 * Cada aba aponta para o painel <TabPanel idPrefix value> do mesmo prefixo.
 * tabs: [{ value, label, icon }]
 */
export function Tabs({ tabs, value, onChange, label, idPrefix, className = '' }) {
    const refs = useRef({});
    const index = Math.max(0, tabs.findIndex((tab) => tab.value === value));

    // No celular as abas rolam de lado: a ativa precisa estar à vista, inclusive ao abrir pela URL.
    useEffect(() => {
        const tab = refs.current[value];
        const strip = tab?.closest('[data-tabs]');
        if (strip) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    }, [value]);

    const move = (event) => {
        const next = {
            ArrowRight: (index + 1) % tabs.length,
            ArrowLeft: (index - 1 + tabs.length) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        onChange?.(tabs[next].value);
        refs.current[tabs[next].value]?.focus();
    };

    return (
        <div data-tabs className={cx('relative overflow-x-auto border-b border-line', className)}>
            <div role="tablist" aria-label={label} onKeyDown={move} className="flex min-w-max gap-1">
                {tabs.map((tab, i) => {
                    const selected = i === index;
                    return (
                        <button
                            key={tab.value}
                            ref={(el) => (refs.current[tab.value] = el)}
                            type="button"
                            role="tab"
                            id={`${idPrefix}-aba-${tab.value}`}
                            aria-selected={selected}
                            aria-controls={`${idPrefix}-painel-${tab.value}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => onChange?.(tab.value)}
                            className={cx(
                                '-mb-px inline-flex h-11 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:-outline-offset-2',
                                selected ? 'border-theme-accent text-content-primary' : 'border-transparent text-content-muted hover:text-content-primary',
                            )}
                        >
                            {renderIcon(tab.icon, { className: 'h-4 w-4' })}
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/** Painel da aba ativa. Renderize só o da aba escolhida. */
export function TabPanel({ idPrefix, value, className = '', children }) {
    return (
        <div role="tabpanel" id={`${idPrefix}-painel-${value}`} aria-labelledby={`${idPrefix}-aba-${value}`} tabIndex={0} className={cx('rounded-card', className)}>
            {children}
        </div>
    );
}
