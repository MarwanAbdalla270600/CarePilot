CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE users (
  id            bigserial PRIMARY KEY,
  email         varchar(255) UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name     varchar(255) NOT NULL,
  role          varchar(20) NOT NULL DEFAULT 'doctor' CHECK (role IN ('doctor', 'admin')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE refresh_tokens (
  id         bigserial PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
