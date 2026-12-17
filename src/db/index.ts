import { drizzle } from "drizzle-orm/mysql2";

import { env } from "#/env";

import * as schema from "./schema.ts";

export const db = drizzle(env.DATABASE_URL, {
	schema,
	mode: "default",
});
