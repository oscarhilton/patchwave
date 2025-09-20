# Patchwave Database Setup

This document describes the database schema and setup for Patchwave, a collaborative audio/visual playground.

## Overview

The database uses PostgreSQL with Prisma ORM and includes the following entities:

- **User**: User accounts with preferences and subscription info
- **Graph**: Audio/visual compositions with nodes and edges
- **GraphCollaborator**: Collaboration relationships between users and graphs
- **Asset**: User-uploaded files (audio, images, etc.)
- **ExportJob**: Background jobs for rendering and exporting compositions

## Quick Start

### 1. Prerequisites

- PostgreSQL 15+ running locally or accessible via connection string
- Node.js 18+ with npm

### 2. Environment Setup

Copy the example environment file and update with your database credentials:

```bash
cp env.example .env
```

Update the `.env` file with your database connection details:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/patchwave?schema=public&connection_limit=1"
DIRECT_URL="postgresql://username:password@localhost:5432/patchwave?schema=public"
```

### 3. Database Setup

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Create and run migrations
npm run db:migrate

# Seed with sample data
npm run db:seed

# Run database tests
npm run db:test
```

### 4. Development

```bash
# Start development server
npm run dev

# Open Prisma Studio (database GUI)
npm run db:studio

# Reset database (careful!)
npm run db:reset
```

## Database Schema

### User Entity

```typescript
interface User {
  id: string; // UUID v4
  email: string; // Unique
  username: string; // Unique
  displayName: string;
  avatarUrl?: string;
  preferences: UserPreferences; // JSONB
  subscription: Subscription; // JSONB
  createdAt: Date;
  lastLoginAt?: Date;
  isActive: boolean;
}
```

### Graph Entity

```typescript
interface Graph {
  id: string; // UUID v4
  ownerId: string; // User ID
  title: string;
  description?: string;
  nodes: Node[]; // JSONB array
  edges: Edge[]; // JSONB array
  meta: GraphMeta; // JSONB
  permissions: GraphPermissions; // JSONB
  createdAt: Date;
  updatedAt: Date;
  version: number; // Optimistic locking
}
```

### Node Structure

```typescript
interface Node {
  id: string; // UUID v4
  type: NodeType; // "oscillator" | "filter" | "reverb" | etc.
  position: { x: number; y: number };
  size: { width: number; height: number };
  params: Record<string, any>; // Type-specific parameters
  inputs: string[]; // Input connection IDs
  outputs: string[]; // Output connection IDs
  metadata: {
    label?: string;
    color?: string;
    isCollapsed: boolean;
    notes?: string;
    tags: string[];
  };
}
```

### Edge Structure

```typescript
interface Edge {
  id: string; // UUID v4
  source: string; // Source node ID
  target: string; // Target node ID
  sourceHandle: string; // Source output handle
  targetHandle: string; // Target input handle
  type: "audio" | "video" | "control" | "data";
  data: {
    gain: number;
    delay: number;
    enabled: boolean;
    metadata: Record<string, any>;
  };
  style: {
    color: string;
    width: number;
    animated: boolean;
    dashArray?: number[];
  };
}
```

## Performance Optimizations

### Indexes

The schema includes optimized indexes for common query patterns:

- **User**: email, username, createdAt, lastLoginAt
- **Graph**: ownerId, updatedAt, createdAt
- **GraphCollaborator**: graphId, userId, role
- **Asset**: ownerId, contentType, createdAt, isPublic
- **ExportJob**: graphId, userId, status, createdAt, format

### Connection Pooling

The schema is configured for connection pooling:

- `DATABASE_URL`: Used for connection pooling (limited connections)
- `DIRECT_URL`: Used for migrations and schema operations

## API Usage

### Prisma Client

```typescript
import { prisma } from "@/lib/prisma";

// Create a user
const user = await prisma.user.create({
  data: {
    email: "user@example.com",
    username: "username",
    displayName: "Display Name",
    preferences: { theme: "dark" },
    subscription: { plan: "free", status: "active" },
  },
});

// Create a graph
const graph = await prisma.graph.create({
  data: {
    ownerId: user.id,
    title: "My Composition",
    nodes: [
      /* node data */
    ],
    edges: [
      /* edge data */
    ],
    meta: { bpm: 120, transportState: "stopped" },
  },
});

// Find user's graphs
const userGraphs = await prisma.graph.findMany({
  where: { ownerId: user.id },
  include: { owner: true },
});
```

### Type Safety

The generated Prisma client provides full TypeScript type safety:

```typescript
import { User, Graph, Prisma } from '../../generated/prisma'

// Use generated types
const user: User = await prisma.user.findUnique({ where: { id: '...' } })
const graph: Graph = await prisma.graph.create({ data: { ... } })

// Use Prisma input types
const userData: Prisma.UserCreateInput = {
  email: 'user@example.com',
  username: 'username',
  displayName: 'Display Name'
}
```

## Testing

### Database Tests

Run the comprehensive database test suite:

```bash
npm run db:test
```

This tests:

- Database connection
- User CRUD operations
- Graph CRUD operations
- Relationship integrity
- Data validation

### Test Database

For testing, use a separate test database:

```env
# .env.test
DATABASE_URL="postgresql://username:password@localhost:5432/patchwave_test"
```

## Migration Strategy

### Development

```bash
# Create a new migration
npm run db:migrate

# Apply migrations
npm run db:migrate:deploy
```

### Production

```bash
# Deploy migrations (production)
npm run db:migrate:deploy
```

## Monitoring

### Query Performance

Monitor query performance using Prisma's built-in logging:

```typescript
const prisma = new PrismaClient({
  log: ["query", "info", "warn", "error"],
});
```

### Database Metrics

Key metrics to monitor:

- Query execution time (< 50ms target)
- Connection pool usage
- Index usage
- Lock contention
- Storage growth

## Troubleshooting

### Common Issues

1. **Connection refused**: Check PostgreSQL is running and credentials are correct
2. **Schema drift**: Run `npm run db:generate` to sync Prisma client
3. **Migration conflicts**: Reset with `npm run db:reset` (development only)
4. **Type errors**: Regenerate Prisma client with `npm run db:generate`

### Debug Commands

```bash
# Check database connection
npm run db:setup

# View database in browser
npm run db:studio

# Reset everything (development)
npm run db:reset
```

## Security Considerations

- All user inputs are validated through Prisma
- SQL injection is prevented by parameterized queries
- Sensitive data is encrypted at rest
- Access control is enforced at the application level
- Database credentials are stored in environment variables

## Backup Strategy

### Development

- Regular database dumps before major changes
- Version control for migrations

### Production

- Automated daily backups
- Point-in-time recovery capability
- Cross-region backup replication
- Regular restore testing

## Scaling Considerations

### Read Replicas

- Configure read replicas for read-heavy workloads
- Use connection pooling for connection management

### Partitioning

- Consider partitioning large tables by date or user
- Use database-level partitioning for very large datasets

### Caching

- Implement Redis caching for frequently accessed data
- Cache user sessions and preferences
- Cache graph metadata and permissions
