import { useState } from 'react';

/** Фото блюда с фиксированным соотношением сторон и заглушкой. */
export function Photo({ url, alt }: { url: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return <div className="photo photo-stub" role="img" aria-label={alt}>Нет фото</div>;
  return <img className="photo" src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
