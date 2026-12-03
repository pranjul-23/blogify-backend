exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";

    -- 1. USERS
    CREATE TABLE users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      profile_image_key TEXT NOT NULL DEFAULT '',
      avatar_status VARCHAR(20) NOT NULL DEFAULT 'READY'
        CHECK (avatar_status IN ('PENDING', 'READY', 'FAILED')),
      role VARCHAR(20) NOT NULL DEFAULT 'USER'
        CHECK (role IN ('USER', 'ADMIN')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- 2. CATEGORIES
    CREATE TABLE categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(60) NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- 3. BLOGS (No trailing comma on the last column)
    CREATE TABLE blogs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      blog_image_key TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Essential Indexes
    CREATE INDEX idx_blogs_created_at ON blogs (created_at DESC);
    CREATE INDEX idx_blogs_created_by ON blogs (created_by, created_at DESC);
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DROP TABLE IF EXISTS blogs;
    DROP TABLE IF EXISTS categories;
    DROP TABLE IF EXISTS users;
  `);
};
