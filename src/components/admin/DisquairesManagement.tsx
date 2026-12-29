import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { matchesStoreType, sortedCountries, storeCountry, StoreTypeFilter } from '@/pages/DisquairesPage/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Pencil, Trash2, RefreshCw, X } from 'lucide-react'
import { AirtableField, DisquaireFields, fieldText, isJsonField } from './disquaires/DisquaireFields'

interface RecordData { id: string; fields: Record<string, unknown> }
async function request(body: Record<string, unknown>) {
  const { data, error } = await supabase.functions.invoke('manage-disquaires', { body })
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => ({}))
      throw new Error([details.error, details.details].filter(Boolean).map(v => typeof v === 'string' ? v : JSON.stringify(v)).join(' : ') || error.message)
    }
    throw error
  }
  if (data?.error) throw new Error(data.error)
  return data
}

export default function DisquairesManagement() {
  const client = useQueryClient()
  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const country = params.get('disquairesCountry') ?? 'France'
  const typeParam = params.get('disquairesType')
  const type: StoreTypeFilter = typeParam === 'physical' || typeParam === 'digital' ? typeParam : 'all'
  const setFilter = (key: string, value: string) => setParams(previous => {
    const next = new URLSearchParams(previous)
    next.set(key, value)
    return next
  }, { replace: true })
  const resetFilters = () => {
    setSearch('')
    setParams(previous => {
      const next = new URLSearchParams(previous)
      next.set('disquairesCountry', 'all')
      next.set('disquairesType', 'all')
      return next
    }, { replace: true })
  }
  const [editing, setEditing] = useState<RecordData | null | undefined>(undefined)
  const [values, setValues] = useState<Record<string, unknown>>({})
  const [dirty, setDirty] = useState<Set<string>>(new Set())
  const [deleting, setDeleting] = useState<RecordData | null>(null)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const query = useQuery<{ records: RecordData[]; fields: AirtableField[] }>({ queryKey: ['admin-disquaires'], queryFn: () => request({ action: 'list' }) })
  const mutation = useMutation({ mutationFn: request, onSuccess: async () => {
    setEditing(undefined); setDeleting(null); setMessage('Modification enregistrée dans Airtable.'); setFormError('')
    await client.invalidateQueries({ queryKey: ['admin-disquaires'] })
  }, onError: (error: Error) => setFormError(error.message) })
  const open = (record: RecordData | null) => {
    setEditing(record); setValues(record?.fields ?? {}); setDirty(new Set()); setFormError(''); setMessage('')
  }
  const save = (event: React.FormEvent) => {
    event.preventDefault(); setFormError('')
    try {
      const fields: Record<string, unknown> = {}
      for (const field of query.data?.fields ?? []) {
        if (!field.writable || !dirty.has(field.name)) continue
        const value = values[field.name]
        fields[field.name] = isJsonField(field.type) && typeof value === 'string' ? value.trim() ? JSON.parse(value) : null : value === '' ? null : value
      }
      if (!editing && (typeof fields.Nom !== 'string' || !fields.Nom.trim())) throw new Error('Le nom est obligatoire.')
      mutation.mutate(editing ? { action: 'update', recordId: editing.id, fields } : { action: 'create', fields })
    } catch (error) { setFormError(error instanceof SyntaxError ? 'Un champ JSON est invalide.' : (error as Error).message) }
  }
  const countries = sortedCountries(query.data?.records ?? [])
  const countryOptions = [...new Set(['France', ...countries])].sort((a, b) => a.localeCompare(b, 'fr'))
  const records = (query.data?.records ?? []).filter(r =>
    (country === 'all' || storeCountry(r) === country) && matchesStoreType(r, type) &&
    Object.values(r.fields).some(v => fieldText(v).toLocaleLowerCase().includes(search.toLocaleLowerCase())))
  return <section>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">Disquaires</h2><div className="flex gap-2"><Button variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}><RefreshCw className="mr-2 h-4 w-4" />Actualiser</Button><Button onClick={() => open(null)} disabled={!query.data}><Plus className="mr-2 h-4 w-4" />Ajouter un disquaire</Button></div></div>
    <p className="mb-4 text-muted-foreground">Table Distributeurs · Grid view. Tous les champs sont visibles ici ; les champs calculés sont en lecture seule. Les contacts restent privés.</p>
    <div className="relative mb-4 max-w-md">
      <Input aria-label="Rechercher un disquaire" placeholder="Rechercher dans tous les champs…" value={search} onChange={e => setSearch(e.target.value)} className="pr-10" />
      {search && <Button type="button" variant="ghost" size="icon" aria-label="Effacer la recherche" className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2" onClick={() => setSearch('')}><X className="h-4 w-4" aria-hidden="true" /></Button>}
    </div>
    <section aria-label="Filtres des disquaires" className="mb-4 rounded-lg border bg-card p-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
        <div><label htmlFor="admin-country-filter" className="mb-2 block text-sm font-medium">Pays</label>
          <Select value={country} onValueChange={value => setFilter('disquairesCountry', value)}>
            <SelectTrigger id="admin-country-filter" aria-label="Filtrer par pays"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Tous les pays</SelectItem>{countryOptions.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div><label htmlFor="admin-type-filter" className="mb-2 block text-sm font-medium">Physique / numérique</label>
          <Select value={type} onValueChange={value => setFilter('disquairesType', value)}>
            <SelectTrigger id="admin-type-filter" aria-label="Filtrer par physique ou numérique"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">Tous les types</SelectItem><SelectItem value="physical">Physique</SelectItem><SelectItem value="digital">Numérique</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      {(country !== 'all' || type !== 'all' || search) && <Button variant="ghost" size="sm" className="mt-3" onClick={resetFilters}>Réinitialiser les filtres</Button>}
    </section>
    {query.isSuccess && <p aria-live="polite" className="mb-4 text-sm text-muted-foreground">{records.length} disquaire{records.length > 1 ? 's' : ''}</p>}
    {query.isSuccess && records.length === 0 && <p className="mb-4 text-muted-foreground">Aucun disquaire ne correspond à ces filtres.</p>}
    {message && <p role="status" className="mb-4">{message}</p>}
    {query.isPending ? <p role="status">Chargement des disquaires…</p> : query.isError ? <p role="alert">{query.error.message}</p> : <div className="overflow-x-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Actions</TableHead>{query.data.fields.map(f => <TableHead key={f.id} className="whitespace-nowrap">{f.name}</TableHead>)}</TableRow></TableHeader><TableBody>{records.map(r => <TableRow key={r.id}><TableCell><div className="flex gap-2"><Button size="icon" variant="outline" aria-label={`Modifier ${r.fields.Nom || r.id}`} onClick={() => open(r)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="outline" aria-label={`Supprimer ${r.fields.Nom || r.id}`} onClick={() => { setDeleting(r); setFormError('') }}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>{query.data.fields.map(f => <TableCell key={f.id} className="min-w-32 max-w-72 break-words whitespace-pre-wrap">{fieldText(r.fields[f.name]) || '—'}</TableCell>)}</TableRow>)}</TableBody></Table></div>}
    <Dialog open={editing !== undefined} onOpenChange={v => { if (!v && !mutation.isPending) setEditing(undefined) }}><DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{editing ? 'Modifier le disquaire' : 'Ajouter un disquaire'}</DialogTitle><DialogDescription>Les changements seront enregistrés directement dans Airtable.</DialogDescription></DialogHeader><form onSubmit={save}><DisquaireFields fields={query.data?.fields ?? []} values={values} onChange={(name, value) => { setValues(v => ({ ...v, [name]: value })); setDirty(d => new Set([...d, name])) }} />{formError && <p role="alert" className="mt-4 text-destructive">{formError}</p>}<div className="mt-6 flex justify-end gap-2"><Button type="button" variant="outline" disabled={mutation.isPending} onClick={() => setEditing(undefined)}>Annuler</Button><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Enregistrement…' : 'Enregistrer'}</Button></div></form></DialogContent></Dialog>
    <AlertDialog open={!!deleting} onOpenChange={v => { if (!v && !mutation.isPending) setDeleting(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer ce disquaire ?</AlertDialogTitle><AlertDialogDescription>{String(deleting?.fields.Nom ?? '')} sera supprimé définitivement d’Airtable et de l’annuaire.</AlertDialogDescription></AlertDialogHeader>{formError && <p role="alert" className="text-destructive">{formError}</p>}<AlertDialogFooter><AlertDialogCancel disabled={mutation.isPending}>Annuler</AlertDialogCancel><AlertDialogAction disabled={mutation.isPending} onClick={e => { e.preventDefault(); if (deleting) mutation.mutate({ action: 'delete', recordId: deleting.id }) }}>Supprimer définitivement</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>
}