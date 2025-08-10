/**
 * persist.js
 * -----------------------------------------------------
 * Tiny JSON persistence layer with atomic writes.
 * - Keeps in-memory state + flushes to server/data/*.json
 * - Uses writeFile to temp + rename for atomicity
 * - No external deps; single-process use only.
 */

const fs = require('fs')
const path = require('path')

/**
 * ensureDir
 * Ensure directory exists.
 */
function ensureDir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true })
  } catch {}
}

/**
 * readJson
 * Load JSON from file, return fallback on error.
 */
function readJson(file, fallback) {
  try {
    const raw = fs.readFileSync(file, 'utf8')
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

/**
 * atomicWrite
 * Write JSON atomically: tmp -> rename
 */
function atomicWrite(file, data) {
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

/**
 * DataStore
 * Holds all collections in memory with load/save helpers.
 */
class DataStore {
  /** Initialize store with base dir */
  constructor(baseDir) {
    this.baseDir = baseDir
    ensureDir(baseDir)

    // File paths
    this.files = {
      users: path.join(baseDir, 'users.json'),
      sessions: path.join(baseDir, 'sessions.json'),
      wallets: path.join(baseDir, 'wallets.json'),
      ledger: path.join(baseDir, 'ledger_entries.json'),
      deposits: path.join(baseDir, 'deposits.json'),
      withdrawals: path.join(baseDir, 'withdrawals.json'),
      support: path.join(baseDir, 'support_messages.json'),
      diceRounds: path.join(baseDir, 'dice_rounds.json'),
      counters: path.join(baseDir, 'id_counters.json'),
    }

    /** In-memory state */
    this.state = {
      users: [],          // [{ id, email, password, roles, kycStatus }]
      sessions: [],       // [{ token, userId, type, exp }]
      wallets: {},        // { [userId]: { USDT, USDC, BTC, ETH } }
      ledger: [],         // [{ id, accountId, userId, asset, delta, balanceAfter, refType, refId, createdAt }]
      deposits: [],       // [{ id, userId, asset, amount, status, createdAt, creditedAt }]
      withdrawals: [],    // [{ id, userId, asset, amount, toAddress, status, createdAt, updatedAt }]
      support: [],        // [{ id, userId, sender, body, createdAt }]
      diceRounds: [],     // [{ id, userId, bet, chance, target, roll, win, payout, createdAt }]
      counters: {         // incremental ids
        user: 1,
        ledger: 1,
        deposit: 1,
        withdrawal: 1,
        support: 1,
        dice: 1,
      },
    }

    this.load()
  }

  /** Load all files (idempotent) */
  load() {
    const s = this.state
    s.users = readJson(this.files.users, s.users)
    s.sessions = readJson(this.files.sessions, s.sessions)
    s.wallets = readJson(this.files.wallets, s.wallets)
    s.ledger = readJson(this.files.ledger, s.ledger)
    s.deposits = readJson(this.files.deposits, s.deposits)
    s.withdrawals = readJson(this.files.withdrawals, s.withdrawals)
    s.support = readJson(this.files.support, s.support)
    s.diceRounds = readJson(this.files.diceRounds, s.diceRounds)
    s.counters = Object.assign(s.counters, readJson(this.files.counters, {}))
  }

  /** Save all files atomically (small data; fine for demo) */
  saveAll() {
    atomicWrite(this.files.users, this.state.users)
    atomicWrite(this.files.sessions, this.state.sessions)
    atomicWrite(this.files.wallets, this.state.wallets)
    atomicWrite(this.files.ledger, this.state.ledger)
    atomicWrite(this.files.deposits, this.state.deposits)
    atomicWrite(this.files.withdrawals, this.state.withdrawals)
    atomicWrite(this.files.support, this.state.support)
    atomicWrite(this.files.diceRounds, this.state.diceRounds)
    atomicWrite(this.files.counters, this.state.counters)
  }

  /** bump counter and return id */
  nextId(key) {
    const c = this.state.counters
    const v = (c[key] || 1)
    c[key] = v + 1
    return v
  }
}

module.exports = { DataStore, ensureDir }
