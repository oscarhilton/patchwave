import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { TRPCProvider } from '@/components/providers/trpc-provider';
import { SessionProvider } from '@/components/providers/session-provider';

// Mock session data
const mockSession = {
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    name: 'Test User',
    image: 'https://example.com/avatar.jpg',
  },
  expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
};

// Mock TRPC client
const mockTRPCClient = {
  user: {
    getProfile: {
      useQuery: () => ({
        data: mockSession.user,
        isLoading: false,
        error: null,
      }),
    },
  },
  project: {
    getAll: {
      useQuery: () => ({
        data: [],
        isLoading: false,
        error: null,
      }),
    },
  },
  // Add more mocks as needed
};

// Custom render function with providers
const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <SessionProvider session={mockSession}>
      <TRPCProvider client={mockTRPCClient as any}>
        {children}
      </TRPCProvider>
    </SessionProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };

// Test data generators
export const generateUser = (overrides = {}) => ({
  id: 'test-user-id',
  email: 'test@example.com',
  name: 'Test User',
  image: 'https://example.com/avatar.jpg',
  ...overrides,
});

export const generateProject = (overrides = {}) => ({
  id: 'test-project-id',
  name: 'Test Project',
  description: 'A test project',
  userId: 'test-user-id',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const generateAudioNode = (overrides = {}) => ({
  id: 'test-node-id',
  type: 'oscillator',
  position: { x: 100, y: 100 },
  data: {
    frequency: 440,
    type: 'sine',
  },
  ...overrides,
});

export const generateAudioEdge = (overrides = {}) => ({
  id: 'test-edge-id',
  source: 'source-node-id',
  target: 'target-node-id',
  sourceHandle: 'output',
  targetHandle: 'input',
  ...overrides,
});

// Mock functions
export const mockAudioContext = {
  createGain: vi.fn(() => ({
    gain: { value: 1 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
  createOscillator: vi.fn(() => ({
    frequency: { value: 440 },
    type: 'sine',
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  })),
  createAnalyser: vi.fn(() => ({
    frequencyBinCount: 1024,
    getByteFrequencyData: vi.fn(),
    getByteTimeDomainData: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
  })),
  state: 'running',
  suspend: vi.fn(() => Promise.resolve()),
  resume: vi.fn(() => Promise.resolve()),
  close: vi.fn(() => Promise.resolve()),
};

export const mockWebSocket = {
  CONNECTING: 0,
  OPEN: 1,
  CLOSING: 2,
  CLOSED: 3,
  readyState: 1,
  send: vi.fn(),
  close: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
};

// Test helpers
export const waitFor = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockFile = (name: string, type: string, content: string) => {
  const file = new File([content], name, { type });
  return file;
};

export const mockBlob = (content: string, type: string = 'audio/wav') => {
  return new Blob([content], { type });
};

// Accessibility helpers
export const getByRole = (container: HTMLElement, role: string) => {
  return container.querySelector(`[role="${role}"]`);
};

export const getAllByRole = (container: HTMLElement, role: string) => {
  return Array.from(container.querySelectorAll(`[role="${role}"]`));
};

// Performance helpers
export const measurePerformance = async (fn: () => Promise<void> | void) => {
  const start = performance.now();
  await fn();
  const end = performance.now();
  return end - start;
};

// Mock IntersectionObserver
export const mockIntersectionObserver = () => {
  const mockObserver = {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  };
  
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: vi.fn(() => mockObserver),
  });
  
  return mockObserver;
};

// Mock ResizeObserver
export const mockResizeObserver = () => {
  const mockObserver = {
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
  };
  
  Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: vi.fn(() => mockObserver),
  });
  
  return mockObserver;
};
