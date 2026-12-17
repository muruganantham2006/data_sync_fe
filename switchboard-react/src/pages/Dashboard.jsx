import { useEffect, useState } from 'react';
import { Link } from '../components/Link.jsx';
import { useApp } from '../context/AppContext';
import { otherDb } from '../utils/format';

export default function Dashboard() {
  const { status, meta, runSwitch } = useApp();
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const [a, b] = status.databases;
  const next = otherDb(status.active);
  const pending = status.databases.find((d) => d.role === 'LIVE')?.pendingChanges ?? 0;

  const go = async (full) => {
    if (full && !window.confirm('Full copy rewrites every table in the other database. Continue?')) return;
    setBusy(true);
    await runSwitch(full);
    setBusy(false);
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
        <span className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
          {now.toLocaleDateString()} · {now.toLocaleTimeString()}
        </span>
      </div>
      <div className="card hero">
        <div>
          <span className={`sync ${pending ? 'warn' : ''}`}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }} aria-hidden="true">
              {pending ? 'sync_problem' : 'check_circle'}
            </span>
            {pending ? `${pending} changed row${pending > 1 ? 's' : ''} will be copied when you switch`
              : 'No changes waiting. Both databases are up to date'}
          </span>
          <h2>{status.activeLabel} is serving customers</h2>
          <p>Switching copies only the rows changed since the last switch to {next}, checks them, then moves traffic.</p>
        </div>
        <div className="btns">
          <button className="big" disabled={busy} onClick={() => go(false)}>
            <span className="material-symbols-outlined" aria-hidden="true">swap_horiz</span>
            Switch {status.active} to {next}
          </button>
          <button className="ghost" disabled={busy} onClick={() => go(true)}
            title="Copies every table. Use it to repair a difference between the databases.">
            <span className="material-symbols-outlined" aria-hidden="true">content_copy</span>
            Full copy and switch
          </button>
        </div>
      </div>

      <div className="grid">
        {status.databases.map((d) => (
          <article key={d.name} className={`card ${d.role === 'LIVE' ? 'live' : ''}`}>
            <div className="head">
              <h2>{d.label}</h2>
              <span className={`badge ${d.role === 'LIVE' ? 'live' : ''}`}>
                {d.role === 'LIVE' && <span className="dot" aria-hidden="true" />}
                {d.role === 'LIVE' ? 'Live' : 'Inactive'}
              </span>
            </div>
            <div className="stat"><div><b>{d.totalRows}</b><span>rows in {meta.length} {d.engine === 'MySQL' ? 'tables' : 'collections'}</span></div></div>
          </article>
        ))}
      </div>

      <div className="card scroll" style={{ marginTop: 20, padding: 0, overflow: 'hidden' }}>
        <table>
          <thead><tr><th>Table</th><th className="num">{a.label}</th><th className="num">{b.label}</th><th className="num">Delta</th></tr></thead>
          <tbody>
            {meta.map((e) => {
              const x = a.counts[e.name];
              const y = b.counts[e.name];
              const diff = x - y;
              return (
                <tr key={e.name} className={diff !== 0 ? 'diff' : ''}>
                  <td><Link to={`#/t/${e.name}`}>{e.label}</Link></td>
                  <td className="num">{x}</td>
                  <td className="num">{y}</td>
                  <td className="num">{diff === 0 ? 'Match' : `${diff > 0 ? '+' : ''}${diff} diff`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
