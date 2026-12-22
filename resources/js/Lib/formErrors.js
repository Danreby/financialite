/** Erros de validação do Laravel (422) como { campo: 'primeira mensagem' }. */
export function fieldErrors(error) {
  const errors = error?.response?.data?.errors ?? {}
  return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] : messages]))
}

/** Mensagem geral da resposta, ou `fallback` quando não veio nenhuma. */
export const errorMessage = (error, fallback) => error?.response?.data?.error ?? error?.response?.data?.message ?? fallback
