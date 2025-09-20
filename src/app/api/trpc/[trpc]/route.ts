import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { type NextRequest } from "next/server";
import { appRouter } from "@/lib/routers";
import { createContextFromRequest } from "@/lib/context";
import { validateApiStartup } from "@/lib/startup";

const handler = (req: NextRequest) => {
  // Validate startup before handling requests
  if (!validateApiStartup()) {
    return new Response(
      JSON.stringify({ error: "Application startup validation failed" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createContextFromRequest(req),
    onError: ({ path, error }) => {
      if (process.env.NODE_ENV === "development") {
        console.error(
          `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`
        );
      }
    },
  });
};

export { handler as GET, handler as POST };
