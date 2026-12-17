import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { findProductImage } from '../api/productImage';
import { useApp } from '../context/AppContext';
import { labelOf, toBody } from '../utils/format';
import ProductImage from './ProductImage.jsx';

const HINTS = {
  searching: 'Searching for a picture…',
  found: 'Picture found from the product name.',
  none: 'No picture found. Paste an image link.',
};

function FieldInput({ field, value, refs, onChange }) {
  const label = field.name.replace(/_/g, ' ') + (field.required ? ' *' : '');
  if (field.ref) {
    return (
      <label>{label}
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">None</option>}
          {refs[field.ref].length === 0 && <option value="">{`Add a record in ${field.ref} first`}</option>}
          {refs[field.ref].map((r) => <option key={r.id} value={r.id}>{labelOf(r)}</option>)}
        </select>
      </label>
    );
  }
  if (field.type === 'BOOL') {
    return (
      <label className="chk">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    );
  }
  const type = field.type === 'DATETIME' ? 'datetime-local' : field.type === 'STRING' ? 'text' : 'number';
  const step = field.type === 'DECIMAL' ? '0.01' : field.type === 'INT' || field.type === 'LONG' ? '1' : undefined;
  const shown = field.type === 'DATETIME' && value ? String(value).slice(0, 16) : value ?? '';
  return (
    <label>{label}
      <input type={type} step={step} value={shown} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function ImageField({ value, name, state, onChange, onFind }) {
  return (
    <div className="imgbox">
      <ProductImage url={value} name={name} size={96} />
      <div className="stack">
        <label>picture link
          <input type="url" value={value ?? ''} placeholder="Found automatically from the product name"
            onChange={(e) => onChange(e.target.value)} />
        </label>
        <span className="hint">{HINTS[state] || 'The picture is searched automatically when you type the product name.'}</span>
        <div><button type="button" className="ghost" onClick={onFind}>Find picture again</button></div>
      </div>
    </div>
  );
}

/** Add / edit form, built from the table definition returned by the backend. */
export default function RecordDialog({ entity, id, onClose }) {
  const { notify, reload } = useApp();
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [values, setValues] = useState(null);
  const [refs, setRefs] = useState({});
  const [imageState, setImageState] = useState('idle');
  const autoUrl = useRef(null); // the link we found ourselves (so we know the person has not typed their own)
  const manual = useRef(false);
  const searchId = useRef(0);
  const isProduct = entity.name === 'products';

  useEffect(() => { dialogRef.current?.showModal(); }, []);

  useEffect(() => {
    let off = false;
    (async () => {
      const row = id ? await api.row(entity.name, id) : null;
      const lists = {};
      for (const f of entity.fields) {
        if (f.ref && !lists[f.ref]) lists[f.ref] = await api.rows(f.ref);
      }
      if (off) return;
      const initial = {};
      for (const f of entity.fields) {
        if (row) initial[f.name] = row[f.name];
        else if (f.type === 'BOOL') initial[f.name] = true;
        else if (f.ref && f.required) initial[f.name] = lists[f.ref][0]?.id ?? '';
        else initial[f.name] = '';
      }
      setRefs(lists);
      setValues(initial);
    })().catch((e) => { notify(e.message, true); closeRef.current(); });
    return () => { off = true; };
  }, [entity, id, notify]);

  const runSearch = async () => {
    const mine = ++searchId.current;
    const brand = refs.brands?.find((b) => String(b.id) === String(values.brand_id))?.name || '';
    setImageState('searching');
    const url = await findProductImage(String(values.name || '').trim(), brand);
    if (mine !== searchId.current) return; // a newer search started
    autoUrl.current = url;
    setValues((s) => ({ ...s, image_url: url || '' }));
    setImageState(url ? 'found' : 'none');
  };

  // Find a picture by itself when a product name is typed (unless the person typed their own link)
  useEffect(() => {
    if (!isProduct || !values) return undefined;
    if (manual.current || (values.image_url && values.image_url !== autoUrl.current)) return undefined;
    if (String(values.name || '').trim().length < 3) return undefined;
    const timer = setTimeout(runSearch, 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isProduct, values?.name, values?.brand_id, !!values]);

  const change = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const body = toBody(entity, values);
      await (id ? api.update(entity.name, id, body) : api.create(entity.name, body));
      notify(id ? 'Saved' : 'Added');
      dialogRef.current.close();
      await reload();
    } catch (err) {
      notify(err.message, true);
    }
  };

  return (
    <dialog ref={dialogRef} onClose={() => closeRef.current()}>
      <form onSubmit={submit}>
        <h2>{id ? `Edit ${entity.label.toLowerCase()} #${id}` : `Add ${entity.label.toLowerCase()}`}</h2>
        {values && (
          <div className="stack">
            {entity.fields.map((f) => (f.name === 'image_url' ? (
              <ImageField key={f.name} value={values.image_url} name={values.name || ''} state={imageState}
                onChange={(v) => { manual.current = true; change('image_url', v); }}
                onFind={() => { manual.current = false; runSearch(); }} />
            ) : (
              <FieldInput key={f.name} field={f} value={values[f.name]} refs={refs}
                onChange={(v) => change(f.name, v)} />
            )))}
          </div>
        )}
        <div className="row">
          <button type="button" className="ghost" onClick={() => dialogRef.current.close()}>Cancel</button>
          <button type="submit" disabled={!values}>Save</button>
        </div>
      </form>
    </dialog>
  );
}
