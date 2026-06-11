import { useQuery } from '@tanstack/react-query';
import { getReferees } from '../api/referees';
import { MOCK_REFEREES } from '../data/mock';

const USE_MOCK = !import.meta.env.VITE_GAS_URL;

export function useReferees() {
  return useQuery({
    queryKey: ['referees'],
    queryFn: USE_MOCK ? () => Promise.resolve(MOCK_REFEREES) : getReferees,
    staleTime: 1000 * 60 * 10,
  });
}
