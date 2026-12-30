import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const TABLE_NAME = 'Distributeurs'
const VIEW_NAME = 'Grid view'
const MAX_PAGES = 100
// Une vue filtre les lignes, pas les champs : limiter explicitement la réponse publique.
const PUBLIC_FIELDS = new Set(['Nom', 'Pays', 'Shop', 'Adresse', 'URL', 'Shop_url', 'Url_teknoland', 'Url_lien', 'Url_lien_teknoland', 'Image', 'Logo', 'Photo'])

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

      records.push(...(data.records ?? []).map((record: { id: string; fields: Record<string, unknown> }) => ({
        id: record.id,
        fields: Object.fromEntries(Object.entries(record.fields ?? {}).filter(([name]) => PUBLIC_FIELDS.has(name))),
      })))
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
