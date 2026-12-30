/** Erros de validação do Laravel (422) como { campo: 'primeira mensagem' }. */
export function fieldErrors(error) {
  const errors = error?.response?.data?.errors ?? {}
  return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] : messages]))
}

/**
 * O que mostrar ao usuário: o primeiro erro de validação, a mensagem do domínio
 * (`error`, dos nossos controllers) ou a do framework (`message`).
 */
export function errorMessage(error, fallback) {
  const data = error?.response?.data
  return Object.values(fieldErrors(error))[0] ?? data?.error ?? data?.message ?? fallback
}

/** Leva o foco ao primeiro campo (atributo `name`) que voltou com erro. */
export function focusFirstError(form, errors) {
  const first = [...(form?.elements ?? [])].find((field) => field.name && errors[field.name])
  first?.focus()
}
