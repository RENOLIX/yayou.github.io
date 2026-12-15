import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Yayou Kids` : 'Yayou Kids · Vêtements enfant & parfums';
  }, [title]);
}
