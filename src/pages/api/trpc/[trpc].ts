import { createNextApiHandler } from "@trpc/server/adapters/next";
import { appRouter } from "../../../lib/routers";
import { createContext } from "../../../lib/context";

export default createNextApiHandler({
  router: appRouter,
  createContext,
  onError:
    process.env.NODE_ENV === "development"
      ? ({ path, error }) => {
          console.error(
            `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`
          );
        }
      : undefined,
});
