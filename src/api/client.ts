/**
 * API Client
 * -----------------------------------------
 * Lightweight fetch wrappers to the mock backend (Node http) with graceful fallback:
 * - Prefer server if /health is reachable
 * - On failure, local demo logic takes over
 * Extended with wallet recent entries and dice rounds endpoints.
 */

import type {
  ApiGame,
  AuthRegisterRequest,
  AuthRegisterResponse,
  DepositRequest,
  DepositResponse,
  MeResponse,
  SupportMessage,
  WalletSummary,
  WithdrawalRequest,
  WithdrawalResponse,
  DiceRound,
  DicePlayRequest,
} from './types'

/**
 * ApiConfig
 * Basic API configuration.
 */
interface ApiConfig {
  /** Base URL for the mock API */
  baseUrl: string
  /** Timeout in ms for each request */
  timeoutMs: number
  /** Whether to include credentials (cookies) */
  includeCredentials: boolean
}

/**
 * Default API config
 */
const config: ApiConfig = {
  baseUrl: (typeof window !== 'undefined' && (window as any).__BETX_API_BASE__) || 'http://localhost:4000',
  timeoutMs: 2500,
  includeCredentials: true,
}

/**
 * fetchJson
 * Fetch with timeout and JSON parsing.
 */
async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const t = window.setTimeout(() => controller.abort(), config.timeoutMs)
  try {
    const res = await fetch(config.baseUrl + path, {
      ...init,
      credentials: config.includeCredentials ? 'include' : 'same-origin',
      signal: controller.signal,
      headers: {
        'content-type': 'application/json',
        ...(init && init.headers ? init.headers : {}),
      },
    })
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const data = (await res.json()) as T
    return data
  } finally {
    window.clearTimeout(t)
  }
}

/**
 * availability cache
 */
let _available: boolean | null = null

/**
 * isApiAvailable
 * Ping the /health endpoint once and cache the result.
 */
export async function isApiAvailable(): Promise<boolean> {
  if (_available != null) return _available
  try {
    const controller = new AbortController()
    const t = window.setTimeout(() => controller.abort(), config.timeoutMs)
    const res = await fetch(config.baseUrl + '/health', {
      method: 'HEAD',
      credentials: config.includeCredentials ? 'include' : 'same-origin',
      signal: controller.signal,
    })
    window.clearTimeout(t)
    _available = res.ok
    return _available
  } catch {
    _available = false
    return false
  }
}

/**
 * register
 * Try register via backend.
 */
export async function register(body: AuthRegisterRequest): Promise<AuthRegisterResponse> {
  return fetchJson<AuthRegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

/**
 * login
 * Try login via backend, returns MeResponse.
 */
export async function login(email: string, password: string): Promise<MeResponse> {
  return fetchJson<MeResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

/**
 * getMe
 * Return current user info. 401 if not logged in.
 */
export async function getMe(): Promise<MeResponse> {
  return fetchJson<MeResponse>('/me', { method: 'GET' })
}

/**
 * logout
 * Server-side logout (clear cookies). Safe to call even if not logged in.
 */
export async function logout(): Promise<{ ok: true }> {
  return fetchJson<{ ok: true }>('/auth/logout', { method: 'POST' })
}

/**
 * getGames
 * Load games list from backend.
 */
export async function getGames(): Promise<ApiGame[]> {
  return fetchJson<ApiGame[]>('/games', { method: 'GET' })
}

/**
 * getWalletSummary
 * Fetch wallet balances for current user.
 */
export async function getWalletSummary(): Promise<WalletSummary> {
  return fetchJson<WalletSummary>('/wallet/summary', { method: 'GET' })
}

/**
 * requestDeposit
 * Create a deposit request (stub).
 */
export async function requestDeposit(d: DepositRequest): Promise<DepositResponse> {
  return fetchJson<DepositResponse>('/wallet/deposits', {
    method: 'POST',
    body: JSON.stringify(d),
  })
}

/**
 * requestWithdraw
 * Create a withdrawal request (stub).
 */
export async function requestWithdraw(d: WithdrawalRequest): Promise<WithdrawalResponse> {
  return fetchJson<WithdrawalResponse>('/wallet/withdrawals', {
    method: 'POST',
    body: JSON.stringify(d),
  })
}

/**
 * listSupportMessages
 * Return the current conversation messages (persisted).
 */
export async function listSupportMessages(): Promise<SupportMessage[]> {
  return fetchJson<SupportMessage[]>('/support/messages', { method: 'GET' })
}

/**
 * sendSupportMessage
 * Send a message to support (persisted).
 */
export async function sendSupportMessage(body: string): Promise<SupportMessage> {
  return fetchJson<SupportMessage>('/support/messages', {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

/**
 * listDiceRounds
 * Fetch user's dice history (persisted).
 */
export async function listDiceRounds(): Promise<DiceRound[]> {
  return fetchJson<DiceRound[]>('/games/dice/rounds', { method: 'GET' })
}

/**
 * playDiceRound
 * Settle a dice round on server (ledger + history).
 */
export async function playDiceRound(req: DicePlayRequest): Promise<DiceRound> {
  return fetchJson<DiceRound>('/games/dice/rounds', {
    method: 'POST',
    body: JSON.stringify(req),
  })
}
