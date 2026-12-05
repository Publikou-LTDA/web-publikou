/** CNPJ with letters (from 2026) or digits: 12 alphanumeric characters and 2 check digits, same rule as the backend. */
export function normalizeCnpj(value: string) {
  return value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 14)
}

/** 00.000.000/0000-00 while typing. */
export function formatCnpj(value: string) {
  const v = normalizeCnpj(value)
  const parts = [v.slice(0, 2), v.slice(2, 5), v.slice(5, 8), v.slice(8, 12), v.slice(12, 14)]
  let out = parts[0]
  if (parts[1]) out += `.${parts[1]}`
  if (parts[2]) out += `.${parts[2]}`
  if (parts[3]) out += `/${parts[3]}`
  if (parts[4]) out += `-${parts[4]}`
  return out
}

/** Module 11 with each character worth its ASCII code minus 48 (so letters count too). */
export function isValidCnpj(value: string) {
  const v = normalizeCnpj(value)
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(v) || /^(.)\1+$/.test(v)) return false
  const digit = (base: string) => {
    const weights = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const sum = base.split("").reduce((acc, ch, i) => acc + (ch.charCodeAt(0) - 48) * weights[i], 0)
    const rest = sum % 11
    return rest < 2 ? 0 : 11 - rest
  }
  const d1 = digit(v.slice(0, 12))
  const d2 = digit(v.slice(0, 12) + d1)
  return v.endsWith(`${d1}${d2}`)
}
