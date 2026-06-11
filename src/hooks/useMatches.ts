import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMatches, saveMatch, deleteMatch } from '../api/matches';
import { MOCK_MATCHES } from '../data/mock';
import type { MatchGame } from '../types';

const USE_MOCK = !import.meta.env.VITE_GAS_URL;

export function useMatches(date: string) {
  return useQuery({
    queryKey: ['matches', date],
    queryFn: USE_MOCK
      ? () => Promise.resolve(MOCK_MATCHES.filter((m) => m.date === date))
      : () => getMatches(date),
  });
}

export function useSaveMatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<MatchGame>) => {
      if (USE_MOCK) return Promise.resolve({ success: true });
      return saveMatch(data);
    },
    onMutate: async (newMatch) => {
      await qc.cancelQueries({ queryKey: ['matches', newMatch.date] });
      const prev = qc.getQueryData<MatchGame[]>(['matches', newMatch.date]);
      qc.setQueryData<MatchGame[]>(['matches', newMatch.date], (old = []) => {
        const idx = old.findIndex((m) => m.id === newMatch.id);
        if (idx >= 0) {
          return old.map((m) => (m.id === newMatch.id ? { ...m, ...newMatch } : m));
        }
        return [...old, { ...newMatch, id: newMatch.id ?? `local-${Date.now()}` } as MatchGame];
      });
      return { prev, date: newMatch.date };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev && ctx.date) {
        qc.setQueryData(['matches', ctx.date], ctx.prev);
      }
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['matches', vars.date] });
    },
  });
}

export function useDeleteMatch(date: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => {
      if (USE_MOCK) return Promise.resolve({ success: true });
      return deleteMatch(id);
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['matches', date] });
      const prev = qc.getQueryData<MatchGame[]>(['matches', date]);
      qc.setQueryData<MatchGame[]>(['matches', date], (old = []) =>
        old.filter((m) => m.id !== id),
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['matches', date], ctx.prev);
    },
  });
}
