/**
 * BetX Mock API Server (Node http, zero-deps) + JSON persistence
 * ---------------------------------------------------------
 * Purpose:
 * - Provide real HTTP routes with in-memory data backed by JSON files
 * - All funds flow ONLY in internal ledger; no real payments or chains
 * - Data persisted under server/data (Docker volume mounted) to survive restarts
 *
 * Security notes:
 * - Demo only. Passwords are plain text. Do not use in production.
 */

const http = require('http')
const crypto = require('crypto')
const { URL } = require('url')
const path = require('path')
const { DataStore, ensureDir } = require('./persist')

/** Server config via env */
const PORT = Number(process.env.PORT || 4000)
/** Allowed front origins for CORS with credentials */
const ALLOW_ORIGINS = (process.env.FRONT_ORIGIN || 'http://localhost:8080,http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)

/** Data dir + store */
const DATA_DIR = path.join(__dirname, 'data')
ensureDir(DATA_DIR)
const store = new DataStore(DATA_DIR)

/** Public user shape */
function publicUser(u) {
  return { id: u.id, email: u.email, roles: u.roles, kycStatus: u.kycStatus }
}

/**
 * corsHeaders
 * CORS headers for credentials flow
 */
function corsHeaders(origin) {
  const allow = ALLOW_ORIGINS.includes(origin) ? origin : ALLOW_ORIGINS[0]
  return {
    'access-control-allow-origin': allow,
    'access-control-allow-credentials': 'true',
    vary: 'Origin',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'GET,POST,HEAD,OPTIONS',
  }
}

/**
 * writeJson
 * Write JSON with CORS
 */
function writeJson(res, reqOrigin, status, data, extraHeaders = {}) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    ...corsHeaders(reqOrigin),
    ...extraHeaders,
  }
  res.writeHead(status, headers)
  res.end(JSON.stringify(data))
}

/** parse cookies */
function parseCookies(req) {
  const header = req.headers['cookie']
  if (!header) return {}
  return header.split(';').reduce((acc, part) => {
    const [k, ...rest] = part.split('=')
    acc[k.trim()] = decodeURIComponent((rest.join('=') || '').trim())
    return acc
  }, {})
}

