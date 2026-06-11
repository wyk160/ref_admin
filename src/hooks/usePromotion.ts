import type { Referee, PromotionRequirement } from '../types';

export const PROMOTION_REQUIREMENTS: PromotionRequirement[] = [
  {
    fromGrade: 'Trainee',
    toGrade: 'D1',
    minMatches: 10,
    minWrittenScore: 70,
    minPracticalScore: 70,
    minShadowing: 2,
    requireClinic: false,
  },
  {
    fromGrade: 'D1',
    toGrade: 'D2',
    minMatches: 15,
    minWrittenScore: 80,
    minPracticalScore: 80,
    minShadowing: 0,
    requireClinic: false,
  },
  {
    fromGrade: 'D2',
    toGrade: 'D3',
    minMatches: 25,
    minWrittenScore: 90,
    minPracticalScore: 90,
    minShadowing: 0,
    requireClinic: true,
  },
];

export interface ConditionCheck {
  label: string;
  current: number | boolean;
  required: number | boolean;
  met: boolean;
}

export interface PromotionStatus {
  req: PromotionRequirement;
  checks: ConditionCheck[];
  allMet: boolean;
  isCurrentStage: boolean;
  isPastStage: boolean;
}

export function getPromotionStatuses(referee: Referee): PromotionStatus[] {
  const gradeOrder: Record<string, number> = {
    Trainee: 0,
    D1: 1,
    D2: 2,
    D3: 3,
  };
  const currentLevel = gradeOrder[referee.grade] ?? 0;

  return PROMOTION_REQUIREMENTS.map((req) => {
    const fromLevel = gradeOrder[req.fromGrade] ?? 0;

    const checks: ConditionCheck[] = [
      {
        label: '경기 참여 수',
        current: referee.totalMatches,
        required: req.minMatches,
        met: referee.totalMatches >= req.minMatches,
      },
      {
        label: '필기 점수',
        current: referee.writtenScore,
        required: req.minWrittenScore,
        met: referee.writtenScore >= req.minWrittenScore,
      },
      {
        label: '실기 점수',
        current: referee.practicalScore,
        required: req.minPracticalScore,
        met: referee.practicalScore >= req.minPracticalScore,
      },
    ];

    if (req.minShadowing > 0) {
      checks.push({
        label: '섀도잉 횟수',
        current: referee.shadowingCount,
        required: req.minShadowing,
        met: referee.shadowingCount >= req.minShadowing,
      });
    }

    if (req.requireClinic) {
      checks.push({
        label: '클리닉 이수',
        current: false,
        required: true,
        met: false,
      });
    }

    const allMet = checks.every((c) => c.met);
    const isCurrentStage = currentLevel === fromLevel;
    const isPastStage = currentLevel > fromLevel;

    return { req, checks, allMet, isCurrentStage, isPastStage };
  });
}
