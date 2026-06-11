import { gasGet, gasPost } from './gasClient';
import type { Referee } from '../types';

export const getReferees = () => gasGet<Referee[]>('getReferees');

export const updateReferee = (data: Partial<Referee>) =>
  gasPost<{ success: boolean }>('updateReferee', data as Record<string, unknown>);