/** cookieString */
function cookieString(name, value, opts = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`]
  if (opts.httpOnly !== false) parts.push('HttpOnly')
  parts.push('Path=/')
  if (opts.sameSite) parts.push(`SameSite=${opts.sameSite}`)
  if (opts.maxAge != null) parts.push(`Max-Age=${opts.maxAge}`)
  if (opts.domain) parts.push(`Domain=${opts.domain}`)
  if (opts.secure) parts.push('Secure')
  return parts.join('; ')
}

/** readJson body with limit */
function readJson(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) {
        reject(new Error('payload too large'))
        try { req.destroy() } catch {}
        return
      }
      chunks.push(c)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8') || '{}'
        resolve(JSON.parse(raw))
      } catch (e) {
        reject(new Error('invalid json'))
      }
    })
    req.on('error', reject)
  })
}

/** random token */
function newToken() {
  return crypto.randomBytes(24).toString('hex')
}

/** create session (persist tokens) */
function createSession(userId) {
  const access = newToken()
  const refresh = newToken()
  const now = Date.now()
  const accessExp = now + 1000 * 60 * 20 // 20 minutes
  const refreshExp = now + 1000 * 60 * 60 * 24 * 7 // 7 days
  // persist sessions
  store.state.sessions.push({ token: access, userId, type: 'access', exp: accessExp })
  store.state.sessions.push({ token: refresh, userId, type: 'refresh', exp: refreshExp })
  store.saveAll()
  return { access, refresh, accessExp, refreshExp }
}

/** get user by access cookie */
function getUserByAccessCookie(req) {
  try {
    const cookies = parseCookies(req)
    const token = cookies['betx_access']
    if (!token) return null
    const s = store.state.sessions.find((x) => x.token === token)
    if (!s || s.type !== 'access' || s.exp < Date.now()) return null
    const user = store.state.users.find((u) => u.id === s.userId)
    return user || null
  } catch {
    return null
  }
}

/** ensureWallet: create wallet balances for user if missing */
function ensureWallet(userId) {
  const w = store.state.wallets
  if (!w[userId]) {
    w[userId] = { USDT: 200, USDC: 0, BTC: 0.003, ETH: 0.15 }
    store.saveAll()
  }
}

/** addLedger: push a ledger entry and return it */
function addLedger(userId, asset, delta, refType, refId) {
  const w = store.state.wallets[userId] || { USDT: 0, USDC: 0, BTC: 0, ETH: 0 }
  const nextBal = Number((Number(w[asset] || 0) + Number(delta)).toFixed(8))
  w[asset] = nextBal
  const id = store.nextId('ledger')
  const entry = {
    id,
    accountId: `${userId}:${asset}`,
    userId,
    asset,
    delta: Number(delta),
    balanceAfter: nextBal,
    refType,
    refId,
    createdAt: new Date().toISOString(),
  }
  store.state.ledger.push(entry)
  store.state.wallets[userId] = w
  return entry
}

/** price map for USD conversion (demo) */
const PRICE = { USDT: 1, USDC: 1, BTC: 62000, ETH: 3200 }

/** random roll in 0..99.99 (crypto if available) */
function roll99() {
  try {
    const buf = crypto.randomBytes(4) // 32-bit
    const n = buf.readUInt32BE(0) / 2 ** 32
    return Math.floor(n * 10000) / 100
  } catch {
    return Math.floor(Math.random() * 10000) / 100
  }
}

/** payout multiplier: 98 / chance */
function payoutMultiplier(chance) {
  const c = Math.min(98, Math.max(2, Number(chance)))
  return 98 / c
}

/**
 * Routes
 */
const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || ''
  const url = new URL(req.url || '/', `http://${req.headers.host}`)
  const pathName = url.pathname
  const method = req.method || 'GET'

  // Preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(origin))
    return res.end()
  }

  // Health
  if (method === 'HEAD' && pathName === '/health') {
    res.writeHead(200, corsHeaders(origin))
    return res.end()
  }
  if (method === 'GET' && pathName === '/health') {
    return writeJson(res, origin, 200, { ok: true, persisted: true })
  }

  // Auth: Register
  if (method === 'POST' && pathName === '/auth/register') {
    try {
      const body = await readJson(req)
      const email = String(body.email || '').trim().toLowerCase()
      const password = String(body.password || '')
      if (!email || !password || password.length < 6) {
        return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid input' })
      }
      if (store.state.users.some((u) => u.email === email)) {
        return writeJson(res, origin, 400, { code: 'email_exists', message: 'Email already registered' })
      }
      const id = store.nextId('user')
      const user = { id, email, password, roles: ['user'], kycStatus: 'unverified' }
      store.state.users.push(user)
      ensureWallet(id)
      store.saveAll()
      return writeJson(res, origin, 201, { userId: id })
    } catch {
      return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
    }
  }

  // Auth: Login
  if (method === 'POST' && pathName === '/auth/login') {
    try {
      const body = await readJson(req)
      const email = String(body.email || '').trim().toLowerCase()
      const password = String(body.password || '')
      const user = store.state.users.find((u) => u.email === email)
      if (!user) {
        return writeJson(res, origin, 404, { code: 'not_found', message: 'User not found' })
      }
      if (user.password !== password) {
        return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Wrong password' })
      }
      const sess = createSession(user.id)
      const setCookies = [
        cookieString('betx_access', sess.access, { sameSite: 'Lax', httpOnly: true, maxAge: 60 * 20 }),
        cookieString('betx_refresh', sess.refresh, { sameSite: 'Lax', httpOnly: true, maxAge: 60 * 60 * 24 * 7 }),
      ]
      const headers = { 'set-cookie': setCookies }
      return writeJson(res, origin, 200, { user: publicUser(user) }, headers)
    } catch {
      return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
    }
  }

  // Auth: Logout (clear cookies)
  if (method === 'POST' && pathName === '/auth/logout') {
    const setCookies = [
      cookieString('betx_access', '', { sameSite: 'Lax', httpOnly: true, maxAge: 0 }),
      cookieString('betx_refresh', '', { sameSite: 'Lax', httpOnly: true, maxAge: 0 }),
    ]
    const headers = { 'set-cookie': setCookies }
    return writeJson(res, origin, 200, { ok: true }, headers)
  }

  // Auth: Refresh (kept for compatibility; optional)
  if (method === 'POST' && pathName === '/auth/refresh') {
    const cookies = parseCookies(req)
    const token = cookies['betx_refresh']
    const sess = token && store.state.sessions.find((x) => x.token === token)
    if (!sess || sess.type !== 'refresh' || sess.exp < Date.now()) {
      return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Invalid refresh' })
    }
    const user = store.state.users.find((u) => u.id === sess.userId)
    if (!user) {
      return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Unknown user' })
    }
    const newSess = createSession(user.id)
    const setCookies = [
      cookieString('betx_access', newSess.access, { sameSite: 'Lax', httpOnly: true, maxAge: 60 * 20 }),
      cookieString('betx_refresh', newSess.refresh, { sameSite: 'Lax', httpOnly: true, maxAge: 60 * 60 * 24 * 7 }),
    ]
    const headers = { 'set-cookie': setCookies }
    return writeJson(res, origin, 200, { user: publicUser(user) }, headers)
  }

  // Me
  if (method === 'GET' && pathName === '/me') {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })
    return writeJson(res, origin, 200, { user: publicUser(user) })
  }

  // Games metadata
  if (method === 'GET' && pathName === '/games') {
    const games = [
      { code: 'slots', name: 'Slots (3x3 Single Line)', rtp: 0.97, volatility: 'medium', status: 'active' },
      { code: 'dice', name: 'Crypto Dice', rtp: 0.99, volatility: 'low', status: 'active' },
      { code: 'hilo', name: 'Hi-Lo Cards', rtp: 0.98, volatility: 'medium', status: 'active' },
      { code: 'blackjack', name: 'Blackjack (Simplified)', rtp: 0.985, volatility: 'medium', status: 'active' },
      { code: 'bingo', name: 'Instant Bingo', rtp: 0.96, volatility: 'high', status: 'active' },
      { code: 'roulette', name: 'European Roulette', rtp: 0.973, volatility: 'high', status: 'active' },
    ]
    return writeJson(res, origin, 200, games)
  }

  // Wallet summary (with recent entries)
  if (method === 'GET' && pathName === '/wallet/summary') {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })
    ensureWallet(user.id)
    const w = store.state.wallets[user.id]
    const assets = Object.entries(w).map(([asset, balance]) => ({ asset, balance }))
    const totalUsd =
      Number((w.USDT || 0) * PRICE.USDT) +
      Number((w.USDC || 0) * PRICE.USDC) +
      Number((w.BTC || 0) * PRICE.BTC) +
      Number((w.ETH || 0) * PRICE.ETH)
    const recent = store.state.ledger
      .filter((e) => e.userId === user.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 20)
      .map((e) => ({
        id: e.id,
        type: e.refType, // 'deposit' | 'withdraw' | 'bet' | 'payout' | 'fee' | 'adjust'
        asset: e.asset,
        amount: Math.abs(e.delta),
        sign: e.delta >= 0 ? '+' : '-',
        at: e.createdAt,
        refId: e.refId,
      }))
    return writeJson(res, origin, 200, { totalUsd, assets, recent })
  }

  // Wallet deposits (internal ledger only)
  if (method === 'POST' && pathName === '/wallet/deposits') {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })
    try {
      const body = await readJson(req)
      const asset = String(body.asset || 'USDT')
      const amount = Number(body.amount || 0)
      if (!asset || !(amount > 0)) {
        return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid input' })
      }
      ensureWallet(user.id)
      const depId = store.nextId('deposit')
      store.state.deposits.push({
        id: depId,
        userId: user.id,
        asset,
        amount,
        status: 'requested',
        createdAt: new Date().toISOString(),
        creditedAt: null,
      })
      // For demo: immediate credit
      const entry = addLedger(user.id, asset, +amount, 'deposit', `dep:${depId}`)
      store.saveAll()
      return writeJson(res, origin, 200, { id: depId, status: 'requested', balanceAfter: entry.balanceAfter })
    } catch {
      return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
    }
  }

  // Wallet withdrawals (internal ledger only)
  if (method === 'POST' && pathName === '/wallet/withdrawals') {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })
    try {
      const body = await readJson(req)
      const asset = String(body.asset || 'USDT')
      const amount = Number(body.amount || 0)
      const toAddress = String(body.toAddress || 'demo-address')
      if (!asset || !(amount > 0) || !toAddress) {
        return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid input' })
      }
      ensureWallet(user.id)
      const bal = Number(store.state.wallets[user.id][asset] || 0)
      if (bal < amount) {
        return writeJson(res, origin, 400, { code: 'insufficient', message: 'Insufficient balance' })
      }
      const wid = store.nextId('withdrawal')
      store.state.withdrawals.push({
        id: wid,
        userId: user.id,
        asset,
        amount,
        toAddress,
        status: 'requested',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      const entry = addLedger(user.id, asset, -amount, 'withdraw', `wd:${wid}`)
      store.saveAll()
      return writeJson(res, origin, 200, { id: wid, status: 'requested', balanceAfter: entry.balanceAfter })
    } catch {
      return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
    }
  }

  // Support messages (persist)
  if (pathName === '/support/messages' && (method === 'GET' || method === 'POST')) {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })
    if (method === 'GET') {
      const list = store.state.support
        .filter((m) => m.userId === user.id)
        .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
        .map((m) => ({
          id: m.id,
          conversationId: 1,
          sender: m.sender,
          body: m.body,
          createdAt: m.createdAt,
        }))
      return writeJson(res, origin, 200, list)
    }
    if (method === 'POST') {
      try {
        const body = await readJson(req)
        const text = String(body.body || '').trim()
        if (!text) {
          return writeJson(res, origin, 400, { code: 'bad_request', message: 'Empty body' })
        }
        const id = store.nextId('support')
        const now = new Date().toISOString()
        store.state.support.push({ id, userId: user.id, sender: 'user', body: text, createdAt: now })
        store.saveAll()
        return writeJson(res, origin, 201, { id, conversationId: 1, sender: 'user', body: text, createdAt: now })
      } catch {
        return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
      }
    }
  }

  // Dice rounds (persist + internal ledger settlement in USDT)
  if (pathName === '/games/dice/rounds' && (method === 'GET' || method === 'POST')) {
    const user = getUserByAccessCookie(req)
    if (!user) return writeJson(res, origin, 401, { code: 'unauthorized', message: 'Not logged in' })

    if (method === 'GET') {
      const list = store.state.diceRounds
        .filter((r) => r.userId === user.id)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 200)
      return writeJson(res, origin, 200, list)
    }

    if (method === 'POST') {
      try {
        const body = await readJson(req)
        const betAmount = Number(body.betAmount || 0)
        const chance = Number(body.chance || 50)
        const target = String(body.target || 'under') === 'over' ? 'over' : 'under'
        if (!(betAmount > 0) || chance < 2 || chance > 98) {
          return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid bet' })
        }
        ensureWallet(user.id)
        const bal = Number(store.state.wallets[user.id].USDT || 0)
        if (bal < betAmount) {
          return writeJson(res, origin, 400, { code: 'insufficient', message: 'Insufficient balance' })
        }

        // Place bet: ledger -bet
        const roundId = store.nextId('dice')
        addLedger(user.id, 'USDT', -betAmount, 'bet', `dice:${roundId}`)

        // Compute outcome
        const roll = roll99()
        const isWin = target === 'under' ? roll < chance : roll > 100 - chance
        const mult = payoutMultiplier(chance)
        const payout = isWin ? Number((betAmount * mult).toFixed(4)) : 0

        if (isWin) {
          addLedger(user.id, 'USDT', +payout, 'payout', `dice:${roundId}`)
        }

        const rec = {
          id: roundId,
          userId: user.id,
          bet: Number(betAmount.toFixed(4)),
          chance,
          target,
          roll: Number(roll.toFixed(2)),
          win: isWin,
          payout,
          createdAt: new Date().toISOString(),
        }
        store.state.diceRounds.push(rec)
        store.saveAll()
        return writeJson(res, origin, 201, rec)
      } catch {
        return writeJson(res, origin, 400, { code: 'bad_request', message: 'Invalid JSON' })
      }
    }
  }

  // Fallback
  writeJson(res, origin, 404, { code: 'not_found', message: 'Unknown route' })
})

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${PORT} (data: ${DATA_DIR})`)
})
