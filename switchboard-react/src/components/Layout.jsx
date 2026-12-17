import { useApp } from '../context/AppContext';
import Toast from './Toast';

export default function Layout({ title, hash, children }) {
  const { meta, status, error } = useApp();
  const pill = status ? `${status.activeLabel} is live` : error ? 'Backend offline' : 'Connecting…';
  const links = [
    ['#/dashboard', 'Dashboard'],
    ['#/order', 'Place order'],
    ['#/switch', 'Switch log'],
  ];
  return (
    <div className="app">
      <aside className="side">
        <div className="brand">
          <img
            src="/project-icon.webp"
            alt="Data Sync"
            className="brand-icon"
            style={{ objectFit: 'cover', padding: 0, background: 'transparent' }}
          />
          Data Sync
        </div>
        <nav>
          {links.map(([href, label]) => (
            <a key={href} href={href} className={hash === href ? 'on' : ''}>{label}</a>
          ))}
          <div className="grp">Tables</div>
          {meta.map((e) => (
            <a key={e.name} href={`#/t/${e.name}`} className={hash === `#/t/${e.name}` ? 'on' : ''}>{e.label}</a>
          ))}
        </nav>
        <p className="side-note">Changes are saved in the live database only. Switching copies only the rows you changed to the other database first.</p>
      </aside>
      <main>
        <header className="top">
          <h1>{title}</h1>
          <span className={`pill ${!status && error ? 'off' : ''}`}>
            <span className="dot" aria-hidden="true" />
            {pill}
          </span>
        </header>
        <section aria-live="polite">{children}</section>
      </main>
      <Toast />
    </div>
  );
}
