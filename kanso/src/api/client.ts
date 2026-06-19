import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Achievement,
  AdaptAction,
  AdaptResult,
  OnboardingAnswers,
  Plan,
  Skill,
} from '../types';

const BASE_URL = 'http://localhost:8080';

let deviceId: string | null = null;

async function getDeviceId(): Promise<string> {
  if (deviceId) return deviceId;
  const stored = await AsyncStorage.getItem('kanso-device-id').catch(() => null);
  deviceId = stored ?? `device-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  if (!stored) {
    AsyncStorage.setItem('kanso-device-id', deviceId).catch(() => {});
  }
  return deviceId;
}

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

let sessionToken: string | null = null;

async function fetchSessionToken(): Promise<string> {
  const res = await fetch(`${BASE_URL}/session`, {
    method: 'POST',
    headers: { 'X-Device-Id': await getDeviceId() },
  });
  if (!res.ok) {
    throw new ApiError(`Couldn’t start a session (${res.status})`);
  }
  const body: { token: string } = await res.json();
  return body.token;
}

async function request<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  let res: Response;
  try {
    sessionToken ??= await fetchSessionToken();
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-Device-Id': await getDeviceId(),
        'X-Session-Token': sessionToken,
        ...options.headers,
      },
    });
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('Couldn’t reach the Kanso server. Check your connection and retry.');
  }
  if (res.status === 401 && retry) {
    sessionToken = null;
    return request<T>(path, options, false);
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

export interface HobbyCheckResult {
  valid: boolean;
  reason?: string;
  goalQuestion?: string;
  goalChips?: string[];
}

export function checkHobby(hobby: string): Promise<HobbyCheckResult> {
  return request<HobbyCheckResult>('/hobby/check', {
    method: 'POST',
    body: JSON.stringify({ hobby }),
  });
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

export interface SkillContentResult {
  content: string;
  ready: boolean;
}

export function fetchSkillContent(planId: string, skillId: string): Promise<SkillContentResult> {
  return request<SkillContentResult>('/plans/skills/content', {
    method: 'POST',
    body: JSON.stringify({ planId, skillId }),
  });
}

