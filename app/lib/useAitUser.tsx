'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getAnonymousKey } from './appsInToss';

interface AitUser {
  userId: string | null;
  loading: boolean;
  isMock: boolean;
}

const Context = createContext<AitUser>({
  userId: null,
  loading: true,
  isMock: false,
});

export function AitUserProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AitUser>({
    userId: null,
    loading: true,
    isMock: false,
  });

  useEffect(() => {
    let mounted = true;
    getAnonymousKey().then((id) => {
      if (!mounted) return;
      setState({
        userId: id,
        loading: false,
        isMock: !!id?.startsWith('mock-'),
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  return <Context.Provider value={state}>{children}</Context.Provider>;
}

export function useAitUser(): AitUser {
  return useContext(Context);
}
