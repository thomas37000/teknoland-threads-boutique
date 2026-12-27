export interface AirtableAttachment {
  url: string
  filename?: string
}

export interface DisquaireRecord {
  id: string
  fields: Record<string, unknown>
}

export type StoreTypeFilter = "all" | "physical" | "digital"

const FIELD_ALIASES = {
  name: ["nom", "name", "disquaire", "nom du disquaire"],
  country: ["pays", "country"],
  type: ["type", "physique / numérique", "physique numerique", "type de disquaire", "format", "shop"],
  website: ["site web", "site internet", "site_web", "website", "url", "lien", "shop_url"],
  image: ["image", "logo", "photo"],
  city: ["ville", "city"],
  address: ["adresse", "address"],
  description: ["description", "présentation", "presentation", "notes"],
} as const

export const normalizeKey = (value: string) => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim()

const fieldEntry = (fields: Record<string, unknown>, aliases: readonly string[]) => {
  const normalizedAliases = aliases.map(normalizeKey)
  return Object.entries(fields).find(([key]) => normalizedAliases.includes(normalizeKey(key)))
}

export const textValue = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim()
  if (Array.isArray(value)) {
    return value
      .map((item) => typeof item === "string" || typeof item === "number" ? String(item).trim() : "")
      .filter(Boolean)
      .join(", ")
  }
  return ""
}

const readField = (fields: Record<string, unknown>, aliases: readonly string[]) =>
  textValue(fieldEntry(fields, aliases)?.[1])

export const storeName = (record: DisquaireRecord) =>
  readField(record.fields, FIELD_ALIASES.name) || "Disquaire sans nom"

export const storeCountry = (record: DisquaireRecord) =>
  readField(record.fields, FIELD_ALIASES.country)

export const storeType = (record: DisquaireRecord) =>
  readField(record.fields, FIELD_ALIASES.type)

export const matchesStoreType = (record: DisquaireRecord, filter: StoreTypeFilter) => {
  if (filter === "all") return true
  const type = normalizeKey(storeType(record))
  if (filter === "physical") return type.includes("physique") || type.includes("physical")
  return type.includes("numerique") || type.includes("digital") || type.includes("en ligne") || type.includes("online")
}

export const storeWebsite = (record: DisquaireRecord) => {
  const website = readField(record.fields, FIELD_ALIASES.website)
  return /^https?:\/\//i.test(website) ? website : ""
}

export const storeImage = (record: DisquaireRecord) => {
  const value = fieldEntry(record.fields, FIELD_ALIASES.image)?.[1]
  if (typeof value === "string") return value
  if (Array.isArray(value)) {
    const attachment = value.find((item): item is AirtableAttachment =>
      typeof item === "object" && item !== null && typeof (item as AirtableAttachment).url === "string",
    )
    return attachment?.url ?? ""
  }
  return ""
}

export const storeCity = (record: DisquaireRecord) => readField(record.fields, FIELD_ALIASES.city)
export const storeAddress = (record: DisquaireRecord) => readField(record.fields, FIELD_ALIASES.address)
export const storeDescription = (record: DisquaireRecord) => readField(record.fields, FIELD_ALIASES.description)

const consumedKeys = new Set(Object.values(FIELD_ALIASES).flat().map(normalizeKey))

/** Conserve les autres champs visibles de la vue Airtable dans la carte. */
export const additionalFields = (record: DisquaireRecord) => Object.entries(record.fields)
  .filter(([key, value]) => !consumedKeys.has(normalizeKey(key)) && textValue(value))
  .map(([label, value]) => ({ label, value: textValue(value) }))

export const sortedCountries = (records: DisquaireRecord[]) => [...new Set(
  records.map(storeCountry).filter(Boolean),
)].sort((a, b) => a.localeCompare(b, "fr"))
