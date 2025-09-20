# Component Organization

This directory contains components organized by client/server requirements for Next.js App Router.

## Directory Structure

```
src/components/
├── client/           # Client Components (require "use client")
├── server/           # Server Components (can be server-side rendered)
├── audio/            # Audio-specific components
├── layout/           # Layout components
├── nodes/            # Node-based editor components
├── onboarding/       # Onboarding and help components
├── providers/        # React context providers
├── project/          # Project management components
└── ui/               # Reusable UI components
```

## Client Components (`/client`)

These components require client-side rendering because they:

- Use browser APIs (canvas, WebGL, Web Audio API)
- Have interactive state management
- Use React hooks (useState, useEffect, etc.)
- Handle real-time events (WebSocket, collaboration)

### Examples:

- `AudioVisualizationWrapper` - Canvas-based audio visualization
- `VisualEngineWrapper` - WebGL-based visual effects
- `FlowEditorWrapper` - Interactive node-based editor
- `TransportControlsWrapper` - Audio transport controls

### Usage:

```tsx
import { FlowEditorWrapper } from "@/components/client";

export default function EditorPage() {
  return <FlowEditorWrapper roomId="editor-room" enableCollaboration={true} />;
}
```

## Server Components (`/server`)

These components can be server-side rendered because they:

- Don't use browser APIs
- Are primarily presentational
- Handle data fetching
- Provide layout structure

### Examples:

- `AuthWrapper` - Authentication state management
- `ProjectManagerWrapper` - Project data management
- UI components (Button, Card, etc.)

### Usage:

```tsx
import { AuthWrapper, Button, Card } from "@/components/server";

export default function Page() {
  return (
    <AuthWrapper>
      <Card>
        <Button>Click me</Button>
      </Card>
    </AuthWrapper>
  );
}
```

## Best Practices

### 1. Component Boundaries

- Keep client components as small as possible
- Use server components for static content
- Wrap client functionality in server components when possible

### 2. Dynamic Imports

- Use `dynamic()` imports for heavy client components
- Provide loading states for better UX
- Disable SSR for components that require browser APIs

### 3. Error Boundaries

- Wrap client components in error boundaries
- Provide fallback UI for failed components
- Handle WebGL/Audio API failures gracefully

### 4. Performance

- Lazy load heavy components
- Use React.memo for expensive renders
- Optimize canvas/WebGL rendering loops

## Component Wrappers

### Audio Components

```tsx
import { Oscilloscope, SpectrumAnalyzer } from "@/components/client";

// These are automatically wrapped with dynamic imports
<Oscilloscope timeData={data} />
<SpectrumAnalyzer frequencyData={data} />
```

### Visual Components

```tsx
import { VisualEngineWrapper } from "@/components/client";

<VisualEngineWrapper width={800} height={600} enableWebGL2={true} />;
```

### Editor Components

```tsx
import { FlowEditorWrapper } from "@/components/client";

<FlowEditorWrapper roomId="collaboration-room" enableCollaboration={true} />;
```

## Migration Guide

When moving components to this structure:

1. **Identify Requirements**: Does the component need browser APIs or client state?
2. **Choose Wrapper**: Use appropriate client/server wrapper
3. **Update Imports**: Import from organized index files
4. **Test Rendering**: Ensure SSR compatibility
5. **Add Error Handling**: Wrap in error boundaries if needed

## Common Patterns

### Canvas/WebGL Components

```tsx
// Always use dynamic import with ssr: false
const CanvasComponent = dynamic(() => import("./CanvasComponent"), {
  ssr: false,
  loading: () => <div>Loading...</div>,
});
```

### API Communication

```tsx
// Server component for data fetching
export async function DataComponent() {
  const data = await fetchData();
  return <ClientComponent data={data} />;
}
```

### Authentication

```tsx
// Use AuthClientWrapper for protected routes
<AuthClientWrapper requireAuth redirectTo="/login">
  <ProtectedContent />
</AuthClientWrapper>
```
