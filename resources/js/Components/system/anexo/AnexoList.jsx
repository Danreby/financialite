import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getFileIcon, getFileIconColor, DownloadIcon, TrashIcon, EyeIcon, LoadingSpinner } from '../../common/icons/FileIcons';

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

const AnexoItem = React.forwardRef(({
    anexo,
    onPreview,
    onDownload,
    onDelete,
    deleting = false,
}, ref) => {
    const canPreview = anexo.is_image || anexo.is_pdf;

    return (
        <motion.div
            ref={ref}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-surface-sunken rounded-lg sm:rounded-xl hover:bg-surface-sunken transition-colors"
        >
            <div
                className={`
                    flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-md sm:rounded-lg flex items-center justify-center
                    ${anexo.is_image ? 'bg-info-soft' : ''}
                    ${anexo.is_pdf ? 'bg-danger-soft' : ''}
                    ${anexo.is_spreadsheet ? 'bg-success-soft' : ''}
                    ${!anexo.is_image && !anexo.is_pdf && !anexo.is_spreadsheet ? 'bg-surface-sunken' : ''}
                `}
            >
                <span className={getFileIconColor(anexo.icon_type)}>
                    {getFileIcon(anexo.icon_type, 'w-4 h-4 sm:w-5 sm:h-5')}
                </span>
            </div>

            <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-content-primary truncate">
                    {anexo.original_name}
                </p>
                <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-content-muted">
                    <span>{anexo.formatted_size}</span>
                    <span>•</span>
                    <span className="hidden sm:inline">{formatDate(anexo.created_at)}</span>
                </div>
                {anexo.description && (
                    <p className="mt-0.5 text-xs text-content-secondary truncate">
                        {anexo.description}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                {canPreview && (
                    <button
                        type="button"
                        onClick={() => onPreview?.(anexo)}
                        className="p-1.5 sm:p-2 text-content-muted hover:text-info-strong rounded-md sm:rounded-lg hover:bg-info-soft transition-colors"
                        title="Visualizar"
                        aria-label="Visualizar"
                    >
                        <EyeIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => onDownload?.(anexo)}
                    className="p-1.5 sm:p-2 text-content-muted hover:text-success-strong rounded-md sm:rounded-lg hover:bg-success-soft transition-colors"
                    title="Baixar"
                    aria-label="Baixar"
                >
                    <DownloadIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                <button
                    type="button"
                    onClick={() => onDelete?.(anexo)}
                    disabled={deleting}
                    className="p-1.5 sm:p-2 text-content-muted hover:text-danger-strong rounded-md sm:rounded-lg hover:bg-danger-soft transition-colors disabled:opacity-50"
                    title="Remover"
                    aria-label="Remover"
                >
                    {deleting ? (
                        <LoadingSpinner className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    ) : (
                        <TrashIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    )}
                </button>
            </div>
        </motion.div>
    );
});

AnexoItem.displayName = 'AnexoItem';

export default function AnexoList({
    anexos = [],
    loading = false,
    onPreview,
    onDownload,
    onDelete,
    deletingId = null,
    emptyMessage = 'Nenhum anexo encontrado.',
    className = '',
}) {
    if (loading) {
        return (
            <div className={`flex items-center justify-center py-8 ${className}`}>
                <LoadingSpinner className="w-6 h-6 text-content-muted" />
                <span className="ml-2 text-sm text-content-muted">
                    Carregando anexos...
                </span>
            </div>
        );
    }

    if (!anexos || anexos.length === 0) {
        return (
            <div className={`text-center py-6 ${className}`}>
                <p className="text-sm text-content-muted">
                    {emptyMessage}
                </p>
            </div>
        );
    }

    return (
        <div className={`space-y-2 ${className}`}>
            <AnimatePresence mode="popLayout">
                {anexos.map((anexo) => (
                    <AnexoItem
                        key={anexo.id}
                        anexo={anexo}
                        onPreview={onPreview}
                        onDownload={onDownload}
                        onDelete={onDelete}
                        deleting={deletingId === anexo.id}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
}
