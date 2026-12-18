import { NextResponse } from "next/server";

const GATEWAYS = [
  "https://cloudflare-ipfs.com/ipfs/",
  "https://gateway.pinata.cloud/ipfs/",
  "https://ipfs.io/ipfs/",
  "https://dweb.link/ipfs/",
];

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  try {
    const { hash } = await params;

    // Validate IPFS hash format (Qm... or bafy...)
    const cleanHash = hash.match(/^(Qm[1-9A-HJ-NP-Za-km-z]{44}|bafy[a-z0-9]{55,})$/)?.[0];
    if (!cleanHash) {
      return NextResponse.json({ error: "Invalid IPFS hash" }, { status: 400 });
    }

    // Try multi-gateway fallback with 4-second timeout per gateway
    let response: Response | null = null;
    for (const gateway of GATEWAYS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        const res = await fetch(`${gateway}${cleanHash}`, {
          signal: controller.signal,
          headers: {
            Accept: "image/avif,image/webp,image/png,image/jpeg,image/gif",
          },
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          response = res;
          break;
        }
      } catch {
        continue;
      }
    }

    if (!response || !response.ok) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    // Strictly enforce safe raster image MIME types to prevent same-origin HTML/SVG XSS.
    const rawContentType = (response.headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase() || "";
    if (!ALLOWED_IMAGE_MIME_TYPES.has(rawContentType)) {
      return NextResponse.json({ error: "Unsupported media type" }, { status: 415 });
    }

    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Media file too large" }, { status: 413 });
    }

    const imageBuffer = await response.arrayBuffer();
    if (imageBuffer.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Media file too large" }, { status: 413 });
    }

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": rawContentType,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "public, max-age=31536000, immutable",
        "CDN-Cache-Control": "public, max-age=31536000",
        "Vercel-CDN-Cache-Control": "public, max-age=31536000",
      },
    });
  } catch (err) {
    console.error("[IPFS Cache Proxy Error]:", err);
    return NextResponse.json({ error: "Failed to fetch image" }, { status: 500 });
  }
}
