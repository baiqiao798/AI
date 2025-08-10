-- BetX MVP - Initial Schema
-- Purpose: Users/Auth, Wallet (ledger), Provably Fair, Games/Rounds, Support, and Audit logs.

-- Safe defaults
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users and Auth
CREATE TABLE IF NOT EXISTS users (
  id                BIGSERIAL PRIMARY KEY,
  email             TEXT NOT NULL UNIQUE,
  password_hash     TEXT NOT NULL,
  roles             TEXT[] NOT NULL DEFAULT ARRAY['user'],
  status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  kyc_status        TEXT NOT NULL DEFAULT 'unverified' CHECK (kyc_status IN ('unverified','pending','verified','rejected')),
  last_login_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id                 BIGSERIAL PRIMARY KEY,
  user_id            BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  user_agent         TEXT,
  ip                 INET,
  expires_at         TIMESTAMPTZ NOT NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- Games Catalog
CREATE TABLE IF NOT EXISTS games (
  id          BIGSERIAL PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE CHECK (code IN ('slots','dice','hilo','blackjack','bingo','roulette')),
  name        TEXT NOT NULL,
  rtp         NUMERIC(5,4) NOT NULL DEFAULT 0.9700, -- e.g., 0.9700 = 97.00%
  volatility  TEXT NOT NULL DEFAULT 'medium',
  status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Provably Fair Seeds (history + active flag)
CREATE TABLE IF NOT EXISTS pf_seeds (
  id                     BIGSERIAL PRIMARY KEY,
  server_seed_hash       TEXT NOT NULL, -- sha256:<hex>
  revealed_server_seed   TEXT,          -- non-null when rotated/revealed
  active                 BOOLEAN NOT NULL DEFAULT FALSE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revealed_at            TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_pf_seeds_active_true ON pf_seeds(active) WHERE active = TRUE;

-- Rounds (single-step settlement)
CREATE TABLE IF NOT EXISTS rounds (
  id               BIGSERIAL PRIMARY KEY,
  game_code        TEXT NOT NULL CHECK (game_code IN ('slots','dice','hilo','blackjack','bingo','roulette')),
  user_id          BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  input            JSONB NOT NULL,
  outcome          JSONB NOT NULL,
  wager_amount     NUMERIC(20,8) NOT NULL DEFAULT 0,
  payout_amount    NUMERIC(20,8) NOT NULL DEFAULT 0,
  server_seed_hash TEXT NOT NULL,
  client_seed      TEXT NOT NULL,
  nonce            BIGINT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_rounds_user_time ON rounds(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rounds_game_time ON rounds(game_code, created_at DESC);

-- Wallet: Accounts & Entries (double-entry light)
CREATE TABLE IF NOT EXISTS ledger_accounts (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT REFERENCES users(id) ON DELETE CASCADE,
  asset       TEXT NOT NULL, -- e.g., USDT, BTC, ETH
  type        TEXT NOT NULL CHECK (type IN ('main','locked','fee')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, asset, type)
);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id              BIGSERIAL PRIMARY KEY,
  account_id      BIGINT NOT NULL REFERENCES ledger_accounts(id) ON DELETE CASCADE,
  delta           NUMERIC(20,8) NOT NULL,         -- positive/negative
  balance_after   NUMERIC(20,8) NOT NULL,
  ref_type        TEXT NOT NULL CHECK (ref_type IN ('deposit','withdraw','bet','payout','fee','adjust')),
  ref_id          TEXT,                            -- free-form reference (round id, tx id...)
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_entries_account_time ON ledger_entries(account_id, created_at DESC);

-- Payment stubs (no real chain)
CREATE TABLE IF NOT EXISTS deposits (
  id            BIGSERIAL PRIMARY KEY,
  user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset         TEXT NOT NULL,
  amount        NUMERIC(20,8) NOT NULL CHECK (amount > 0),
  status        TEXT NOT NULL CHECK (status IN ('requested','credited')) DEFAULT 'requested',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  credited_at   TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_deposits_user_time ON deposits(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS withdrawals (
  id            BIGSERIAL PRIMARY KEY,
  user_id       BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset         TEXT NOT NULL,
  amount        NUMERIC(20,8) NOT NULL CHECK (amount > 0),
  to_address    TEXT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('requested','approved','broadcast','completed','rejected')) DEFAULT 'requested',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_time ON withdrawals(user_id, created_at DESC);

-- Support (conversations + messages)
CREATE TABLE IF NOT EXISTS support_conversations (
  id               BIGSERIAL PRIMARY KEY,
  user_id          BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status           TEXT NOT NULL CHECK (status IN ('open','closed')) DEFAULT 'open',
  assigned_agent   TEXT, -- kefu1/kefu2/kefu3 (MVP)
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_conv_user ON support_conversations(user_id);

CREATE TABLE IF NOT EXISTS support_messages (
  id               BIGSERIAL PRIMARY KEY,
  conversation_id  BIGINT NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
  sender           TEXT NOT NULL CHECK (sender IN ('user','agent','system')),
  body             TEXT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_msg_conv_time ON support_messages(conversation_id, created_at);

-- Audit Logs (security-sensitive actions)
CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGSERIAL PRIMARY KEY,
  actor_type  TEXT NOT NULL,  -- user|agent|system
  actor_id    BIGINT,
  action      TEXT NOT NULL,  -- e.g., auth.login, pf.rotate, wallet.withdraw.request
  target      TEXT,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_logs(created_at DESC);

-- Seed initial data
INSERT INTO games (code, name, rtp, volatility, status) VALUES
  ('slots',     'Slots (3x3 Single Line)', 0.9700, 'medium', 'active'),
  ('dice',      'Crypto Dice',             0.9900, 'low',    'active'),
  ('hilo',      'Hi-Lo Cards',             0.9800, 'medium', 'active'),
  ('blackjack', 'Blackjack (Simplified)',  0.9850, 'medium', 'active'),
  ('bingo',     'Instant Bingo',           0.9600, 'high',   'active'),
  ('roulette',  'European Roulette',       0.9730, 'high',   'active')
ON CONFLICT (code) DO NOTHING;

-- Initialize a PF seed placeholder (backend should rotate on start)
INSERT INTO pf_seeds (server_seed_hash, active)
VALUES ('sha256:placeholder_seed_hash_replace_on_boot', TRUE)
ON CONFLICT DO NOTHING;
