# 001: Foundation Setup & Project Initialization

**Priority:** P0 (Critical)  
**ICE Score:** 9/10 (Impact: 10, Confidence: 9, Ease: 8)  
**Phase:** Foundation

## Overview

Set up the core project structure, development environment, and essential tooling for Patchwave development.

## Acceptance Criteria

- [ ] Next.js 15 project initialized with App Router
- [ ] TypeScript configured with strict mode
- [ ] ESLint + Prettier + Husky pre-commit hooks
- [ ] Tailwind CSS + shadcn/ui configured
- [ ] Basic folder structure following technical spec
- [ ] Development environment runs locally
- [ ] CI/CD pipeline (GitHub Actions) configured

## Technical Requirements

- Next.js 15 with App Router
- TypeScript strict mode
- ESLint (Airbnb config) + Prettier
- Tailwind CSS + shadcn/ui
- Husky for pre-commit hooks
- GitHub Actions for CI/CD

## Success Metric

**Developer onboarding time < 15 minutes** from clone to running dev server

## Owner

**Lead Developer** - @oscar

## ETA

**3 days**

## Next Steps

1. Initialize Next.js project with TypeScript
2. Configure development tooling (ESLint, Prettier, Husky)
3. Set up Tailwind CSS and shadcn/ui
4. Create basic folder structure
5. Configure GitHub Actions workflow
6. Write README with setup instructions

## Dependencies

- None (foundation ticket)

## Notes

This is the foundation everything else builds on. Get it right, or everything else will be painful.
