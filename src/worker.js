import { guideRedirects } from "../content/seo-plan.mjs";

const SITE_HOST = "appjobhunter.com";
const GOOGLE_VERIFICATION_PATH = "/google1586d706d11d149f.html";
const GOOGLE_VERIFICATION_BODY = "google-site-verification: google1586d706d11d149f.html";
const REDIRECTS = new Map([
  ...Object.entries(guideRedirects),
  ["/privacypolicy/", "/privacy/"]
]);

const redirectTarget = (pathname) => {
  if (REDIRECTS.has(pathname)) return REDIRECTS.get(pathname);
  if (!pathname.endsWith("/") && REDIRECTS.has(`${pathname}/`)) {
    return REDIRECTS.get(`${pathname}/`);
  }
  return null;
};

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    // Count only fixed, non-identifying event paths in aggregate edge analytics.
    if (request.method === 'POST' && /^\/api\/visit\/(store|file)\/(seo-[a-z0-9-]{1,36}|lanlanding)\/(direct|internal|google|chatgpt|otherai|reddit|other)$/.test(url.pathname)) {
      if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
    }

    const target = redirectTarget(url.pathname);
    // Resolve old slugs and alternate origins together. Assign pathname on the
    // URL so even a path starting with // cannot change the destination host.
    const alternate = url.hostname === "www." + SITE_HOST ||
      (url.hostname === SITE_HOST && url.protocol === "http:");
    if (target || alternate) {
      if (alternate) {
        url.protocol = "https:";
        url.host = SITE_HOST;
        url.port = "";
      }
      if (target) url.pathname = target;
      return Response.redirect(url.href, 301);
    }

    if (url.pathname === "/year" || url.pathname === "/year/") {
      return new Response("Gone", {
        status: 410,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "public, max-age=3600"
        }
      });
    }

    if (url.pathname === GOOGLE_VERIFICATION_PATH) {
      return new Response(GOOGLE_VERIFICATION_BODY, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=0, must-revalidate"
        }
      });
    }

    return env.ASSETS.fetch(request);
  }
};
