import { router } from "../trpc";
import { userRouter } from "./user";
import { graphRouter } from "./graph";
import { nodeRouter } from "./node";
import { edgeRouter } from "./edge";
import { assetRouter } from "./asset";

export const appRouter = router({
  user: userRouter,
  graph: graphRouter,
  node: nodeRouter,
  edge: edgeRouter,
  asset: assetRouter,
});

export type AppRouter = typeof appRouter;
