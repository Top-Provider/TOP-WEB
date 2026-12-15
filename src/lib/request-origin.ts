export type HeaderLookup = Pick<Headers, "get">;

/**
 * Resolves the public origin (scheme + host) for an incoming request,
 * preferring reverse-proxy headers so external clients are never redirected to localhost.
 */
export function resolveRequestOrigin(requestUrl: string, headers?: HeaderLookup | null): string {
  const url = new URL(requestUrl);
  const rawHost = headers?.get("x-forwarded-host") || headers?.get("host");
  const host = rawHost?.split(",")[0]?.trim();
  if (!host || /[\s/\\@]/.test(host)) return url.origin;
  const rawProto = headers?.get("x-forwarded-proto");
  const proto = rawProto?.split(",")[0]?.trim().toLowerCase();
  const scheme = proto === "http" || proto === "https" ? proto : url.protocol.replace(":", "");
  return `${scheme}://${host}`;
}
