import type { OnboardingAnswers } from '../../types';

export interface Step {
  key: keyof OnboardingAnswers;
  question: (answers: Partial<OnboardingAnswers>) => string;
  chips: (answers: Partial<OnboardingAnswers>) => string[];
  freeText?: boolean;
  placeholder?: string;
}

const GOAL_SUGGESTIONS: Record<string, string[]> = {
  chess: ['Beat my friends', 'Stop blundering pieces', 'Win at the local club'],
  guitar: ['Play songs casually', 'Play around a campfire', 'Write simple songs'],
  photography: ['Take photos people love', 'Shoot great travel photos'],
  cooking: ['Cook dinner party meals', 'Stop ordering takeout'],
};

function goalChips(hobby = '') {
  const key = Object.keys(GOAL_SUGGESTIONS).find(k => hobby.toLowerCase().includes(k));
  return key ? GOAL_SUGGESTIONS[key] : ['Get casually good', 'Impress my friends', 'Make it a weekly habit'];
}

export const STEPS: Step[] = [
  {
    key: 'hobby',
    question: () => 'Hey! 👋 I’m your hobby coach. What do you want to get good at?',
    chips: () => ['Guitar 🎸', 'Chess ♟️', 'Photography 📸', 'Cooking 🍳'],
    freeText: true,
    placeholder: 'Or type any hobby…',
  },
  {
    key: 'level',
    question: a => `${clean(a.hobby)} — great choice. Where are you right now?`,
    chips: () => ['Total beginner', 'Know the basics', 'Somewhere in between'],
  },
  {
    key: 'goal',
    question: () => 'And what does “good enough” look like for you? No grand ambitions needed.',
    chips: a => goalChips(a.hobby),
    freeText: true,
    placeholder: 'e.g. play songs casually…',
  },
  {
    key: 'time',
    question: () => 'Last one — how much time can you realistically give it?',
    chips: () => ['10 min a day', '30 min a day', 'Weekends only'],
  },
];

export const OUTRO = 'Perfect. Give me a moment — I’ll cut everything you don’t need and build your path. ✨';

export function clean(s = '') {
  return s.replace(/\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\s*$/u, '').trim();
}
