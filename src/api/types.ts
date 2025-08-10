/**
 * API Types
 * -----------------------------------------
 * Minimal TypeScript contracts used by the frontend client to talk to the mock backend.
 * Extended with wallet recent entries and dice rounds for persistence demo.
 */

export type Role = 'user' | 'agent' | 'admin'

/**
 * User
 * Basic user shape returned by /auth/login and /me.
 */
export interface User {
  /** Numeric user id */
  id: number
  /** Email address */
  email: string
  /** Role array */
  roles: Role[]
  /** KYC status union */
  kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected'
}

/**
 * MeResponse
 * Wrapper for user payload.
 */
export interface MeResponse {
  user: User
}

/**
 * AuthRegisterRequest
 * Register request body.
 */
export interface AuthRegisterRequest {
  email: string
  password: string
}

/**
 * AuthRegisterResponse
 * Response for registration.
 */
export interface AuthRegisterResponse {
  userId: number
}

/**
 * ApiGame
 * A single game metadata from backend.
 */
export interface ApiGame {
  code: 'slots' | 'dice' | 'hilo' | 'blackjack' | 'bingo' | 'roulette'
  name: string
  rtp: number
  volatility: 'low' | 'medium' | 'high'
  status: 'active' | 'disabled'
}

/**
 * WalletRecentEntry
 * A simplified recent ledger entry returned alongside summary.
 */
export interface WalletRecentEntry {
  id: number
  /** deposit | withdraw | bet | payout | fee | adjust */
  type: 'deposit' | 'withdraw' | 'bet' | 'payout' | 'fee' | 'adjust'
  asset: 'USDT' | 'USDC' | 'BTC' | 'ETH'
  amount: number
  /** '+' for credit, '-' for debit */
  sign: '+' | '-'
  at: string
  refId: string
}

/**
 * WalletSummary
 * Aggregated wallet balances.
 */
export interface WalletSummary {
  totalUsd: number
  assets: Array<{ asset: string; balance: number }>
  /** Optional recent entries from server */
  recent?: WalletRecentEntry[]
}

/**
 * DepositRequest
 * A stub deposit request.
 */
export interface DepositRequest {
  asset: string
  amount: number
}

/**
 * DepositResponse
 * A stub deposit response.
 */
export interface DepositResponse {
  id: number
  status: 'requested' | 'credited'
  /** Optional balanceAfter from server */
  balanceAfter?: number
}

/**
 * WithdrawalRequest
 * A stub withdrawal request.
 */
export interface WithdrawalRequest {
  asset: string
  amount: number
  toAddress: string
}

/**
 * WithdrawalResponse
 * A stub withdrawal response.
 */
export interface WithdrawalResponse {
  id: number
  status: 'requested' | 'approved' | 'broadcast' | 'completed' | 'rejected'
  /** Optional balanceAfter from server */
  balanceAfter?: number
}

/**
 * SupportMessage
 * Minimal support message shape.
 */
export interface SupportMessage {
  id: number
  conversationId: number
  sender: 'user' | 'agent' | 'system'
  body: string
  createdAt: string
}

/**
 * DiceRound
 * Persisted dice round record.
 */
export interface DiceRound {
  id: number
  userId: number
  bet: number
  chance: number
  target: 'under' | 'over'
  roll: number
  win: boolean
  payout: number
  createdAt: string
}

/**
 * DicePlayRequest
 * Request payload for playing a dice round.
 */
export interface DicePlayRequest {
  betAmount: number
  chance: number
  target: 'under' | 'over'
}
