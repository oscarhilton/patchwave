# 002: Database Schema - Task Breakdown

**Parent Ticket:** 002-database-schema.md  
**Priority:** P0 (Critical)  
**Total ETA:** 5 days

## Task 002.1: Set up Prisma with PostgreSQL

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 001.1

### Acceptance Criteria

- [ ] Install Prisma CLI and client
- [ ] Configure database connection
- [ ] Set up environment variables
- [ ] Test database connection

### Next Steps

1. Install Prisma packages
2. Initialize Prisma schema
3. Configure database URL
4. Test connection

---

## Task 002.2: Define User Entity Schema

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 002.1

### Acceptance Criteria

- [ ] Create User model in schema.prisma
- [ ] Add all required fields
- [ ] Set up relationships
- [ ] Add validation constraints

### Next Steps

1. Define User model
2. Add email, username, displayName fields
3. Add preferences and subscription JSONB
4. Add timestamps and constraints

---

## Task 002.3: Define Graph Entity Schema

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 002.2

### Acceptance Criteria

- [ ] Create Graph model
- [ ] Add nodes and edges JSONB fields
- [ ] Set up owner relationship
- [ ] Add metadata fields

### Next Steps

1. Define Graph model
2. Add title, description fields
3. Add nodes/edges JSONB arrays
4. Add meta and permissions JSONB

---

## Task 002.4: Define Node and Edge Schemas

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 002.3

### Acceptance Criteria

- [ ] Create Node model
- [ ] Create Edge model
- [ ] Set up relationships
- [ ] Add validation constraints

### Next Steps

1. Define Node model with type, position, params
2. Define Edge model with source/target
3. Add relationships between models
4. Add validation constraints

---

## Task 002.5: Define Asset and ExportJob Schemas

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 002.4

### Acceptance Criteria

- [ ] Create Asset model
- [ ] Create ExportJob model
- [ ] Set up relationships
- [ ] Add status enums

### Next Steps

1. Define Asset model for file storage
2. Define ExportJob model for rendering
3. Add relationships to User and Graph
4. Add status enums

---

## Task 002.6: Create Initial Migration

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 002.5

### Acceptance Criteria

- [ ] Generate initial migration
- [ ] Review migration SQL
- [ ] Test migration on dev database
- [ ] Verify all tables created

### Next Steps

1. Run `prisma migrate dev --name init`
2. Review generated SQL
3. Test migration
4. Verify schema

---

## Task 002.7: Set up Connection Pooling

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 002.6

### Acceptance Criteria

- [ ] Configure Prisma connection pooling
- [ ] Set up connection limits
- [ ] Add connection monitoring
- [ ] Test under load

### Next Steps

1. Configure connection pool settings
2. Set up monitoring
3. Test connection limits
4. Optimize settings

---

## Task 002.8: Create Seed Data

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 002.7

### Acceptance Criteria

- [ ] Create seed script
- [ ] Add sample users
- [ ] Add sample graphs
- [ ] Add sample nodes/edges

### Next Steps

1. Create prisma/seed.ts
2. Add sample user data
3. Add sample graph data
4. Test seed script

---

## Task 002.9: Add Database Indexes

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 002.8

### Acceptance Criteria

- [ ] Add performance indexes
- [ ] Index foreign keys
- [ ] Index search fields
- [ ] Test query performance

### Next Steps

1. Add indexes for foreign keys
2. Add indexes for search fields
3. Add composite indexes
4. Test query performance

---

## Task 002.10: Write Database Tests

**ETA:** 3 hours  
**Owner:** @oscar  
**Dependencies:** 002.9

### Acceptance Criteria

- [ ] Set up test database
- [ ] Write CRUD tests
- [ ] Test relationships
- [ ] Test constraints

### Next Steps

1. Set up test database
2. Write User CRUD tests
3. Write Graph CRUD tests
4. Test relationships and constraints

---

## Success Metric

**Database query performance < 50ms** for all CRUD operations

## Notes

The data model is the backbone of the entire system. Get the relationships right now, or refactoring later will be hell.
