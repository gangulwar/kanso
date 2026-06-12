import type {
  Achievement,
  AdaptAction,
  AdaptResult,
  OnboardingAnswers,
  Plan,
  Skill,
} from '../types';
import { getAppCheckToken } from './appCheck';

const BASE_URL = 'http://localhost:8080';

const DEVICE_ID = `device-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

export interface ProgressResponse {
  plan: Plan;
  streak: number;
  unlockedAchievement: Achievement | null;
}

class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const appCheckToken = await getAppCheckToken();
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': DEVICE_ID,
        ...(appCheckToken ? { 'X-Firebase-AppCheck': appCheckToken } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Couldn’t reach the Kanso server. Check your connection and retry.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.error ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export function generatePlan(answers: OnboardingAnswers): Promise<Plan> {
  return request<Plan>('/plans', { method: 'POST', body: JSON.stringify(answers) });
}

export function masterSkill(planId: string, skillId: string): Promise<ProgressResponse> {
  return request<ProgressResponse>('/plans/skills/master', {
    method: 'POST',
    body: JSON.stringify({ planId, skillId }),
  });
}

export function skipSkill(planId: string, skillId: string): Promise<ProgressResponse> {
  return request<ProgressResponse>('/plans/skills/skip', {
    method: 'POST',
    body: JSON.stringify({ planId, skillId }),
  });
}

export function adaptSkill(plan: Plan, skill: Skill, action: AdaptAction): Promise<AdaptResult> {
  return request<AdaptResult>('/plans/skills/adapt', {
    method: 'POST',
    body: JSON.stringify({ planId: plan.id, skillId: skill.id, action }),
  });
}

export function applyAdaptation(planId: string, skillId: string, action: AdaptAction): Promise<Plan> {
  return request<Plan>('/plans/skills/adapt/apply', {
    method: 'POST',
    body: JSON.stringify({ planId, skillId, action }),
  });
}

export function suggestSkills(plan: Plan): Promise<Skill[]> {
  return request<Skill[]>(`/plans/${plan.id}/suggestions`);
}

export function addSkill(planId: string, skillId: string): Promise<Plan> {
  return request<Plan>('/plans/skills', {
    method: 'POST',
    body: JSON.stringify({ planId, skillId }),
  });
}
