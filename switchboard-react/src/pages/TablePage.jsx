import { useEffect, useState } from 'react';
import { api } from '../api/client';
import DataTable from '../components/DataTable.jsx';
import RecordDialog from '../components/RecordDialog.jsx';
import { useApp } from '../context/AppContext';
import { otherDb } from '../utils/format';

export default function TablePage({ name }) {
  const { meta, status, version, notify, reload } = useApp();
  const entity = meta.find((e) => e.name === name);
  const live = status.active;
  const [data, setData] = useState({ name: null, rows: [], other: [] });
  const [dialog, setDialog] = useState(null); // { id } while the add/edit form is open

  useEffect(() => {
    let off = false;
    Promise.all([api.rows(name, live), api.rows(name, otherDb(live))])
      .then(([rows, other]) => { if (!off) setData({ name, rows, other }); })
      .catch((e) => notify(e.message, true));
    return () => { off = true; };
  }, [name, live, version, notify]);

  if (!entity) return <div className="card">Unknown table.</div>;

  const remove = async (id) => {
    if (!window.confirm(`Delete ${entity.label.toLowerCase()} #${id}?`)) return;
    try {
      await api.remove(name, id);
      notify('Deleted');
    } catch (e) {
      notify(e.message, true);
    }
    await reload();
  };

  const liveLabel = status.databases.find((d) => d.name === live).label;
  return (
    <>
      <div className="toolbar">
        <span className="muted">
          {data.name === name ? data.rows.length : '…'} rows in {liveLabel}. Highlighted rows are not yet in the other database.
        </span>
        <button onClick={() => setDialog({ id: null })}>Add {entity.label.toLowerCase()}</button>
      </div>
      {data.name === name && (
        <DataTable entity={entity} rows={data.rows} otherRows={data.other}
          onEdit={(id) => setDialog({ id })} onDelete={remove} />
      )}
      {dialog && <RecordDialog entity={entity} id={dialog.id} onClose={() => setDialog(null)} />}
    </>
  );
}
