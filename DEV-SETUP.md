# Development Setup

This guide shows you how to run Patchwave in development mode with all services.

## Quick Start

### Option 1: Simple Development (Recommended)

```bash
npm run dev:full
```

This starts:

- Next.js development server (port 3000)
- WebSocket collaboration server (port 1234)
- Prisma Studio (port 5555)

### Option 2: Enhanced Development (with Redis)

```bash
npm run dev:enhanced
```

This starts the same services as above, but with Redis pub/sub for horizontal scaling.

### Option 3: Complete Setup

```bash
npm run dev:setup
```

This runs database setup first, then starts all services.

### Option 4: Interactive Setup Script

```bash
npm run dev:setup:script [mode]
```

Interactive script with different modes:

- `npm run dev:setup:script basic` - Next.js + basic WebSocket server
- `npm run dev:setup:script enhanced` - Next.js + enhanced WebSocket server + Prisma Studio
- `npm run dev:setup:script full` - Next.js + WebSocket server + Prisma Studio (default)

## Services Overview

| Service          | Port | Description             |
| ---------------- | ---- | ----------------------- |
| Next.js App      | 3000 | Main application        |
| WebSocket Server | 1234 | Real-time collaboration |
| Prisma Studio    | 5555 | Database management UI  |

## URLs

- **Application**: http://localhost:3000
- **WebSocket**: ws://localhost:1234
- **Prisma Studio**: http://localhost:5555
- **Collaboration Health**: http://localhost:1234/health

## Prerequisites

### Basic Development

- Node.js 18+
- npm or yarn

### Enhanced Development (Redis)

- Redis server running locally
- Install Redis: `brew install redis` (macOS) or `apt install redis` (Ubuntu)
- Start Redis: `redis-server`

## Troubleshooting

### WebSocket Connection Issues

1. Check if the WebSocket server is running on port 1234
2. Verify the WebSocket URL in your environment variables
3. Check browser console for connection errors

### Redis Connection Issues (Enhanced Mode)

1. Ensure Redis is installed and running: `redis-cli ping`
2. Check Redis URL in your environment variables
3. Verify Redis port (default: 6379)

### Database Issues

1. Run `npm run db:generate` to generate Prisma client
2. Run `npm run db:push` to sync database schema
3. Check Prisma Studio at http://localhost:5555

## Environment Variables

Make sure you have a `.env` file with the required variables. Copy from `env.example`:

```bash
cp env.example .env
```

Key variables for collaboration:

- `DATABASE_URL` - Database connection string
- `REDIS_URL` - Redis connection string (for enhanced mode)
- `NEXTAUTH_SECRET` - Authentication secret
- `NEXTAUTH_URL` - Application URL

## Stopping Services

Press `Ctrl+C` to stop all services gracefully. The setup script will handle cleanup automatically.
