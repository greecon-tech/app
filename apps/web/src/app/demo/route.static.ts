// Static-export twin of route.ts (see apps/web/scripts/build-static.sh). The GitHub Pages demo needs no entrance: it has no sign-in at all.
export const dynamic = "force-static";

export function GET(): Response {
  return new Response(null, { status: 302, headers: { location: "./" } });
}
