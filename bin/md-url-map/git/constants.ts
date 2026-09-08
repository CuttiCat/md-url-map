import type { GitHostKind } from "./types.js"

/** Known git hosts. */
export const gitHosts = ["gitflic", "github", "gitlab"] as const satisfies GitHostKind[]
