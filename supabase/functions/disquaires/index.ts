import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const TABLE_NAME = 'Distributeurs'
// Airtable ne renvoie que les champs visibles dans cette vue.
const VIEW_NAME = 'Disquaires'
const MAX_PAGES = 100

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Méthode non autorisée' }, 405)

  const airtableUrl = Deno.env.get('VITE_AIRTABLE_URL')
  const airtableKey = Deno.env.get('VITE_AIRTABLE_KEY')
  if (!airtableUrl || !airtableKey) {
    console.error('disquaires: identifiants Airtable absents')
    return json({ error: 'Le service Airtable n’est pas configuré' }, 500)
  }

  try {
    const records: unknown[] = []
    let offset: string | undefined

    for (let page = 0; page < MAX_PAGES; page += 1) {
      const params = new URLSearchParams({ view: VIEW_NAME, pageSize: '100' })
      if (offset) params.set('offset', offset)

      const response = await fetch(
        `${airtableUrl}/${encodeURIComponent(TABLE_NAME)}?${params.toString()}`,
        { headers: { Authorization: `Bearer ${airtableKey}` } },
      )
      const data = await response.json()

      if (!response.ok) {
        console.error(`disquaires: erreur Airtable [${response.status}]`, data)
        return json({
          error: 'Impossible de récupérer les disquaires',
          status: response.status,
          details: data?.error?.message ?? data,
        }, response.status)
      }

      records.push(...(data.records ?? []))
      offset = data.offset
      if (!offset) return json({ records })
    }

    console.error('disquaires: pagination Airtable trop longue')
    return json({ error: 'Trop de résultats Airtable à charger' }, 502)
  } catch (error) {
    console.error('disquaires: erreur inattendue', error)
    return json({ error: 'Le service Airtable est momentanément indisponible' }, 500)
  }
})
