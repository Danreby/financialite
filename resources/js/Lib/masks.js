/** Telefone brasileiro enquanto a pessoa digita: "(11) 91234-5678" ou "(11) 1234-5678". */
export function maskPhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 11)
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  const area = `(${digits.slice(0, 2)}) `
  const number = digits.slice(2)
  const split = digits.length === 11 ? 5 : 4
  return number.length <= split ? area + number : `${area}${number.slice(0, split)}-${number.slice(split)}`
}
