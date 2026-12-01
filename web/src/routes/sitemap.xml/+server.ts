import { PUBLIC_PATHS, pageUrl } from "../../lib/utils/site";

// Written out with the pages: a static export has no request to vary on.
export const prerender = true;

export function GET(): Response {
  const entries = PUBLIC_PATHS.map(
    (path) => `  <url><loc>${pageUrl(path)}</loc></url>\n`,
  ).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}</urlset>\n`;
  return new Response(xml, {
    headers: { "content-type": "application/xml" },
  });
}
