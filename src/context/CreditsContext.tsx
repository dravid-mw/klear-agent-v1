/**
 * CreditsContext — global credit / token balance.
 *
 * All pages read from this shared context so the balance stays in sync
 * as the user triggers credit-consuming actions across the platform.
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface CreditsContextValue {
  credits: number;
  deductCredits: (amount: number) => void;
  addCredits: (amount: number) => void;
}

const CreditsCtx = createContext<CreditsContextValue | null>(null);

export function CreditsProvider({ children }: { children: ReactNode }) {
  const [credits, setCredits] = useState(2_450);

  const deductCredits = useCallback((amount: number) => {
    setCredits(prev => Math.max(0, prev - amount));
  }, []);

  const addCredits = useCallback((amount: number) => {
    setCredits(prev => prev + amount);
  }, []);

  return (
    <CreditsCtx.Provider value={{ credits, deductCredits, addCredits }}>
      {children}
    </CreditsCtx.Provider>
  );
}

export function useCredits(): CreditsContextValue {
  const ctx = useContext(CreditsCtx);
  if (!ctx) throw new Error('useCredits must be used inside <CreditsProvider>');
  return ctx;
}
