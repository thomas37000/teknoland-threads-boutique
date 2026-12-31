export const STOCK_DISTRIBUTOR_FIELD = 'Total Stock distributeur' as const

export type StockRecord = {
  id: string
  fields: Partial<Record<'Distributeur' | 'Total Vinyles' | typeof STOCK_DISTRIBUTOR_FIELD | 'Dernier relevé stock', unknown>>
}

export function formatStockValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) {
    const values = value.map(formatStockValue).filter((item) => item !== '—')
    return values.length ? values.join(', ') : '—'
  }
  if (typeof value === 'number') return new Intl.NumberFormat('fr-FR').format(value)
  if (typeof value === 'object') {
    const item = value as Record<string, unknown>
    return formatStockValue(item.name ?? item.label ?? item.value ?? item.text)
  }
  return String(value)
}

export function stockValueToNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NEGATIVE_INFINITY
  if (Array.isArray(value)) {
    return value.length === 1 ? stockValueToNumber(value[0]) : Number.NEGATIVE_INFINITY
  }
  if (value !== null && typeof value === 'object') {
    const item = value as Record<string, unknown>
    const nestedValue = item.name ?? item.label ?? item.value ?? item.text
    return nestedValue === undefined ? Number.NEGATIVE_INFINITY : stockValueToNumber(nestedValue)
  }
  if (typeof value !== 'string') return Number.NEGATIVE_INFINITY

  const compact = value.trim().replace(/\s/g, '')
  if (!compact) return Number.NEGATIVE_INFINITY

  let normalized = compact
  const lastComma = compact.lastIndexOf(',')
  const lastDot = compact.lastIndexOf('.')

  if (lastComma !== -1 && lastDot !== -1) {
    normalized = lastComma > lastDot
      ? compact.replace(/\./g, '').replace(',', '.')
      : compact.replace(/,/g, '')
  } else if (lastComma !== -1) {
    normalized = /^-?\d{1,3}(,\d{3})+$/.test(compact)
      ? compact.replace(/,/g, '')
      : compact.replace(',', '.')
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(compact)) {
    normalized = compact.replace(/\./g, '')
  }

  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY
}

function isTotalRow(record: StockRecord): boolean {
  return formatStockValue(record.fields.Distributeur).trim().toLowerCase() === 'total'
}

export function sortStockRecords(records: StockRecord[]): StockRecord[] {
  return [...records].sort((a, b) => {
    const aTotal = isTotalRow(a)
    const bTotal = isTotalRow(b)
    if (aTotal !== bTotal) return aTotal ? -1 : 1

    const aValue = stockValueToNumber(a.fields[STOCK_DISTRIBUTOR_FIELD])
    const bValue = stockValueToNumber(b.fields[STOCK_DISTRIBUTOR_FIELD])
    if (aValue === bValue) return 0
    return aValue > bValue ? -1 : 1
  })
}
