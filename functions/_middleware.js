// Nifty — redirect handler (Cloudflare Pages Function). v4
// Managed by the dashboard — 301 Redirect Bulk Delete & Replace. Do not edit by hand.
//
// Jobs (all run ONLY after normal serving, and only when a request would otherwise 404 — real pages,
// assets and existing redirects are never touched; a path that looks like a file is left alone):
//  1) If this site has a live custom domain, send the Cloudflare *.pages.dev duplicate address to that
//     domain with a 301 (so the pages.dev copy doesn't linger or get indexed).
//  2) Old/deleted URL -> its redirect target, DIRECTLY. These sites use trailing-slash URLs, so an old
//     link requested without its slash (or in the wrong case) — exactly what Google indexed and what
//     people click — matches neither an asset nor Cloudflare's slash/case-sensitive _redirects, and
//     404s. REDIRECTS below is this site's own redirect map, keyed by the canonical (lowercase + single
//     trailing slash) old path; we send the visitor STRAIGHT to the final target in ONE 301 — no
//     /old -> /old/ -> /target chain, whatever capitalisation or trailing slash they used.
//  3) Otherwise, if only the slash/case differs from a real page, send them to its canonical form.
//
// v4 adds job 0, which runs first:
//  0) Never show a page the current build no longer has. After a page is unpublished, deleted or
//     moved, Cloudflare Pages can keep answering for its old URL from a stored copy for up to a week
//     (a new build does not clear it, and neither does "Purge everything"). A stored copy carries an
//     Age header; pages served from the current build do not. When a page response carries Age, the
//     handler asks the asset server again under a one-off query string — which a stored copy cannot
//     match — and uses THAT answer: the current page if it still exists, otherwise the normal "not
//     found" path below (so an old URL with a redirect rule is redirected, and one without is a 404).
//     Only page-like GET/HEAD requests are checked; /admin, /uploads and file-like paths never are.
//     If the second lookup fails for any reason, the original response is returned unchanged.

