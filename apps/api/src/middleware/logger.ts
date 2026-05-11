import type { MiddlewareHandler } from "hono";

export const logger: MiddlewareHandler = async (c, next) => {
  const start = Date.now();
  const reqId = crypto.randomUUID().slice(0, 8);
  console.log(`[${reqId}] --> ${c.req.method} ${c.req.path}`);
  await next();
  const ms = Date.now() - start;
  console.log(`[${reqId}] <-- ${c.req.method} ${c.req.path} ${c.res.status} ${ms}ms`);
};
