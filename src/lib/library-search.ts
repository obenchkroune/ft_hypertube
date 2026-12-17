import { z } from "zod";

export const genres = ["adventure", "drama", "sciFi"] as const;
export const sortOrders = ["popular", "title", "rating", "year"] as const;

export const librarySearch = z.object({
	q: z.string().optional().catch(undefined),
	genre: z.enum(genres).optional().catch(undefined),
	sort: z.enum(sortOrders).optional().catch(undefined),
	view: z.literal("list").optional().catch(undefined),
});

export type LibrarySearch = z.output<typeof librarySearch>;