const REDIRECTS = {"/ndis-provider-altona/":"/vic/ndis-provider-altona/","/ndis-provider-banyule/":"/vic/ndis-provider-banyule/","/ndis-provider-bayside/":"/vic/ndis-provider-bayside/","/ndis-provider-beaumaris/":"/vic/ndis-provider-beaumaris/","/ndis-provider-berwick/":"/vic/ndis-provider-berwick/","/ndis-provider-boronia/":"/vic/ndis-provider-boronia/","/ndis-provider-boroondara/":"/vic/ndis-provider-boroondara/","/ndis-provider-broadmeadows/":"/vic/ndis-provider-broadmeadows/","/ndis-provider-camberwell/":"/vic/ndis-provider-camberwell/","/ndis-provider-cardinia/":"/vic/ndis-provider-cardinia/","/ndis-provider-casey/":"/vic/ndis-provider-casey/","/ndis-provider-chirnside-park/":"/vic/ndis-provider-chirnside-park/","/ndis-provider-coolaroo/":"/vic/ndis-provider-coolaroo/","/ndis-provider-craigieburn/":"/vic/ndis-provider-craigieburn/","/ndis-provider-cranbourne/":"/vic/ndis-provider-cranbourne/","/ndis-provider-dandenong/":"/vic/ndis-provider-dandenong/","/ndis-provider-darebin/":"/vic/ndis-provider-darebin/","/ndis-provider-derrimut/":"/vic/ndis-provider-derrimut/","/ndis-provider-docklands/":"/vic/ndis-provider-docklands/","/ndis-provider-eltham/":"/vic/ndis-provider-eltham/","/ndis-provider-elwood/":"/vic/ndis-provider-elwood/","/ndis-provider-ferntree-gully/":"/vic/ndis-provider-ferntree-gully/","/ndis-provider-footscray/":"/vic/ndis-provider-footscray/","/ndis-provider-frankston/":"/vic/ndis-provider-frankston/","/ndis-provider-glen-eira/":"/vic/ndis-provider-glen-eira/","/ndis-provider-glen-waverley/":"/vic/ndis-provider-glen-waverley/","/ndis-provider-hampton/":"/vic/ndis-provider-hampton/","/ndis-provider-hastings/":"/vic/ndis-provider-hastings/","/ndis-provider-heidelberg/":"/vic/ndis-provider-heidelberg/","/ndis-provider-hobsons-bay/":"/vic/ndis-provider-hobsons-bay/","/ndis-provider-hoppers-crossing/":"/vic/ndis-provider-hoppers-crossing/","/ndis-provider-hume/":"/vic/ndis-provider-hume/","/ndis-provider-ivanhoe-east/":"/vic/ndis-provider-ivanhoe-east/","/ndis-provider-kingston/":"/vic/ndis-provider-kingston/","/ndis-provider-knox/":"/vic/ndis-provider-knox/","/ndis-provider-knoxfield/":"/vic/ndis-provider-knoxfield/","/ndis-provider-manningham/":"/vic/ndis-provider-manningham/","/ndis-provider-maribyrnong/":"/vic/ndis-provider-maribyrnong/","/ndis-provider-maroondah/":"/vic/ndis-provider-maroondah/","/ndis-provider-melton/":"/vic/ndis-provider-melton/","/ndis-provider-merri-bek/":"/vic/ndis-provider-merri-bek/","/ndis-provider-mitcham/":"/vic/ndis-provider-mitcham/","/ndis-provider-monash/":"/vic/ndis-provider-monash/","/ndis-provider-moonee-valley/":"/vic/ndis-provider-moonee-valley/","/ndis-provider-mornington-peninsula/":"/vic/ndis-provider-mornington-peninsula/","/ndis-provider-narre-warren/":"/vic/ndis-provider-narre-warren/","/ndis-provider-newport/":"/vic/ndis-provider-newport/","/ndis-provider-nillumbik/":"/vic/ndis-provider-nillumbik/","/ndis-provider-northcote/":"/vic/ndis-provider-northcote/","/ndis-provider-oakleigh/":"/vic/ndis-provider-oakleigh/","/ndis-provider-pakenham/":"/vic/ndis-provider-pakenham/","/ndis-provider-point-cook/":"/vic/ndis-provider-point-cook/","/ndis-provider-port-phillip/":"/vic/ndis-provider-port-phillip/","/ndis-provider-reservoir/":"/vic/ndis-provider-reservoir/","/ndis-provider-ringwood/":"/vic/ndis-provider-ringwood/","/ndis-provider-rosebud/":"/vic/ndis-provider-rosebud/","/ndis-provider-roxburgh-park/":"/vic/ndis-provider-roxburgh-park/","/ndis-provider-rye/":"/vic/ndis-provider-rye/","/ndis-provider-sandringham/":"/vic/ndis-provider-sandringham/","/ndis-provider-south-morang/":"/vic/ndis-provider-south-morang/","/ndis-provider-stonnington/":"/vic/ndis-provider-stonnington/","/ndis-provider-sunshine/":"/vic/ndis-provider-sunshine/","/ndis-provider-thomastown/":"/vic/ndis-provider-thomastown/","/ndis-provider-watsonia/":"/vic/ndis-provider-watsonia/","/ndis-provider-werribee/":"/vic/ndis-provider-werribee/","/ndis-provider-whitehorse/":"/vic/ndis-provider-whitehorse/","/ndis-provider-whittlesea/":"/vic/ndis-provider-whittlesea/","/ndis-provider-wyndham/":"/vic/ndis-provider-wyndham/","/ndis-provider-yarra/":"/vic/ndis-provider-yarra/","/ndis-provider-yarra-ranges/":"/vic/ndis-provider-yarra-ranges/"};

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Health check — lets the dashboard confirm the handler is live on a site.
  if (url.pathname.toLowerCase() === "/__nifty-redirect-handler") {
    return new Response("nifty-redirect-handler-ok", {
      status: 200,
      headers: { "content-type": "text/plain", "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  }

  let res = await next();

  // 0) Is this a stored copy of a page the current build no longer has? (see the notes above)
  if (res.status === 200 && res.headers.has("age") && (request.method === "GET" || request.method === "HEAD")) {
    try {
      const p0 = url.pathname;
      const seg0 = p0.split("/").pop() || "";
      const lower0 = p0.toLowerCase();
      const pageLike = !/\.[a-z0-9]{1,8}$/i.test(seg0)
        && lower0 !== "/admin" && lower0.indexOf("/admin/") !== 0
        && lower0.indexOf("/uploads/") !== 0 && lower0.indexOf("/__") !== 0;
      const ct0 = (res.headers.get("content-type") || "").toLowerCase();
      const assets = context.env && context.env.ASSETS;
      if (pageLike && ct0.indexOf("text/html") === 0 && assets && typeof assets.fetch === "function" && !url.searchParams.has("__nf")) {
        const probe = new URL(url.toString());
        probe.searchParams.set("__nf", String(Date.now()));
        // A clean request: no If-None-Match / If-Modified-Since, so the answer is never a bare 304.
        const h = new Headers();
        const ae = request.headers.get("accept-encoding"); if (ae) h.set("accept-encoding", ae);
        const ac = request.headers.get("accept"); if (ac) h.set("accept", ac);
        const fresh = await assets.fetch(new Request(probe.toString(), { method: request.method, headers: h }));
        const fct = (fresh.headers.get("content-type") || "").toLowerCase();
        if (fresh.status === 404) res = fresh;                                           // gone from the build
        else if (fresh.status === 200 && fct.indexOf("text/html") === 0) res = fresh;    // still there: serve the current copy
        // anything else (a redirect to the slash form, an error…): leave the original response alone
      }
    } catch (e) { /* keep the original response */ }
  }
  if (res.status !== 404) return res;

  const path = url.pathname;
  const last = path.split("/").pop() || "";
  if (/\.[a-z0-9]{1,8}$/i.test(last)) return res; // looks like a file — leave alone

  // Canonical page form on these trailing-slash sites: lowercase, exactly one trailing slash.
  const canonical = path.toLowerCase().replace(/\/+$/, "") + "/";

  // 2) Old/deleted URL with a redirect -> straight to the final target (one hop), any case/slash.
  const target = REDIRECTS[canonical];
  if (target) return Response.redirect(new URL(target, url).toString(), 301);

  // 3) Only slash/case differs from a real page -> canonical form (the page itself then serves it).
  if (canonical !== path && canonical !== "/") {
    const u = new URL(url.toString());
    u.pathname = canonical;
    return Response.redirect(u.toString(), 301);
  }
  return res;
}
