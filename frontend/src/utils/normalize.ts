/**
 * Normalizes raw request text so near-identical submissions (different casing,
 * extra spaces, a trailing period) hash to the same value.
 */
export function normalizeRequestText(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.,!?]+$/g, "");
}

/**
 * Small, dependency-free string hash (djb2). Good enough to key duplicate
 * detection off of - it does not need to be cryptographically strong, just
 * stable and cheap. The n8n workflow's Code node uses the same algorithm so
 * a request hashed on the client matches the one recomputed server-side.
 */
export function hashRequestText(text: string): string {
  const normalized = normalizeRequestText(text);
  let hash = 5381;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 33) ^ normalized.charCodeAt(i);
  }
  // Convert to an unsigned 32-bit hex string.
  return (hash >>> 0).toString(16);
}
