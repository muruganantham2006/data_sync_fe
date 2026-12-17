import { useEffect, useState } from 'react';

/** Product picture. Shows the first letter of the name when there is no picture or it cannot load. */
export default function ProductImage({ url, name = '', size = 40 }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  const style = { width: size, height: size, fontSize: Math.round(size / 2.5) };
  if (!url || failed) {
    return <span className="thumb" style={style} aria-hidden="true">{(name.trim()[0] || '?').toUpperCase()}</span>;
  }
  return <img className="thumb" style={style} src={url} alt={name} loading="lazy" onError={() => setFailed(true)} />;
}
