import { useEffect, useState } from 'react';

/** Tiny hash router: #/dashboard, #/order, #/switch, #/t/<table>. */
export function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const [view, arg] = hash.replace(/^#\/?/, '').split('/');
  return { view: view || 'dashboard', arg, hash: hash || '#/dashboard' };
}
