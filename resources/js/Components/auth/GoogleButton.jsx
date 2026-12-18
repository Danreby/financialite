import React from 'react'

const GoogleLogo = () => (
  <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
)

// Pílula provisória (carregando ou sem Google) nas cores do botão oficial:
// preta no escuro (filled_black), branca com contorno no claro (outline).
const PLACEHOLDER = {
  dark: 'border-white/10 bg-[#131314] text-[#e3e3e3]',
  light: 'border-[#747775] bg-white text-[#1f1f1f]',
}
const PLACEHOLDER_HOVER = { dark: 'hover:bg-[#1f1f20]', light: 'hover:bg-[#f2f2f2]' }
const OVERLAY = { dark: 'bg-[#131314]/90 text-[#e3e3e3]', light: 'bg-white/90 text-[#1f1f1f]' }

/**
 * Botão de login com Google na largura da coluna. O botão clicável é o oficial
 * do Google, desenhado pelo useGoogleAuth dentro de `containerRef` (pílula de
 * 44px, preta no escuro e branca no claro: `appearance`). Enquanto ele carrega
 * aparece uma pílula do mesmo tamanho com o mesmo texto, para a página não
 * pular; se o Google não carregar, essa pílula vira um botão que explica o
 * problema.
 *
 * O contêiner do botão declara `color-scheme: light`. Em produção o Google
 * desenha o botão num iframe de página clara; dentro de uma página com
 * `color-scheme: dark`, o Chrome pinta o fundo desse iframe de branco e aparece
 * um retângulo branco em volta da pílula. Com o mesmo esquema dos dois lados o
 * iframe fica transparente.
 */
export default function GoogleButton({
  containerRef,
  status = 'loading',
  isLoading = false,
  disabled = false,
  label = 'Fazer login com o Google',
  appearance = 'dark',
  onUnavailable,
  className = '',
}) {
  const ready = status === 'ready'
  const look = appearance === 'light' ? 'light' : 'dark'
  const placeholder = `inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border px-4 text-sm font-medium ${PLACEHOLDER[look]}`

  return (
    <div className={`relative h-11 w-full max-w-[400px] ${className}`} aria-busy={isLoading || status === 'loading' || undefined}>
      <div
        ref={containerRef}
        className={`flex h-11 w-full items-center justify-center [color-scheme:light] ${ready ? '' : 'pointer-events-none absolute inset-0 opacity-0'}`}
      />

      {status === 'loading' && (
        <div aria-hidden="true" className={`${placeholder} absolute inset-0 animate-pulse`}>
          <GoogleLogo />
          <span>{label}</span>
        </div>
      )}

      {status === 'error' && (
        <button
          type="button"
          onClick={onUnavailable}
          className={`${placeholder} ${PLACEHOLDER_HOVER[look]} absolute inset-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised`}
        >
          <GoogleLogo />
          <span>{label}</span>
        </button>
      )}

      {(isLoading || (disabled && ready)) && (
        <div className={`absolute inset-0 z-10 inline-flex items-center justify-center gap-2 rounded-full text-sm ${OVERLAY[look]}`}>
          {isLoading && (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span role="status">Conectando com o Google…</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}
