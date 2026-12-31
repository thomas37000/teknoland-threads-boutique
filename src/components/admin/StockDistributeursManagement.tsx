import { useQuery } from '@tanstack/react-query'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { RefreshCw } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const FIELD_NAMES = ['Distributeur', 'Total Vinyles', 'Total Stock distributeur', 'Dernier relevé stock'] as const

type StockField = typeof FIELD_NAMES[number]
type StockRecord = {
  id: string
  fields: Partial<Record<StockField, unknown>>
}
type StockResponse = { records: StockRecord[] }

async function fetchStockDistributeurs(): Promise<StockResponse> {
  const { data, error } = await supabase.functions.invoke('stock-distributeurs', { body: {} })
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => ({}))
      const message = [details.error, details.details]
        .filter(Boolean)
        .map((value) => typeof value === 'string' ? value : JSON.stringify(value))
        .join(' : ')
      throw new Error(message || error.message)
    }
    throw error
  }
  if (data?.error) throw new Error(data.error)
  return data
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) {
    const values = value.map(formatValue).filter((item) => item !== '—')
    return values.length ? values.join(', ') : '—'
  }
  if (typeof value === 'number') return new Intl.NumberFormat('fr-FR').format(value)
  if (typeof value === 'object') {
    const item = value as Record<string, unknown>
    return formatValue(item.name ?? item.label ?? item.value ?? item.text)
  }
  return String(value)
}

function formatDate(value: unknown): string {
  const text = formatValue(value)
  if (text === '—') return text
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return text
  const hasTime = text.includes('T') || /\d{1,2}:\d{2}/.test(text)
  return date.toLocaleString('fr-FR', hasTime
    ? { dateStyle: 'short', timeStyle: 'short' }
    : { dateStyle: 'short' })
}

function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NEGATIVE_INFINITY
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/\s/g, '').replace(',', '.'))
    return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY
  }
  return Number.NEGATIVE_INFINITY
}

function isTotalRow(record: StockRecord): boolean {
  return formatValue(record.fields['Distributeur']).trim().toLowerCase() === 'total'
}

function sortRecords(records: StockRecord[]): StockRecord[] {
  return [...records].sort((a, b) => {
    const aTotal = isTotalRow(a)
    const bTotal = isTotalRow(b)
    if (aTotal !== bTotal) return aTotal ? -1 : 1
    return toNumber(b.fields['Total Stock distributeur']) - toNumber(a.fields['Total Stock distributeur'])
  })
}

export default function StockDistributeursManagement() {
  const query = useQuery<StockResponse>({
    queryKey: ['admin-stock-distributeurs'],
    queryFn: fetchStockDistributeurs,
  })
  const records = sortRecords(query.data?.records ?? [])

  return (
    <section aria-labelledby="stock-distributeurs-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="stock-distributeurs-title" className="text-2xl font-bold">Stock Distributeurs</h2>
          <p className="mt-1 text-muted-foreground">Table Airtable Stock Distributeurs · lecture seule</p>
        </div>
        <Button type="button" variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`} />
          Actualiser
        </Button>
      </div>

      {query.isPending && <p role="status">Chargement du stock des distributeurs…</p>}

      {query.isError && (
        <div className="rounded-lg border border-destructive/30 p-4">
          <p role="alert" className="text-destructive">Impossible de charger le stock : {query.error.message}</p>
          <Button type="button" variant="outline" className="mt-3" onClick={() => query.refetch()}>
            Réessayer
          </Button>
        </div>
      )}

      {query.isSuccess && records.length === 0 && (
        <p className="text-muted-foreground">Aucun relevé de stock distributeur dans Airtable.</p>
      )}

      {records.length > 0 && (
        <>
          <p aria-live="polite" className="mb-4 text-sm text-muted-foreground">
            {records.length} distributeur{records.length > 1 ? 's' : ''}
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  {FIELD_NAMES.map((name) => <TableHead key={name} className="whitespace-nowrap">{name}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    {FIELD_NAMES.map((name) => (
                      <TableCell key={name} className={name === 'Dernier relevé stock' ? 'whitespace-nowrap' : 'min-w-32'}>
                        {name === 'Dernier relevé stock' ? formatDate(record.fields[name]) : formatValue(record.fields[name])}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </section>
  )
}
