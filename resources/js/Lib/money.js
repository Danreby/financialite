/* Valores em reais digitados em campos de texto. */

/**
 * "1.500,50", "1500,50" e "1500.00" (como a API devolve) → número. Sem vírgula,
 * um único ponto seguido de uma ou duas casas é decimal; os demais são de milhar.
 * Vazio ou inválido devolve null.
 */
export function parseMoney(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  const text = String(raw ?? '').replace(/R\$|\s/g, '')
  if (!/^\d[\d.,]*$/.test(text)) return null
  const normalized = text.includes(',') || !/^\d+\.\d{1,2}$/.test(text) ? text.replace(/\./g, '').replace(',', '.') : text
  const value = Number(normalized)
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : null
}

/** "1500.00" → "1500,00" para preencher o campo. Zero e vazio ficam em branco. */
export function toMoneyInput(value) {
  const number = Number(value)
  return number ? number.toFixed(2).replace('.', ',') : ''
}
