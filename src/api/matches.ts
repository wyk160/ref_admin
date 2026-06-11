import { gasGet, gasPost } from './gasClient';
import type { MatchGame } from '../types';

export const getMatches = (date: string) =>
  gasGet<MatchGame[]>('getMatches', { date });

export const saveMatch = (data: Partial<MatchGame>) =>
  gasPost<{ success: boolean }>('saveMatch', data as Record<string, unknown>);

export const deleteMatch = (id: string) =>
  gasPost<{ success: boolean }>('deleteMatch', { id });

export const approveMatch = (id: string) =>
  gasPost<{ success: boolean }>('approveMatch', { id });
