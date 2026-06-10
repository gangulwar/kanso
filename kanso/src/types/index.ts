export type Difficulty = 'easy' | 'medium' | 'hard';

export type SkillStatus = 'upcoming' | 'current' | 'completed' | 'skipped';

export interface Resource {
  id: string;
  kind: 'video' | 'guide';
  title: string;
  duration: string;
}

export interface Skill {
  id: string;
  title: string;
  why: string;
  minutes: number;
  difficulty: Difficulty;
  status: SkillStatus;
  resources: Resource[];
  unlocks: string;
}

export interface Achievement {
  id: string;
  emoji: string;
  title: string;
  description: string;
  threshold: number;
}

export interface Plan {
  id: string;
  hobby: string;
  goal: string;
  milestone: string;
  skills: Skill[];
  achievements: Achievement[];
}

export interface OnboardingAnswers {
  hobby: string;
  level: string;
  goal: string;
  time: string;
}

export type AdaptAction = 'easier' | 'replace' | 'skip';

export interface AdaptResult {
  skill: Skill | null;
  message: string;
}
