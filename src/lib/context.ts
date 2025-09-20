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
    user: undefined, // This would be populated from JWT token
  };
}
