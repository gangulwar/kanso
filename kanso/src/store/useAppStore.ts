import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../api/client';
import type { AdaptAction, Achievement, OnboardingAnswers, Plan, Skill } from '../types';

interface AppState {
  answers: OnboardingAnswers | null;
  plan: Plan | null;
  streak: number;
  justUnlocked: Achievement | null;
  celebration: number;

  setAnswers: (answers: OnboardingAnswers) => void;
  setPlan: (plan: Plan) => void;
  masterSkill: (skillId: string) => Promise<void>;
  skipSkill: (skillId: string) => Promise<void>;
  applyAdaptation: (skillId: string, action: AdaptAction) => Promise<void>;
  clearJustUnlocked: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      answers: null,
      plan: null,
      streak: 0,
      justUnlocked: null,
      celebration: 0,

      setAnswers: answers => set({ answers }),

      setPlan: plan => set({ plan, streak: 1, justUnlocked: null, celebration: 0 }),

      masterSkill: async skillId => {
        const { plan, celebration } = get();
        if (!plan) return;
        try {
          const res = await api.masterSkill(plan.id, skillId);
          set({
            plan: res.plan,
            streak: Math.max(res.streak, 1),
            justUnlocked: res.unlockedAchievement ?? null,
            celebration: celebration + 1,
          });
        } catch (e) {
          console.warn('masterSkill failed', e);
        }
      },

      skipSkill: async skillId => {
        const { plan } = get();
        if (!plan) return;
        try {
          const res = await api.skipSkill(plan.id, skillId);
          set({ plan: res.plan });
        } catch (e) {
          console.warn('skipSkill failed', e);
        }
      },

      applyAdaptation: async (skillId, action) => {
        const { plan } = get();
        if (!plan) return;
        try {
          const updated = await api.applyAdaptation(plan.id, skillId, action);
          set({ plan: updated });
        } catch (e) {
          console.warn('applyAdaptation failed', e);
        }
      },

      clearJustUnlocked: () => set({ justUnlocked: null }),
    }),
    {
      name: 'kanso-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({ plan: s.plan, streak: s.streak }),
    },
  ),
);

export const selectCurrentSkill = (plan: Plan | null): Skill | null =>
  plan?.skills.find(s => s.status === 'current') ?? null;

export const selectCompleted = (plan: Plan | null): Skill[] =>
  plan?.skills.filter(s => s.status === 'completed') ?? [];
