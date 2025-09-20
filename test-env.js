// Test environment setup
process.env.NODE_ENV = "test";
process.env.NEXTAUTH_SECRET = "test-secret-that-is-at-least-32-characters-long";
process.env.NEXTAUTH_URL = "http://localhost:3000";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test_db";
process.env.GOOGLE_CLIENT_ID = "test-google-client-id";
process.env.GOOGLE_CLIENT_SECRET = "test-google-client-secret";
process.env.GITHUB_CLIENT_ID = "test-github-client-id";
process.env.GITHUB_CLIENT_SECRET = "test-github-client-secret";
process.env.DISCORD_CLIENT_ID = "test-discord-client-id";
process.env.DISCORD_CLIENT_SECRET = "test-discord-client-secret";
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
process.env.SENTRY_DSN = "https://test@sentry.io/test";
