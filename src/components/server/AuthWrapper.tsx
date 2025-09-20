import { Suspense } from "react";
import { AuthProvider } from "../providers/session-provider";
import { AuthClientWrapper } from "./AuthClientWrapper";

interface AuthWrapperProps {
  children: React.ReactNode;
}

export function AuthWrapper({ children }: AuthWrapperProps) {
  return (
    <AuthProvider>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        }
      >
        <AuthClientWrapper>{children}</AuthClientWrapper>
      </Suspense>
    </AuthProvider>
  );
}
