/**
 * O servidor manda os erros de login e cadastro no campo `email`. Alguns pedem
 * um aviso com atalho em vez do texto embaixo do campo.
 * @returns {'google-only' | 'google-linked' | 'registered' | 'throttle' | null}
 */
export function authErrorType(message) {
  const text = message?.toLowerCase() ?? ''
  if (text === 'google_only_account' || text.includes('vinculado apenas ao google')) return 'google-only'
  if (text.includes('conta google') || text.includes('entrar com google')) return 'google-linked'
  if (text.includes('já está cadastrado') || text.includes('redefina sua senha')) return 'registered'
  if (text.includes('tentativas') || text.includes('segundos')) return 'throttle'
  return null
}
