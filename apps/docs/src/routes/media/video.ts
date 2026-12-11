import { env } from "cloudflare:workers";
import { parseByteRange } from "./byte-range.js";

/**
 * Serves a public video in parts. Static assets answer a range request with the whole file, and
 * Safari stops playing a video when that happens.
 */
export async function loader({ request, params }: { request: Request; params: { file: string } }) {
  const asset = await env.ASSETS.fetch(new URL(`/${params.file}`, request.url));
  const type = asset.headers.get("content-type") ?? "";
  if (!asset.ok || !type.startsWith("video/")) return new Response("Not found", { status: 404 });

  const bytes = await asset.arrayBuffer();
  const headers = new Headers({
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=3600",
    "content-type": type,
  });
  const range = parseByteRange(request.headers.get("range"), bytes.byteLength);
  if (range === null) return new Response(bytes, { headers });
  if (range === "unsatisfiable") {
    headers.set("content-range", `bytes */${bytes.byteLength}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("content-range", `bytes ${range.start}-${range.end}/${bytes.byteLength}`);
  return new Response(bytes.slice(range.start, range.end + 1), { status: 206, headers });
}
