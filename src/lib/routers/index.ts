import { router } from "../trpc";
import { userRouter } from "./user";
import { graphRouter } from "./graph";
import { nodeRouter } from "./node";
import { edgeRouter } from "./edge";
import { assetRouter } from "./asset";
import { projectRouter } from "./project";

export const appRouter = router({
  user: userRouter,
  graph: graphRouter,
  node: nodeRouter,
  edge: edgeRouter,
  asset: assetRouter,
  project: projectRouter,
});

export type AppRouter = typeof appRouter;
