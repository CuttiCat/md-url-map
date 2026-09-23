import type { HrefMapper, HrefPredicate } from "@/types.js"

/**
 * Runs `mapper` when `predicate` is true; otherwise returns the href unchanged.
 *
 * The destination type is forwarded to both `predicate` and `mapper`.
 *
 * @param predicate - Test for the destination.
 * @param mapper - Replacement when the test passes.
 * @returns A mapper that applies `mapper` conditionally.
 */
export function when(predicate: HrefPredicate, mapper: HrefMapper): HrefMapper {
  return (href, type) => (predicate(href, type) ? mapper(href, type) : href)
}
