import { CreateNextContextOptions } from "@trpc/server/adapters/next";
import { Context } from "./trpc";

export async function createContext({
  req,
  res,
}: CreateNextContextOptions): Promise<Context> {
  // Here you would typically:
  // 1. Parse the JWT token from the request
  // 2. Fetch user data from the database
  // 3. Return the context with user information

  // For now, we'll return an empty context
  // In a real app, you'd extract user info from the JWT token
  return {
    user: {
      id: "anonymous",
      email: "anonymous@example.com",
      role: "viewer",
    },
  };
}

// For tRPC fetch handler compatibility
export async function createContextFromRequest(req: Request): Promise<Context> {
  return {
    user: {
      id: "anonymous",
      email: "anonymous@example.com",
      role: "viewer",
    },
  };
}
