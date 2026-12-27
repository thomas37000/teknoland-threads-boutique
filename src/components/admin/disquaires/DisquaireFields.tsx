import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export interface AirtableField { id: string; name: string; type: string; writable: boolean; options?: { choices?: { name: string }[] } }
export const isJsonField = (type: string) => ['multipleRecordLinks', 'multipleAttachments', 'singleCollaborator', 'multipleCollaborators', 'barcode'].includes(type)
export const fieldText = (value: unknown) => value == null ? '' : typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)

export function DisquaireFields({ fields, values, onChange }: { fields: AirtableField[]; values: Record<string, unknown>; onChange: (name: string, value: unknown) => void }) {
  return <div className="grid gap-4 sm:grid-cols-2">{fields.map(field => {
    const id = `disquaire-${field.id}`
    const value = values[field.name]
    const numeric = ['number', 'currency', 'percent', 'duration', 'rating'].includes(field.type)
    return <div key={field.id} className={isJsonField(field.type) || field.type === 'multilineText' ? 'sm:col-span-2' : ''}>
      <Label htmlFor={id}>{field.name}{!field.writable && ' (calculé par Airtable)'}</Label>
      {!field.writable ? <Textarea id={id} value={fieldText(value)} readOnly className="mt-1 bg-muted" />
        : field.type === 'checkbox' ? <Checkbox id={id} checked={value === true} onCheckedChange={v => onChange(field.name, v === true)} className="ml-3" />
        : field.type === 'singleSelect' ? <Select value={typeof value === 'string' && value ? value : '__empty'} onValueChange={v => onChange(field.name, v === '__empty' ? null : v)}><SelectTrigger id={id}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="__empty">Aucun</SelectItem>{field.options?.choices?.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}</SelectContent></Select>
        : field.type === 'multipleSelects' ? <div className="mt-2 flex flex-wrap gap-3">{field.options?.choices?.map(c => <Label key={c.name} className="flex items-center gap-2"><Checkbox checked={Array.isArray(value) && value.includes(c.name)} onCheckedChange={checked => onChange(field.name, checked ? [...(Array.isArray(value) ? value : []), c.name] : (Array.isArray(value) ? value : []).filter(v => v !== c.name))} />{c.name}</Label>)}</div>
        : isJsonField(field.type) || ['multilineText', 'richText'].includes(field.type) ? <><Textarea id={id} value={fieldText(value)} onChange={e => onChange(field.name, e.target.value)} className="mt-1" />{isJsonField(field.type) && <p className="text-xs text-muted-foreground">Valeur JSON Airtable : pièces jointes, liens ou collaborateurs.</p>}</>
        : <Input id={id} type={numeric ? 'number' : field.type === 'date' ? 'date' : 'text'} step="any" value={fieldText(value)} onChange={e => onChange(field.name, numeric ? e.target.value === '' ? null : Number(e.target.value) : e.target.value)} className="mt-1" />}
    </div>
  })}</div>
}