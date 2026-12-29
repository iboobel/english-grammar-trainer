import { useEffect, useState } from 'react';

/** Hash routes keep the phone's back gesture working without a server. */
const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);

export const go = (path: string) => {
  window.location.hash = `/${path}`;
};

export function useRoute(): string[] {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => {
      setRoute(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}
