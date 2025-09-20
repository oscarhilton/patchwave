# Development Guide

This guide provides detailed information for developers working on Patchwave.

## 🏗️ Architecture Overview

Patchwave is built using a modern, scalable architecture:

- **Frontend**: Next.js 15 with App Router
- **Styling**: Tailwind CSS v4 with shadcn/ui components
- **Type Safety**: TypeScript with strict configuration
- **State Management**: React Context + Custom Hooks
- **Real-time**: Yjs for collaborative editing
- **Audio**: Web Audio API for audio processing
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **File Storage**: AWS S3

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ (recommended: use nvm)
- npm 9+ or pnpm 8+
- PostgreSQL 14+
- Git

### Initial Setup

1. **Clone and install**

   ```bash
   git clone https://github.com/yourusername/patchwave.git
   cd patchwave
   npm install
   ```

2. **Environment setup**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. **Database setup**

   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

4. **Start development**
   ```bash
   npm run dev
   ```

## 📁 Code Organization

### Folder Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth route group
│   ├── (dashboard)/       # Dashboard route group
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── layout/           # Layout components
│   ├── audio/            # Audio-specific components
│   └── collaboration/    # Real-time collaboration components
├── hooks/                # Custom React hooks
├── lib/                  # Core utilities
│   ├── auth.ts          # Authentication logic
│   ├── db.ts            # Database connection
│   └── utils.ts         # Utility functions
├── types/                # TypeScript definitions
├── utils/                # Helper utilities
└── constants/            # Application constants
```

### Import Conventions

Use path aliases for clean imports:

```typescript
// ✅ Good
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { User } from "@/types";

// ❌ Avoid
import { Button } from "../../../components/ui/button";
```

## 🎨 Component Development

### Component Structure

```typescript
// components/audio/AudioPlayer.tsx
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AudioPlayerProps {
  src: string;
  className?: string;
  onPlay?: () => void;
  onPause?: () => void;
}

export function AudioPlayer({
  src,
  className,
  onPlay,
  onPause
}: AudioPlayerProps) {
  return (
    <div className={cn("audio-player", className)}>
      {/* Component implementation */}
    </div>
  );
}
```

### Styling Guidelines

- Use Tailwind CSS classes
- Follow the design system tokens
- Use `cn()` utility for conditional classes
- Prefer composition over complex conditional styling

```typescript
// ✅ Good
<div className={cn(
  "flex items-center gap-2 p-4 rounded-lg",
  isActive && "bg-primary text-primary-foreground",
  className
)} />

// ❌ Avoid
<div className={`flex items-center gap-2 p-4 rounded-lg ${isActive ? 'bg-primary text-primary-foreground' : ''} ${className || ''}`} />
```

## 🔧 State Management

### Context Pattern

```typescript
// contexts/AudioContext.tsx
import { createContext, useContext, useReducer } from "react";

interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
}

type AudioAction =
  | { type: "PLAY" }
  | { type: "PAUSE" }
  | { type: "SET_TIME"; payload: number };

