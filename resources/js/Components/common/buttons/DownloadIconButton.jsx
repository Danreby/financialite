import Button from '@/Components/ui/Button'
import Tooltip from '@/Components/common/Tooltip'

/** Botão de baixar arquivo, só com ícone. `icon` é um <path> em viewBox 16x16. */
export default function DownloadIconButton({ label, onClick, icon, loading = false, tooltipPosition = 'header' }) {
  return (
    <Tooltip label={label} position={tooltipPosition}>
      <Button
        variant="secondary"
        iconOnly
        aria-label={label}
        onClick={onClick}
        loading={loading}
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" className="h-[18px] w-[18px]" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
            {icon}
          </svg>
        }
      />
    </Tooltip>
  )
}
