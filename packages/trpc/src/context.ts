import type { Db } from "@modernjs/db";

export interface Context {
  db: Db;
}

export type { Context as TRPCContext };
