"use client";

import { createTRPCReact } from "@trpc/react-query";
import type { AppRouter } from "@modernjs/trpc";

export const trpc = createTRPCReact<AppRouter>();
