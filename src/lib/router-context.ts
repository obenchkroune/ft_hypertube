import type { QueryClient } from "@tanstack/react-query";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { TRPCRouter } from "#/integrations/trpc/router";
import type { getAppState } from "#/lib/auth-server";

export type AppShellState = Awaited<ReturnType<typeof getAppState>>;

export type MyRouterContext = {
	queryClient: QueryClient;
	trpc: TRPCOptionsProxy<TRPCRouter>;
} & AppShellState;
