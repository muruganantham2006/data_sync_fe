import { formatCell, isNumeric } from '../utils/format';
import ProductImage from './ProductImage.jsx';

/** Rows of one table. Rows that differ from the other database are highlighted. */
export default function DataTable({ entity, rows, otherRows, onEdit, onDelete }) {
  const others = new Map(otherRows.map((r) => [r.id, JSON.stringify(r)]));
  const keys = ['id', ...entity.fields.map((f) => f.name)];
  return (
    <div className="card scroll">
      <table>
        <thead>
          <tr>
            {keys.map((k) => <th key={k} className={isNumeric(entity, k) ? 'num' : ''}>{k === 'image_url' ? 'picture' : k.replace(/_/g, ' ')}</th>)}
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={keys.length + 1} className="muted">No rows</td></tr>}
          {rows.map((r) => (
            <tr key={r.id} className={others.get(r.id) !== JSON.stringify(r) ? 'diff' : ''}>
              {keys.map((k) => (
                <td key={k} className={isNumeric(entity, k) ? 'num' : ''}>
                  {k === 'image_url' ? <ProductImage url={r[k]} name={r.name} />
                    : formatCell(entity, k, r[k]) ?? <span className="muted">-</span>}
                </td>
              ))}
              <td className="act">
                <button className="link" onClick={() => onEdit(r.id)}>Edit</button>
                <button className="link" onClick={() => onDelete(r.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
