import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [meta, setMeta] = useState([]);
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [last, setLast] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0); // bumps after every reload so pages refetch their data
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const notify = useCallback((message, isError = false) => {
    setToast({ message, isError });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const reload = useCallback(async () => {
    try {
      const [st, h] = await Promise.all([api.status(), api.history()]);
      setStatus(st);
      setHistory(h);
      setLast((prev) => prev || h[0] || null);
      setError(null);
    } catch (e) {
      setError(e.message);
      notify(e.message, true);
    }
    setVersion((v) => v + 1);
  }, [notify]);

  useEffect(() => {
    api.meta().then(setMeta).then(reload).catch((e) => setError(e.message));
  }, [reload]);

  const runSwitch = useCallback(async (full) => {
    try {
      const result = await api.switchDb(full);
      setLast(result);
      notify(result.success ? result.message : 'Switch failed. See the switch log.', !result.success);
      window.location.hash = '#/switch';
    } catch (e) {
      notify(e.message, true);
    }
    await reload();
  }, [notify, reload]);

  const value = { meta, status, history, last, error, version, toast, notify, reload, runSwitch };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
