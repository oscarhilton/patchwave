# 021: Database Schema Fixes

**Priority:** P0 (Critical)  
**ICE Score:** 10/10 (Impact: 10, Confidence: 10, Ease: 8)  
**Phase:** Foundation

## Overview

Fix critical database schema inconsistencies that prevent proper functionality. The current schema uses SQLite with String fields for JSON data, but the completed tickets specify PostgreSQL with JSONB support.

## Acceptance Criteria

- [ ] Switch from SQLite to PostgreSQL
- [ ] Replace String fields with proper JSON types
- [ ] Update all JSON field references in code
- [ ] Create new migration for PostgreSQL
- [ ] Update Prisma client generation
- [ ] Test all database operations

## Technical Requirements

- PostgreSQL database setup
- JSONB field types for complex data
- Proper migration from SQLite to PostgreSQL
- Updated Prisma configuration
- Environment variable updates

## Success Metric

**All database operations working** with PostgreSQL and proper JSON support

## Owner

**Backend Developer** - @oscar

## ETA

**2 days**

## Next Steps

1. Set up PostgreSQL database
2. Update schema.prisma with PostgreSQL provider
3. Replace String fields with Json types
4. Create migration script
5. Update all code references
6. Test database operations

## Dependencies

- 002: Database Schema (needs fixing)

## Notes

This is blocking all other development. The current SQLite setup with String fields for JSON data is not production-ready and will cause performance issues.

## Current Issues

- Using SQLite instead of PostgreSQL
- String fields instead of JSONB for complex data
- Inconsistent field naming (userId vs ownerId)
- Missing proper JSON type support

## Files to Update

- `prisma/schema.prisma`
- `src/lib/prisma.ts`
- All tRPC router implementations
- Environment configuration
- Migration files
