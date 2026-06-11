import { gasGet, gasPost } from './gasClient';
import type { ExamQuestion, ExamResult } from '../types';

export const getExam = () => gasGet<ExamQuestion[]>('getExam');

export const submitExam = (result: ExamResult) =>
  gasPost<{ success: boolean }>('submitExam', result as Record<string, unknown>);
