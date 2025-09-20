import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import DiscordProvider from "next-auth/providers/discord";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { config } from "./config";
import { authUtils } from "./auth-email";
// Remove unused import

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    // Only add providers that are configured
    ...(config.auth.providers.google.enabled
      ? [
          GoogleProvider({
            clientId: config.auth.providers.google.clientId,
            clientSecret: config.auth.providers.google.clientSecret,
          }),
        ]
      : []),
    ...(config.auth.providers.github.enabled
      ? [
          GitHubProvider({
            clientId: config.auth.providers.github.clientId,
            clientSecret: config.auth.providers.github.clientSecret,
          }),
        ]
      : []),
    ...(config.auth.providers.discord.enabled
      ? [
          DiscordProvider({
            clientId: config.auth.providers.discord.clientId,
            clientSecret: config.auth.providers.discord.clientSecret,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });

          if (!user || !user.password) {
            // Record failed login attempt
            await authUtils.recordFailedLogin(credentials.email);
            return null;
          }

          // Check if account is locked
          const isLocked = await authUtils.isAccountLocked(user.id);
          if (isLocked) {
            await authUtils.recordFailedLogin(credentials.email);
            return null;
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            // Record failed login attempt
            await authUtils.recordFailedLogin(credentials.email);
            return null;
          }

          // Record successful login
          await authUtils.recordSuccessfulLogin(user.id);

          return {
            id: user.id,
            email: user.email,
            name: user.displayName,
            image: user.avatarUrl,
          };
        } catch (error) {
          console.error("Error in credentials authorization:", error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: config.auth.session.strategy,
    maxAge: config.auth.session.maxAge,
  },
  jwt: {
    maxAge: config.auth.jwt.maxAge,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "viewer";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as string;
      }
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === "credentials") {
        return true;
      }

      // For OAuth providers, create or update user
      if (account?.provider) {
        try {
          const existingUser = await prisma.user.findUnique({
            where: { email: user.email! },
          });

          if (!existingUser) {
            // Create new user
            await prisma.user.create({
              data: {
                email: user.email!,
                username: user.email?.split("@")[0] || "user",
                displayName: user.name || user.email?.split("@")[0] || "User",
                avatarUrl: user.image || null,
                preferences: JSON.stringify({
                  theme: "dark",
                  language: "en",
                  defaultBPM: 120,
                  autoSave: true,
                  snapToGrid: true,
                  gridSize: 20,
                  audioLatency: "low",
                  visualQuality: "high",
                  notifications: {
                    email: true,
                    push: true,
                    collaboration: true,
                    exports: true,
                  },
                }),
                subscription: JSON.stringify({
                  plan: "free",
                  status: "active",
                  currentPeriodStart: new Date(),
                  currentPeriodEnd: new Date(
                    Date.now() + 365 * 24 * 60 * 60 * 1000
                  ),
                  cancelAtPeriodEnd: false,
                }),
                lastLoginAt: new Date(),
              },
            });
          } else {
            // Update last login
            await prisma.user.update({
              where: { id: existingUser.id },
              data: { lastLoginAt: new Date() },
            });
          }

          return true;
        } catch (error) {
          console.error("Error in signIn callback:", error);
          return false;
        }
      }

      return true;
    },
  },
  pages: config.auth.pages,
  events: {
    async signIn({ user, isNewUser }) {
      console.log("User signed in:", { user: user.email, isNewUser });
    },
    async signOut({ session }) {
      console.log("User signed out:", { user: session?.user?.email });
    },
  },
  debug: config.app.isDevelopment,
};
