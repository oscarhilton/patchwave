"use client";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthWrapper } from "@/components/server/AuthWrapper";
import { TRPCProvider } from "@/components/providers/trpc-provider";
import { OnboardingProvider, ErrorBoundary } from "@/components/onboarding";

interface ClientLayoutProps {
  children: React.ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthWrapper>
        <TRPCProvider>
          <OnboardingProvider>
            <ErrorBoundary>{children}</ErrorBoundary>
          </OnboardingProvider>
        </TRPCProvider>
      </AuthWrapper>
    </ThemeProvider>
  );
}
