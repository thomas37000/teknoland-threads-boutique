import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { requireAdmin } from '../_shared/require-admin.ts'

const TABLE_NAME = 'Stock Distributeurs'
const FIELD_NAMES = ['Distributeur', 'Total Vinyles', 'Total Stock distributeur', 'Dernier relevé stock'] as const
const MAX_PAGES = 100
const requestSchema = z.object({}).strict()

type AirtableRecord = {
  id: string
  fields?: Record<string, unknown>
}

type AirtablePage = {
  records?: AirtableRecord[]
  offset?: string
  error?: { message?: string }
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405)

  const auth = await requireAdmin(req, corsHeaders, 'stock-distributeurs')
  if (auth.response) return auth.response

  try {
    const parsed = requestSchema.safeParse(await req.json())
    if (!parsed.success) return json({ error: 'Demande invalide', details: parsed.error.flatten() }, 400)
  } catch {
    return json({ error: 'Demande JSON invalide' }, 400)
  }

  const airtableUrl = Deno.env.get('VITE_AIRTABLE_URL')?.replace(/\/$/, '')
  const airtableKey = Deno.env.get('VITE_AIRTABLE_KEY')
  if (!airtableUrl || !airtableKey) return json({ error: 'Configuration Airtable absente' }, 500)

  try {
    const records: AirtableRecord[] = []
    let offset: string | undefined

    for (let page = 0; page < MAX_PAGES; page += 1) {
      const params = new URLSearchParams({ pageSize: '100' })
      FIELD_NAMES.forEach((name) => params.append('fields[]', name))
      if (offset) params.set('offset', offset)

      const response = await fetch(`${airtableUrl}/${encodeURIComponent(TABLE_NAME)}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${airtableKey}` },
      })
      const data = await response.json().catch(() => null) as AirtablePage | null

      if (!response.ok) {
        console.error(`stock-distributeurs: erreur Airtable [${response.status}]`, data?.error?.message)
        return json({
          error: 'Impossible de récupérer le stock des distributeurs',
          status: response.status,
          details: data?.error?.message,
        }, response.status)
      }

      for (const record of data?.records ?? []) {
        const fields: Record<string, unknown> = {}
        for (const name of FIELD_NAMES) {
          const value = record.fields?.[name]
          if (value !== undefined) fields[name] = value
        }
        records.push({ id: record.id, fields })
      }

      offset = data?.offset
      if (!offset) return json({ records })
    }

    return json({ error: 'Trop de résultats Airtable à charger' }, 502)
  } catch (error) {
    console.error('stock-distributeurs: erreur inattendue', error)
    return json({ error: 'Le service Airtable est momentanément indisponible' }, 500)
  }
})
