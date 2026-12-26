import type { APIRoute } from "astro";
import { SITE_URL } from "../consts";
import { robotsNote } from "../data/eggs";

export const GET: APIRoute = () =>
  new Response(
    [
      ...robotsNote.map((line) => `# ${line}`),
      "",
      "User-agent: *",
      "Allow: /",
      "",
      `Sitemap: ${new URL("/sitemap-index.xml", SITE_URL).href}`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
