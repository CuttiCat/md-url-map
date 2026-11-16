import type { GitHostKind } from "./types.ts"

/** Known git hosts. */
export const gitHosts = ["gitflic", "github", "gitlab"] as const satisfies GitHostKind[]
