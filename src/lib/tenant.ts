/**
 * Works out which institute we are on from the address bar.
 *   classlink.asell.me        -> null     (platform site: landing + sign-up)
 *   royal.classlink.asell.me  -> "royal"
 *   localhost                 -> null     (dev)
 *   royal.localhost           -> "royal"  (dev)
 * The backend does the same from the Host header; this copy is only for the UI.
 */
const baseDomain = import.meta.env.VITE_BASE_DOMAIN ?? 'localhost'

export function getTenantSlug(hostname: string = window.location.hostname): string | null {
  if (hostname === baseDomain) return null
  const suffix = `.${baseDomain}`
  if (!hostname.endsWith(suffix)) return null
  const slug = hostname.slice(0, -suffix.length)
  // Only one level: "a.b.classlink.asell.me" is not a valid institute
  return slug && !slug.includes('.') ? slug : null
}

/**
 * Full URL of a page on an institute's own address, keeping the current protocol and port:
 *   dev:  http://royal.localhost:5173/login
 *   prod: https://royal.classlink.asell.me/login
 */
export function institutePageUrl(slug: string, path = '/'): string {
  return siteUrl(`${slug}.${baseDomain}`, path)
}

/** Full URL of a page on the platform site, e.g. https://classlink.asell.me/ */
export function platformPageUrl(path = '/'): string {
  return siteUrl(baseDomain, path)
}

/** The institute address as people see it, e.g. "royal.classlink.asell.me". */
export function instituteHost(slug: string): string {
  return `${slug}.${baseDomain}`
}

function siteUrl(host: string, path: string): string {
  const { protocol, port } = window.location
  return `${protocol}//${host}${port ? `:${port}` : ''}${path}`
}
