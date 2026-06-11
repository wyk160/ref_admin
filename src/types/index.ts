export type RefGrade = 'Trainee' | 'D1' | 'D2' | 'D3';
export type MatchRole = '주심' | '부심' | 'CBO' | '섀도잉' | 'Table';
export type MatchStatus = 'done' | 'pending' | 'draft';

export interface Referee {
  id: string;
  name: string;
  grade: RefGrade;
  region: string;
  writtenScore: number;
  practicalScore: number;
  totalMatches: number;
  shadowingCount: number;
  apiKey?: string;
  isAdmin: boolean;
}

export interface MatchGame {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  tournament: string;
  matchInfo: string;
  homeTeam: string;
  awayTeam: string;
  lead: string;
  trail: string;
  cbo: string;
  tableRef: string;
  shadowing: string;
  status: MatchStatus;
  memo: string;
}

export interface ExamQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  answer: number;
}

export interface ExamResult {
  refereeId: string;
  score: number;
  submittedAt: string;
  answers: number[];
}

export interface PromotionRequirement {
  fromGrade: RefGrade;
  toGrade: RefGrade;
  minMatches: number;
  minWrittenScore: number;
  minPracticalScore: number;
  minShadowing: number;
  requireClinic: boolean;
}
