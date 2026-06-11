import { useState } from 'react';
import { useReferees } from './useReferees';

export function useCurrentUser() {
  const { data: referees } = useReferees();
  const [currentId, setCurrentId] = useState<string | null>(
    () => localStorage.getItem('refmaster_uid'),
  );

  const current = referees?.find((r) => r.id === currentId) ?? referees?.[0] ?? null;

  const setUser = (id: string) => {
    localStorage.setItem('refmaster_uid', id);
    setCurrentId(id);
  };

  return { current, setUser, referees: referees ?? [] };
}
