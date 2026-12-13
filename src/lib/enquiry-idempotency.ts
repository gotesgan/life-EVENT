/**
 * A stable idempotency key derived from the payload.
 *
 * A key identifies one *intent*: a retry after a timeout sends the same bytes and
 * so the same key, and the server replays the original enquiry instead of
 * creating a second lead; an edited form sends different bytes and so a new key.
 * FNV-1a is synchronous, needs no secure context, and the pair of 32-bit
 * accumulators below makes the key space 64 bits.
 */
export function deriveIdempotencyKey(payload: unknown): string {
  const canonical = JSON.stringify(payload);
  const fnv1a32 = (seed: number): number => {
    let hash = seed;
    for (let index = 0; index < canonical.length; index += 1) {
      hash ^= canonical.charCodeAt(index);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return hash >>> 0;
  };
  const high = fnv1a32(0x811c9dc5);
  const low = fnv1a32(0x01000193);
  return `listing-${high.toString(16).padStart(8, '0')}${low.toString(16).padStart(8, '0')}`;
}
