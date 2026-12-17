import Layout from './components/Layout.jsx';
import { AppProvider, useApp } from './context/AppContext';
import { useHashRoute } from './hooks/useHashRoute';
import Dashboard from './pages/Dashboard.jsx';
import PlaceOrder from './pages/PlaceOrder.jsx';
import SwitchLog from './pages/SwitchLog.jsx';
import TablePage from './pages/TablePage.jsx';

const TITLES = { dashboard: 'Dashboard', order: 'Place an order', switch: 'Switch log' };

function Pages() {
  const { view, arg, hash } = useHashRoute();
  const { meta, status, error } = useApp();

  let title = TITLES[view] || 'Dashboard';
  if (view === 't') title = meta.find((e) => e.name === arg)?.label || 'Table';

  let content;
  if (!status) {
    content = error ? (
      <div className="card">
        <h2>Cannot connect</h2>
        <p>{error}</p>
        <p className="hint">Start the Spring Boot backend, then reload this page.</p>
      </div>
    ) : <div className="card muted">Waiting for the backend…</div>;
  } else if (view === 't') content = <TablePage key={arg} name={arg} />;
  else if (view === 'order') content = <PlaceOrder />;
  else if (view === 'switch') content = <SwitchLog />;
  else content = <Dashboard />;

  return <Layout title={title} hash={hash}>{content}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <Pages />
    </AppProvider>
  );
}