const AudioContext = createContext<{
  state: AudioState;
  dispatch: React.Dispatch<AudioAction>;
} | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(audioReducer, initialState);

  return (
    <AudioContext.Provider value={{ state, dispatch }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return context;
}
```

### Custom Hooks

```typescript
// hooks/useAudioPlayer.ts
import { useState, useRef, useCallback } from "react";

export function useAudioPlayer(src: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const play = useCallback(() => {
    audioRef.current?.play();
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  return {
    isPlaying,
    currentTime,
    play,
    pause,
    audioRef,
  };
}
```

## 🎵 Audio Development

### Web Audio API Setup

```typescript
// lib/audio/audioContext.ts
class AudioEngine {
  private context: AudioContext | null = null;

  async initialize() {
    this.context = new (window.AudioContext || window.webkitAudioContext)();

    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  getContext() {
    if (!this.context) {
      throw new Error("Audio context not initialized");
    }
    return this.context;
  }
}

export const audioEngine = new AudioEngine();
```

### Audio Component Guidelines

- Always handle audio context suspension
- Implement proper cleanup in useEffect
- Use Web Workers for heavy audio processing
- Provide fallbacks for unsupported browsers

## 🔄 Real-time Collaboration

### Yjs Integration

```typescript
// lib/collaboration/yjs.ts
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";

const doc = new Y.Doc();
const provider = new WebsocketProvider("ws://localhost:1234", "room-name", doc);

export { doc, provider };
```

### Conflict Resolution

- Use Yjs for automatic conflict resolution
- Implement custom conflict resolution for audio data
- Handle offline/online state changes gracefully

## 🧪 Testing

### Unit Tests

```typescript
// __tests__/components/AudioPlayer.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { AudioPlayer } from '@/components/audio/AudioPlayer';

describe('AudioPlayer', () => {
  it('renders play button when paused', () => {
    render(<AudioPlayer src="test.mp3" />);
    expect(screen.getByRole('button', { name: /play/i })).toBeInTheDocument();
  });

  it('calls onPlay when play button is clicked', () => {
    const onPlay = jest.fn();
    render(<AudioPlayer src="test.mp3" onPlay={onPlay} />);

    fireEvent.click(screen.getByRole('button', { name: /play/i }));
    expect(onPlay).toHaveBeenCalled();
  });
});
```

### Integration Tests

```typescript
// __tests__/integration/audioWorkflow.test.tsx
import { render, screen } from '@testing-library/react';
import { AudioWorkflow } from '@/components/AudioWorkflow';

describe('Audio Workflow', () => {
  it('allows user to load and play audio file', async () => {
    render(<AudioWorkflow />);

    // Test file upload
    const fileInput = screen.getByLabelText(/upload audio/i);
    const file = new File(['audio data'], 'test.wav', { type: 'audio/wav' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Test playback
    const playButton = await screen.findByRole('button', { name: /play/i });
    fireEvent.click(playButton);

    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
  });
});
```

## 🚀 Performance Optimization

### Code Splitting

```typescript
// Lazy load heavy components
const AudioEditor = lazy(() => import('@/components/audio/AudioEditor'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AudioEditor />
    </Suspense>
  );
}
```

### Audio Performance

- Use OfflineAudioContext for rendering
- Implement audio buffer pooling
- Optimize Web Audio API node graphs
- Use Web Workers for heavy processing

### Bundle Optimization

- Analyze bundle size with `npm run analyze`
- Use dynamic imports for large libraries
- Optimize images and assets
- Implement proper caching strategies

## 🐛 Debugging

### Audio Debugging

```typescript
// Enable audio debugging in development
if (process.env.NODE_ENV === "development") {
  window.audioDebug = {
    context: audioEngine.getContext(),
    nodes: new Map(),
    log: (message: string) => console.log(`[Audio] ${message}`),
  };
}
```

### React DevTools

- Use React DevTools Profiler for performance analysis
- Monitor component re-renders
- Check for memory leaks

### Browser DevTools

- Use Performance tab for audio processing analysis
- Monitor Web Audio API nodes
- Check for audio context state changes

## 📝 Code Style

### TypeScript

- Use strict mode
- Define interfaces for all props
- Use type guards for runtime checks
- Prefer type over interface for simple objects

### Naming Conventions

- Components: PascalCase (`AudioPlayer`)
- Hooks: camelCase starting with 'use' (`useAudioPlayer`)
- Utilities: camelCase (`formatTime`)
- Constants: UPPER_SNAKE_CASE (`MAX_AUDIO_FILE_SIZE`)

### File Naming

- Components: PascalCase (`AudioPlayer.tsx`)
- Hooks: camelCase (`useAudioPlayer.ts`)
- Utilities: camelCase (`audioUtils.ts`)
- Types: camelCase (`audioTypes.ts`)

## 🔍 Code Review Checklist

- [ ] Code follows project conventions
- [ ] TypeScript types are properly defined
- [ ] Components are properly tested
- [ ] Audio functionality works correctly
- [ ] Performance implications considered
- [ ] Accessibility requirements met
- [ ] Documentation updated if needed
- [ ] No console.log statements in production code

## 🚨 Common Pitfalls

### Audio Context Issues

- Always check if audio context is suspended
- Handle user interaction requirement for audio
- Properly dispose of audio nodes

### Memory Leaks

- Clean up event listeners in useEffect
- Dispose of Web Audio API nodes
- Clear intervals and timeouts

### State Management

- Avoid prop drilling
- Use context for global state
- Keep local state local

## 📚 Resources

- [Web Audio API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Yjs Documentation](https://docs.yjs.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

---

Happy coding! 🎵
