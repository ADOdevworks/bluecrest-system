'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, type Session } from './data';

/** Loads the signed-in user. Sends anyone without the right role to sign in. */
export function useSession(role?: Session['role']) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    api.session().then((s) => {
      if (!alive) return;
      if (!s || (role && s.role !== role)) {
        router.replace(`/login${role ? `?next=${encodeURIComponent(window.location.pathname)}` : ''}`);
        return;
      }
      setSession(s);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [role, router]);

  return { session, ready };
}

/** Runs a loader now, again on every live update, and on demand. */
export function useLive<T>(load: (() => Promise<T>) | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loader = useRef(load);
  loader.current = load;

  const reload = useCallback(async () => {
    if (!loader.current) return;
    try {
      setData(await loader.current());
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong.');
    }
  }, []);

  useEffect(() => {
    if (!load) return;
    reload();
    return api.subscribe(reload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!load, reload, ...deps]);

  return { data, error, reload, setData };
}

/** Small toast message that clears itself. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3200);
    return () => clearTimeout(t);
  }, [msg]);
  return { toast: msg, notify: setMsg };
}
