import type { PlayerIdentity, MatchResult } from '../types/game'

const BASE_URL = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return response.json()
}

export async function getIdentity(): Promise<PlayerIdentity> {
  return request<PlayerIdentity>('/guest/init')
}

export async function startMatch(userId: string, nickname: string, avatarId: number): Promise<MatchResult> {
  return request<MatchResult>('/match/start', {
    method: 'POST',
    body: JSON.stringify({ userId, nickname, avatarId }),
  })
}

export async function cancelMatch(userId: string): Promise<{ status: string }> {
  return request('/match/cancel', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  })
}

export async function startAIMatch(userId: string, nickname: string, avatarId: number): Promise<MatchResult> {
  return request<MatchResult>('/match/ai', {
    method: 'POST',
    body: JSON.stringify({ userId, nickname, avatarId }),
  })
}

export async function pollMatch(userId: string): Promise<MatchResult> {
  return request<MatchResult>(`/match/poll?userId=${encodeURIComponent(userId)}`)
}

export async function getGameState(roomId: string, userId: string): Promise<unknown> {
  return request(`/game/state?roomId=${encodeURIComponent(roomId)}&userId=${encodeURIComponent(userId)}`)
}
