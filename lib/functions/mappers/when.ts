import type { HrefMapper, HrefPredicate } from "@/types.js"

/**
 * Runs `mapper` when `predicate` is true; otherwise returns the href unchanged.
 *
 * @param predicate - Test for the destination.
 * @param mapper - Replacement when the test passes.
 * @returns A mapper that applies `mapper` conditionally.
 */
export function when(predicate: HrefPredicate, mapper: HrefMapper): HrefMapper {
  return href => (predicate(href) ? mapper(href) : href)
}
