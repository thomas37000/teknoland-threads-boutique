import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { requireAdmin } from '../_shared/require-admin.ts'

const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }).strict(),
  z.object({ action: z.literal('create'), fields: z.record(z.unknown()) }).strict(),
  z.object({ action: z.literal('update'), recordId: z.string().regex(/^rec[a-zA-Z0-9]+$/), fields: z.record(z.unknown()) }).strict(),
  z.object({ action: z.literal('delete'), recordId: z.string().regex(/^rec[a-zA-Z0-9]+$/) }).strict(),
])
const writableTypes = new Set(['singleLineText', 'multilineText', 'richText', 'email', 'url', 'phoneNumber', 'number', 'currency', 'percent', 'duration', 'rating', 'checkbox', 'singleSelect', 'multipleSelects', 'date', 'dateTime', 'multipleRecordLinks', 'multipleAttachments', 'singleCollaborator', 'multipleCollaborators', 'barcode'])
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405)
  const auth = await requireAdmin(req, corsHeaders, 'manage-disquaires')
  if (auth.response) return auth.response
  let input: z.infer<typeof requestSchema>
  try {
    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'Demande invalide', details: parsed.error.flatten() }, 400)
    input = parsed.data
  } catch { return json({ error: 'Demande JSON invalide' }, 400) }
  const url = Deno.env.get('VITE_AIRTABLE_URL')?.replace(/\/$/, '')
  const key = Deno.env.get('VITE_AIRTABLE_KEY')
  const baseId = url?.match(/\/(app[a-zA-Z0-9]+)$/)?.[1]
  if (!url || !key || !baseId) return json({ error: 'Configuration Airtable absente' }, 500)
  const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  const call = async (path: string, options: RequestInit = {}) => {
    const response = await fetch(path, { ...options, headers })
    if (!response.ok) {
      const details = await response.text()
      console.error(`Airtable [${response.status}]: ${details}`)
      throw { status: response.status, details }
    }
    return response.json()
  }
  try {
    const metadata = await call(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`)
    const table = metadata.tables?.find((t: { name: string }) => t.name === 'Distributeurs')
    if (!table) return json({ error: 'Table Distributeurs introuvable' }, 404)
    const fields = table.fields.map((field: { name: string; type: string; options?: unknown }) => ({ ...field, writable: writableTypes.has(field.type) }))
    const endpoint = `${url}/${table.id}`
    if (input.action === 'list') {
      const records = []
      let offset: string | undefined
      for (let page = 0; page < 100; page++) {
        const params = new URLSearchParams({ pageSize: '100', view: 'Grid view' })
        if (offset) params.set('offset', offset)
        const data = await call(`${endpoint}?${params}`)
        records.push(...(data.records ?? []))
        offset = data.offset
        if (!offset) return json({ records, fields })
      }
      return json({ error: 'Trop de résultats à charger' }, 502)
    }
    if (input.action === 'delete') return json(await call(`${endpoint}/${input.recordId}`, { method: 'DELETE' }))
    for (const [name, value] of Object.entries(input.fields)) {
      const field = fields.find((f: { name: string }) => f.name === name)
      if (!field?.writable) return json({ error: `Champ non modifiable : ${name}` }, 400)
      if (value === null) continue
      const type = field.type
      const valid = type === 'checkbox' ? typeof value === 'boolean'
        : ['number', 'currency', 'percent', 'duration', 'rating'].includes(type) ? typeof value === 'number' && Number.isFinite(value)
        : ['multipleSelects', 'multipleRecordLinks'].includes(type) ? Array.isArray(value) && value.every(v => typeof v === 'string')
        : ['multipleAttachments', 'multipleCollaborators'].includes(type) ? Array.isArray(value) && value.every(v => v && typeof v === 'object')
        : ['singleCollaborator', 'barcode'].includes(type) ? typeof value === 'object'
        : typeof value === 'string' && value.length <= 100000
      if (!valid) return json({ error: `Valeur invalide : ${name}` }, 400)
    }
    if (input.action === 'create' && (typeof input.fields.Nom !== 'string' || !input.fields.Nom.trim())) return json({ error: 'Le nom est obligatoire' }, 400)
    return json(await call(input.action === 'create' ? endpoint : `${endpoint}/${input.recordId}`, {
      method: input.action === 'create' ? 'POST' : 'PATCH', body: JSON.stringify({ fields: input.fields }),
    }))
  } catch (error) {
    const failure = error as { status?: number; details?: string }
    return json({ error: 'La demande Airtable a échoué', status: failure.status ?? 500, details: failure.details ?? 'Service indisponible' }, failure.status ?? 500)
  }
})