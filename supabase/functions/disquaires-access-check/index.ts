import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const airtableUrl = Deno.env.get('VITE_AIRTABLE_URL')
  const airtableKey = Deno.env.get('VITE_AIRTABLE_KEY')
  const baseId = airtableUrl?.match(/\/(app[A-Za-z0-9]+)(?:\/|$)/)?.[1]
  if (!airtableKey || !baseId) {
    return new Response(JSON.stringify({ error: 'Configuration Airtable absente' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const response = await fetch(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
    headers: { Authorization: `Bearer ${airtableKey}` },
  })
  const data = await response.json()
  const table = (data.tables ?? []).find((item: { name: string }) => item.name === 'Distributeurs')
  return new Response(JSON.stringify({
    status: response.status,
    views: (table?.views ?? []).map((view: { name: string; type: string }) => ({ name: view.name, type: view.type })),
  }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
})
