import { useQuery } from '@tanstack/react-query'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { ArrowDown, RefreshCw } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatStockValue, sortStockRecords, STOCK_DISTRIBUTOR_FIELD, type StockRecord } from '@/lib/stock-distributeurs'

const FIELD_NAMES = ['Distributeur', 'Total Vinyles', 'Total Stock distributeur', 'Dernier relevé stock'] as const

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

function formatDate(value: unknown): string {
  const text = formatStockValue(value)
  if (text === '—') return text
  const date = new Date(text)
  if (Number.isNaN(date.getTime())) return text
  const hasTime = text.includes('T') || /\d{1,2}:\d{2}/.test(text)
  return date.toLocaleString('fr-FR', hasTime
    ? { dateStyle: 'short', timeStyle: 'short' }
    : { dateStyle: 'short' })
}

export default function StockDistributeursManagement() {
  const query = useQuery<StockResponse>({
    queryKey: ['admin-stock-distributeurs'],
    queryFn: fetchStockDistributeurs,
  })
  const records = sortStockRecords(query.data?.records ?? [])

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
                  {FIELD_NAMES.map((name) => (
                    <TableHead
                      key={name}
                      className="whitespace-nowrap"
                      aria-sort={name === STOCK_DISTRIBUTOR_FIELD ? 'descending' : undefined}
                    >
                      {name === STOCK_DISTRIBUTOR_FIELD ? (
                        <span className="inline-flex items-center gap-1" title="Tri décroissant">
                          {name}
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                          <span className="sr-only">(tri décroissant)</span>
                        </span>
                      ) : name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    {FIELD_NAMES.map((name) => (
                      <TableCell key={name} className={name === 'Dernier relevé stock' ? 'whitespace-nowrap' : 'min-w-32'}>
                        {name === 'Dernier relevé stock' ? formatDate(record.fields[name]) : (
                          <>
                            {formatStockValue(record.fields[name])}
                            {(name === 'Total Vinyles' || name === STOCK_DISTRIBUTOR_FIELD) && formatStockValue(record.fields.Distributeur).trim().toLowerCase() !== 'total' && formatStockValue(record.fields[name]) !== '—' && ' vinyles'}
                          </>
                        )}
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
