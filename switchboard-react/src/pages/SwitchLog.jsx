import { useApp } from '../context/AppContext';

export default function SwitchLog() {
  const { last, history, status, runSwitch } = useApp();
  const needsRepair = last && !last.success && last.validation && !last.validation.valid && status && last.from === status.active;
  const repair = () => {
    if (window.confirm(`Full copy makes Production ${last.to} an exact copy of Production ${last.from} (the live one). Rows that exist only in ${last.to} will be removed. Continue?`)) runSwitch(true);
  };
  return (
    <>
      {last ? (
        <div className="card">
          <div className={`result ${last.success ? '' : 'bad'}`}>{last.message} ({last.durationMs} ms)</div>
          {needsRepair && (
            <div style={{ marginBottom: 14 }}>
              <p className="hint">The two databases were already different before this switch. Production {last.from} is live, so it is the correct copy.</p>
              <button onClick={repair}>Repair with full copy and switch</button>
            </div>
          )}
          <ol className="steps">
            {last.steps.map((s, i) => (
              <li key={i}>
                <span className={s.status === 'OK' ? 'ok' : 'no'}>{s.status === 'OK' ? '✓' : '✕'}</span>
                <div><strong>{s.name}</strong><div className="muted">{s.detail} ({s.durationMs} ms)</div></div>
              </li>
            ))}
          </ol>
          {last.validation && (
            <div className="scroll">
              <table>
                <thead><tr><th>Table</th><th className="num">Source</th><th className="num">Target</th>
                  <th className="num">Missing</th><th className="num">Extra</th><th className="num">Changed</th><th>Result</th></tr></thead>
                <tbody>
                  {last.validation.checks.map((c) => (
                    <tr key={c.table}><td>{c.table}</td><td className="num">{c.sourceRows}</td><td className="num">{c.targetRows}</td>
                      <td className="num">{c.missing}</td><td className="num">{c.extra}</td><td className="num">{c.changed}</td>
                      <td>{c.ok ? 'Match' : 'Mismatch'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card muted">No switch has run yet. Use the switch button on the dashboard.</div>
      )}
      <h2 style={{ marginTop: 22 }}>History</h2>
      <div className="card scroll">
        <table>
          <thead><tr><th>Time</th><th>Direction</th><th>Result</th><th className="num">Duration</th></tr></thead>
          <tbody>
            {history.length === 0 && <tr><td colSpan="4" className="muted">Nothing yet</td></tr>}
            {history.map((h, i) => (
              <tr key={i}><td>{h.at.replace('T', ' ')}</td><td>{h.from} to {h.to}</td>
                <td>{h.success ? 'Completed' : 'Failed'}</td><td className="num">{h.durationMs} ms</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
