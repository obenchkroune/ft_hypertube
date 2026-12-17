import { QueryClient } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import { createTRPCClient, httpBatchStreamLink, localLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { ReactNode } from "react";
import superjson from "superjson";
import { TRPCProvider } from "#/integrations/trpc/react";
import { type TRPCRouter, trpcRouter } from "#/integrations/trpc/router";

const createClient = createIsomorphicFn()
	.server(() =>
		createTRPCClient<TRPCRouter>({
			links: [
				localLink({
					router: trpcRouter,
					createContext: async () => ({}),
					transformer: superjson,
				}),
			],
		}),
	)
	.client(() =>
		createTRPCClient<TRPCRouter>({
			links: [
				httpBatchStreamLink({ transformer: superjson, url: "/api/trpc" }),
			],
		}),
	);

export function getContext() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { staleTime: 30_000 },
			dehydrate: { serializeData: superjson.serialize },
			hydrate: { deserializeData: superjson.deserialize },
		},
	});

	const trpcClient = createClient();
	const serverHelpers = createTRPCOptionsProxy({
		client: trpcClient,
		queryClient: queryClient,
	});
	const context = {
		queryClient,
		trpc: serverHelpers,
		trpcClient,
	};

	return context;
}

export default function TanstackQueryProvider({
	children,
	context,
}: {
	children: ReactNode;
	context: ReturnType<typeof getContext>;
}) {
	const { queryClient, trpcClient } = context;

	return (
		<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
			{children}
		</TRPCProvider>
	);
}
