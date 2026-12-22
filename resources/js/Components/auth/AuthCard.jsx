/** Cartão das telas de entrada: título (h1), apoio, conteúdo e rodapé com o link para a outra tela. */
export default function AuthCard({ title, subtitle, footer, children }) {
  return (
    <main className="w-full max-w-[26rem]">
      <p className="mb-5 text-center text-sm font-semibold tracking-tight text-content-secondary">Financialite</p>
      <div className="surface-card p-6 sm:p-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-content-primary text-balance">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm leading-6 text-content-muted text-pretty">{subtitle}</p>}
        </header>
        {children}
      </div>
      {footer && <p className="mt-5 text-center text-sm text-content-muted">{footer}</p>}
    </main>
  )
}

export const authLinkClass = 'rounded font-medium text-theme-accent underline-offset-2 hover:underline'

/** Linha com texto no meio, entre o Google e o formulário. */
export function AuthDivider({ children }) {
  return (
    <p className="my-6 flex items-center gap-3 text-xs text-content-muted">
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </p>
  )
}
