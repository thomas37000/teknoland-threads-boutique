import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Helmet } from "react-helmet-async"
import { ExternalLink, Globe2, MapPin, RotateCcw, Store } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supabase } from "@/integrations/supabase/client"
import {
  additionalFields,
  DisquaireRecord,
  matchesStoreType,
  sortedCountries,
  storeAddress,
  storeCity,
  storeCountry,
  storeDescription,
  storeImage,
  storeName,
  storeType,
  storeWebsite,
  StoreTypeFilter,
} from "./utils"

const DEFAULT_COUNTRY = "France"

const DisquairesPage = () => {
  const [records, setRecords] = useState<DisquaireRecord[]>([])
  const [country, setCountry] = useState("all")
  const [type, setType] = useState<StoreTypeFilter>("physical")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const defaultsApplied = useRef(false)

  const loadRecords = useCallback(async () => {
    setLoading(true)
    setError("")
    const { data, error: invokeError } = await supabase.functions.invoke("disquaires", { body: {} })
    if (invokeError || data?.error) {
      setError("Impossible de charger les disquaires pour le moment.")
      setRecords([])
    } else {
      setRecords(Array.isArray(data?.records) ? data.records : [])
    }
    setLoading(false)
  }, [])

  useEffect(() => { void loadRecords() }, [loadRecords])

  const countries = useMemo(() => sortedCountries(records), [records])

  // Par défaut : les disquaires français, puis les physiques.
  useEffect(() => {
    if (defaultsApplied.current || records.length === 0) return
    defaultsApplied.current = true
    setCountry(countries.includes(DEFAULT_COUNTRY) ? DEFAULT_COUNTRY : "all")
  }, [records, countries])

  const filteredRecords = useMemo(() => records.filter((record) =>
    (country === "all" || storeCountry(record) === country) && matchesStoreType(record, type),
  ), [records, country, type])

  const resetFilters = () => {
    setCountry("all")
    setType("all")
  }

  return (
    <div className="tekno-container py-12">
      <Helmet>
        <title>Disquaires | Teknoland</title>
        <meta name="description" content="Trouvez les disquaires physiques et numériques qui proposent les vinyles Teknoland." />
        <link rel="canonical" href="https://teknoland-threads-boutique.lovable.app/disquaires" />
        <meta property="og:title" content="Disquaires | Teknoland" />
        <meta property="og:description" content="Annuaire des disquaires physiques et numériques Teknoland." />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
      </Helmet>

      <header className="mb-8 max-w-3xl">
        <h1 className="mb-3">Disquaires</h1>
        <p className="text-lg text-muted-foreground">
          Retrouvez les magasins et plateformes où découvrir nos vinyles.
        </p>
      </header>

      <section aria-label="Filtres des disquaires" className="mb-8 rounded-lg border bg-card p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
          <div>
            <label htmlFor="country-filter" className="mb-2 block text-sm font-medium">Pays</label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="country-filter" aria-label="Filtrer par pays">
                <SelectValue placeholder="Tous les pays" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les pays</SelectItem>
                {countries.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="type-filter" className="mb-2 block text-sm font-medium">Physique / numérique</label>
            <Select value={type} onValueChange={(value) => setType(value as StoreTypeFilter)}>
              <SelectTrigger id="type-filter" aria-label="Filtrer par physique ou numérique">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="physical">Physique</SelectItem>
                <SelectItem value="digital">Numérique</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {(country !== "all" || type !== "all") && (
          <Button variant="ghost" size="sm" className="mt-3" onClick={resetFilters}>
            <RotateCcw /> Réinitialiser les filtres
          </Button>
        )}
      </section>

      {loading ? (
        <p role="status" className="text-muted-foreground">Chargement des disquaires…</p>
      ) : error ? (
        <div role="alert" className="rounded-lg border border-destructive/40 p-6">
          <p className="mb-4">{error}</p>
          <Button variant="outline" onClick={() => void loadRecords()}>Réessayer</Button>
        </div>
      ) : (
        <>
          <p aria-live="polite" className="mb-5 text-sm text-muted-foreground">
            {filteredRecords.length} disquaire{filteredRecords.length > 1 ? "s" : ""}
          </p>
          {filteredRecords.length === 0 ? (
            <div className="rounded-lg border border-dashed p-10 text-center">
              <p className="mb-4 text-muted-foreground">Aucun disquaire ne correspond à ces filtres.</p>
              <Button variant="outline" onClick={resetFilters}>Voir tous les disquaires</Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRecords.map((record) => {
                const name = storeName(record)
                const image = storeImage(record)
                const website = storeWebsite(record)
                const location = [storeAddress(record), storeCity(record), storeCountry(record)].filter(Boolean).join(", ")
                const recordType = storeType(record)
                const extras = additionalFields(record)

                return (
                  <article key={record.id} data-testid="record-store-card" className="tekno-card tekno-card-framed group flex h-full flex-col overflow-hidden bg-card">
                    <div className="tekno-card-media flex aspect-[16/9] items-center justify-center bg-muted">
                      {image ? (
                        <img src={image} alt={name} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <Store className="h-16 w-16 text-muted-foreground" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col space-y-4 p-5">
                      <div>
                        <h2 className="text-xl">{name}</h2>
                        {recordType && <Badge variant="secondary" className="mt-3">{recordType}</Badge>}
                      </div>
                      {location && (
                        <p className="flex items-start gap-2 text-sm text-muted-foreground">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {location}
                        </p>
                      )}
                      {storeDescription(record) && <p className="text-sm text-muted-foreground">{storeDescription(record)}</p>}
                      {extras.length > 0 && (
                        <dl className="space-y-2 text-sm">
                          {extras.map((field) => (
                            <div key={field.label}>
                              <dt className="font-medium">{field.label}</dt>
                              <dd className="text-muted-foreground">{field.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {website && (
                        <a href={website} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-medium text-primary hover:underline">
                          <Globe2 className="h-4 w-4" /> Visiter le site <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default DisquairesPage
