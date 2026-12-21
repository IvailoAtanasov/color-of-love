/**
 * Public site address from NEXT_PUBLIC_SITE_URL, normalised so a value typed
 * without a scheme ("coloroflove.eu") or with a trailing slash still works.
 */
function normalise(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return "http://localhost:3000";
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return "http://localhost:3000";
  }
}

export const siteUrl = normalise(process.env.NEXT_PUBLIC_SITE_URL);
