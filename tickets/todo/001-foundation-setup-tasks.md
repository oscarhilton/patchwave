# 001: Foundation Setup - Task Breakdown

**Parent Ticket:** 001-foundation-setup.md  
**Priority:** P0 (Critical)  
**Total ETA:** 3 days

## Task 001.1: Initialize Next.js Project

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** None

### Acceptance Criteria

- [ ] Create new Next.js 15 project with TypeScript
- [ ] Configure App Router
- [ ] Set up basic folder structure
- [ ] Verify development server runs

### Next Steps

1. Run `npx create-next-app@latest patchwave --typescript --tailwind --eslint --app`
2. Verify project structure
3. Test dev server with `npm run dev`

---

## Task 001.2: Configure TypeScript Strict Mode

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 001.1

### Acceptance Criteria

- [ ] Enable strict mode in tsconfig.json
- [ ] Configure path aliases
- [ ] Set up type checking in CI
- [ ] Verify no TypeScript errors

### Next Steps

1. Update tsconfig.json with strict settings
2. Add path aliases for imports
3. Configure TypeScript in package.json scripts
4. Run type check

---

## Task 001.3: Set up ESLint + Prettier

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 001.1

### Acceptance Criteria

- [ ] Configure ESLint with Airbnb config
- [ ] Set up Prettier with consistent formatting
- [ ] Configure VS Code settings
- [ ] Add pre-commit hooks

### Next Steps

1. Install ESLint Airbnb config
2. Configure Prettier
3. Set up .vscode/settings.json
4. Install and configure Husky

---

## Task 001.4: Configure Tailwind CSS + shadcn/ui

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 001.1

### Acceptance Criteria

- [ ] Install and configure Tailwind CSS
- [ ] Set up shadcn/ui components
- [ ] Create design system tokens
- [ ] Verify component library works

### Next Steps

1. Install Tailwind CSS
2. Configure tailwind.config.js
3. Set up shadcn/ui
4. Create basic component structure

---

## Task 001.5: Create Basic Folder Structure

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** 001.1

### Acceptance Criteria

- [ ] Create src/ directory structure
- [ ] Set up component folders
- [ ] Create lib/ utilities folder
- [ ] Add barrel exports

### Next Steps

1. Create src/components, src/lib, src/hooks folders
2. Add index.ts files for barrel exports
3. Create basic component structure
4. Set up import paths

---

## Task 001.6: Configure GitHub Actions CI/CD

**ETA:** 2 hours  
**Owner:** @oscar  
**Dependencies:** 001.1, 001.2, 001.3

### Acceptance Criteria

- [ ] Create .github/workflows/ci.yml
- [ ] Set up build, test, and lint jobs
- [ ] Configure environment variables
- [ ] Test CI pipeline

### Next Steps

1. Create GitHub Actions workflow
2. Add build, test, lint jobs
3. Configure environment setup
4. Test with push to main

---

## Task 001.7: Write README and Setup Instructions

**ETA:** 1 hour  
**Owner:** @oscar  
**Dependencies:** All previous tasks

### Acceptance Criteria

- [ ] Create comprehensive README.md
- [ ] Document setup instructions
- [ ] Add development guidelines
- [ ] Include troubleshooting section

### Next Steps

1. Write README with project overview
2. Add setup instructions
3. Document development workflow
4. Add troubleshooting guide

---

## Success Metric

**Developer onboarding time < 15 minutes** from clone to running dev server

## Notes

This is the foundation everything else builds on. Get it right, or everything else will be painful.
