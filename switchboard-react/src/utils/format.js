export const money = (v) =>
  '₹' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const otherDb = (name) => (name === 'A' ? 'B' : 'A');

export const fieldOf = (entity, key) => entity.fields.find((f) => f.name === key);

export const isNumeric = (entity, key) =>
  key === 'id' || ['INT', 'LONG', 'DECIMAL'].includes(fieldOf(entity, key)?.type);

/** Text shown in a table cell. Returns null for empty values. */
export function formatCell(entity, key, value) {
  if (value === null || value === undefined) return null;
  switch (fieldOf(entity, key)?.type) {
    case 'DECIMAL': return money(value);
    case 'BOOL': return value ? 'Yes' : 'No';
    case 'DATETIME': return String(value).replace('T', ' ').slice(0, 16);
    default: return String(value);
  }
}

/** Readable name for a row in a dropdown. */
export const labelOf = (r) => `${r.name || r.code || r.sku || r.line1 || r.email || 'record'} (#${r.id})`;

/** Turns the form state into the JSON body the backend expects. */
export function toBody(entity, values) {
  const body = {};
  for (const f of entity.fields) {
    const v = values[f.name];
    if (f.type === 'BOOL') body[f.name] = !!v;
    else if (v === '' || v === null || v === undefined) body[f.name] = null;
    else body[f.name] = f.type === 'STRING' || f.type === 'DATETIME' ? v : Number(v);
  }
  return body;
}
