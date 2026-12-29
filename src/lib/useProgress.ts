import { useEffect, useRef, useState } from 'react';
import { emptyProgress } from './session';
import { STORAGE_KEY, browserStore, clearProgress, loadProgress, parseProgress, saveProgress } from './storage';
import type { Progress } from './types';

const store = browserStore();

export function useProgress() {
  const [initial] = useState(() => loadProgress(store));
  const [progress, setProgress] = useState<Progress>(initial.progress);
  const [stored, setStored] = useState(initial.ok);
  // The state that storage already holds; it does not need saving again.
  const synced = useRef(progress);

  useEffect(() => {
    if (synced.current === progress) return;
    synced.current = progress;
    setStored(saveProgress(store, progress));
  }, [progress]);

  // Another tab changed the progress: follow it instead of overwriting it later.
  useEffect(() => {
    const follow = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next = parseProgress(event.newValue);
      synced.current = next;
      setProgress(next);
    };
    window.addEventListener('storage', follow);
    return () => window.removeEventListener('storage', follow);
  }, []);

  const reset = () => {
    clearProgress(store);
    const next = emptyProgress();
    synced.current = next;
    setProgress(next);
  };

  return { progress, setProgress, stored, reset };
}
