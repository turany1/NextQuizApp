import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { Context as HonoContext } from "hono";
import { appRouter } from "@modernjs/trpc";
import { db } from "@modernjs/db";

export function handleTrpc(c: HonoContext) {
  return fetchRequestHandler({
    endpoint: "/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({ db }),
  });
}
