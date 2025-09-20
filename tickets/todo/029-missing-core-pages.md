# 029: Missing Core Pages & Routes

**Priority:** P1 (High)  
**ICE Score:** 9/10 (Impact: 9, Confidence: 10, Ease: 7)  
**Phase:** Core Features

## Overview

The application is missing several critical pages and routes that are essential for a complete user experience. Currently only has basic home, dashboard, and auth pages.

## Acceptance Criteria

- [ ] Create project/composition management pages
- [ ] Create editor page with FlowEditor integration
- [ ] Create settings/preferences pages
- [ ] Create profile management pages
- [ ] Create help/documentation pages
- [ ] Create error pages (404, 500, etc.)
- [ ] Create loading states and skeletons
- [ ] Add proper navigation between pages

## Technical Requirements

- Next.js App Router pages
- Responsive design
- Authentication protection where needed
- SEO optimization
- Error boundaries
- Loading states

## Success Metric

**Complete page structure** with all essential user flows

## Owner

**Frontend Developer** - @oscar

## ETA

**5 days**

## Missing Pages Identified

### Core Application Pages

- `/editor` - Main audio/visual editor (FlowEditor integration)
- `/projects` - Project/composition management
- `/projects/new` - Create new project
- `/projects/[id]` - View/edit specific project
- `/projects/[id]/settings` - Project settings
- `/projects/[id]/export` - Export project
- `/projects/[id]/collaborate` - Collaboration settings

### User Management Pages

- `/profile` - User profile management
- `/profile/settings` - Account settings
- `/profile/preferences` - Application preferences
- `/profile/security` - Security settings (2FA, password change)
- `/profile/billing` - Subscription/billing management

### Help & Documentation

- `/help` - Help center
- `/help/getting-started` - Getting started guide
- `/help/tutorials` - Video tutorials
- `/help/faq` - Frequently asked questions
- `/docs` - API documentation
- `/docs/user-guide` - User guide

### Error & Utility Pages

- `/404` - Not found page
- `/500` - Server error page
- `/maintenance` - Maintenance mode
- `/offline` - Offline mode page

### Collaboration Pages

- `/collaborate` - Collaboration dashboard
- `/collaborate/[roomId]` - Specific collaboration room
- `/collaborate/invite` - Invite collaborators
- `/collaborate/join` - Join collaboration

## Files to Create

### Core Pages

- `src/app/editor/page.tsx`
- `src/app/projects/page.tsx`
- `src/app/projects/new/page.tsx`
- `src/app/projects/[id]/page.tsx`
- `src/app/projects/[id]/settings/page.tsx`
- `src/app/projects/[id]/export/page.tsx`

### User Pages

- `src/app/profile/page.tsx`
- `src/app/profile/settings/page.tsx`
- `src/app/profile/preferences/page.tsx`
- `src/app/profile/security/page.tsx`

### Help Pages

- `src/app/help/page.tsx`
- `src/app/help/getting-started/page.tsx`
- `src/app/help/tutorials/page.tsx`
- `src/app/help/faq/page.tsx`
- `src/app/docs/page.tsx`

### Error Pages

- `src/app/404/page.tsx`
- `src/app/500/page.tsx`
- `src/app/not-found.tsx`
- `src/app/error.tsx`
- `src/app/global-error.tsx`

### Collaboration Pages

- `src/app/collaborate/page.tsx`
- `src/app/collaborate/[roomId]/page.tsx`
- `src/app/collaborate/invite/page.tsx`
- `src/app/collaborate/join/page.tsx`

## Dependencies

- 022: tRPC Implementation Completion
- 003: Authentication System
- 005: React Flow Editor

## Notes

These pages are critical for a complete user experience. Currently users can only access the dashboard and basic auth flows.

## Current Issues

- No way to create or manage projects
- No main editor interface accessible
- No user profile management
- No help or documentation
- No proper error handling
- Missing collaboration interfaces

## Implementation Details

### Page Structure

```typescript
// Example: /editor/page.tsx
"use client";

import { FlowEditor } from "@/components/FlowEditor";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function EditorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return <EditorLoadingSkeleton />;
  }

  if (!session) {
    router.push("/auth/signin");
    return null;
  }

  return (
    <div className="h-screen">
      <FlowEditor
        className="w-full h-full"
        enableCollaboration={true}
      />
    </div>
  );
}
```

### Navigation Structure

- Header with main navigation
- Sidebar for project management
- Breadcrumbs for deep navigation
- User menu with profile access
