'use client';

import type { CooperativeDto } from '@lbeldi/shared';
import { createContext, useContext } from 'react';

interface MyCooperative {
  token: string;
  coop: CooperativeDto;
  setCoop: (coop: CooperativeDto) => void;
}

export const CooperativeContext = createContext<MyCooperative | null>(null);

/** The cooperative of the person signed in. The dashboard's layout loads it for every page. */
export function useCooperative(): MyCooperative {
  const value = useContext(CooperativeContext);
  if (!value) throw new Error('useCooperative must be used inside the dashboard');
  return value;
}
