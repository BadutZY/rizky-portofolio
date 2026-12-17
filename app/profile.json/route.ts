import { profileJson } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(profileJson(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
