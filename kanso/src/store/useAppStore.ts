import { create } from 'zustand';
import type { Achievement, OnboardingAnswers, Plan, Skill } from '../types';

interface AppState {
  answers: OnboardingAnswers | null;
  plan: Plan | null;
  streak: number;
  justUnlocked: Achievement | null;
  celebration: number;

  setAnswers: (answers: OnboardingAnswers) => void;
  setPlan: (plan: Plan) => void;
  masterSkill: (skillId: string) => void;
  replaceSkill: (skillId: string, next: Skill) => void;
  skipSkill: (skillId: string) => void;
  addSkill: (skill: Skill) => void;
  clearJustUnlocked: () => void;
}

function normalize(skills: Skill[]): Skill[] {
  let currentAssigned = false;
  return skills.map(s => {
    if (s.status === 'completed' || s.status === 'skipped') return s;
    if (!currentAssigned) {
      currentAssigned = true;
      return { ...s, status: 'current' as const };
    }
    return { ...s, status: 'upcoming' as const };
  });
}

export const useAppStore = create<AppState>((set, get) => ({
  answers: null,
  plan: null,
  streak: 0,
  justUnlocked: null,
  celebration: 0,

  setAnswers: answers => set({ answers }),

  setPlan: plan => set({ plan, streak: 1, justUnlocked: null, celebration: 0 }),

  masterSkill: skillId => {
    const { plan, streak, celebration } = get();
    if (!plan) return;

    const skills = normalize(
      plan.skills.map(s => (s.id === skillId ? { ...s, status: 'completed' as const } : s)),
    );
    const completedCount = skills.filter(s => s.status === 'completed').length;
    const unlocked =
      plan.achievements.find(a => a.threshold === completedCount) ?? null;

    set({
      plan: { ...plan, skills },
      streak: streak + 1,
      justUnlocked: unlocked,
      celebration: celebration + 1,
    });
  },

  replaceSkill: (skillId, next) => {
    const { plan } = get();
    if (!plan) return;
    set({
      plan: {
        ...plan,
        skills: plan.skills.map(s => (s.id === skillId ? next : s)),
      },
    });
  },

  skipSkill: skillId => {
    const { plan } = get();
    if (!plan) return;
    set({
      plan: {
        ...plan,
        skills: normalize(
          plan.skills.map(s => (s.id === skillId ? { ...s, status: 'skipped' as const } : s)),
        ),
      },
    });
  },

  addSkill: skill => {
    const { plan } = get();
    if (!plan) return;
    set({
      plan: { ...plan, skills: normalize([...plan.skills, { ...skill, status: 'upcoming' }]) },
    });
  },

  clearJustUnlocked: () => set({ justUnlocked: null }),
}));

export const selectCurrentSkill = (plan: Plan | null): Skill | null =>
  plan?.skills.find(s => s.status === 'current') ?? null;

export const selectCompleted = (plan: Plan | null): Skill[] =>
  plan?.skills.filter(s => s.status === 'completed') ?? [];
