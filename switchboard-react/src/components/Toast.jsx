import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div id="toast" role="status" className={toast.isError ? 'err' : ''} style={{ display: 'block' }}>
      {toast.message}
    </div>
  );
}
