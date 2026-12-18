import type { NextConfig } from "next";
import { blogPermanentRedirects } from "./src/lib/blog/pruneRedirects";
import { HYDRA_FACIAL_PREFIX_REDIRECTS } from "./src/lib/services/landing/hydraRedirects";

const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline' https://js.stripe.com https://va.vercel-scripts.com",
	"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
	"font-src 'self' https://fonts.gstatic.com data:",
	"img-src 'self' data: blob: https://cdn.verifik.co https://*.digitaloceanspaces.com https://images.unsplash.com https://res.cloudinary.com https://gateway.pinata.cloud https://cloudflare-ipfs.com https://ipfs.io https://dweb.link https://lh3.googleusercontent.com https://mariesthetics.ca https://*.mariesthetics.ca",
	"media-src 'self' https://cdn.verifik.co https://*.digitaloceanspaces.com",
	"connect-src 'self' https://api.stripe.com https://checkout.stripe.com https://vitals.vercel-insights.com",
	"frame-src https://js.stripe.com https://checkout.stripe.com https://www.instagram.com https://www.tiktok.com https://www.google.com",
	"frame-ancestors 'none'",
	"base-uri 'self'",
	"form-action 'self' https://checkout.stripe.com",
].join("; ");

const nextConfig: NextConfig = {
	output: "standalone",
	async headers() {
		return [
			{
				source: "/:path*",
				headers: [
					{ key: "X-Content-Type-Options", value: "nosniff" },
					{ key: "X-Frame-Options", value: "DENY" },
					{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
					{ key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
					{ key: "Content-Security-Policy-Report-Only", value: CONTENT_SECURITY_POLICY_REPORT_ONLY },
				],
			},
		];
	},
	async redirects() {
		return [...HYDRA_FACIAL_PREFIX_REDIRECTS, ...blogPermanentRedirects()];
	},
	// Render all metadata (<title>, description, canonical, hreflang) in <head>
	// for every user agent instead of streaming it into <body> after the shell.
	htmlLimitedBots: /.*/,
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "cdn.verifik.co",
			},
			{
				protocol: "https",
				hostname: "*.digitaloceanspaces.com",
			},
			{
				protocol: "https",
				hostname: "images.unsplash.com",
			},
			{
				protocol: "https",
				hostname: "res.cloudinary.com",
			},
			{
				protocol: "https",
				hostname: "gateway.pinata.cloud",
			},
			{
				protocol: "https",
				hostname: "cloudflare-ipfs.com",
			},
			{
				protocol: "https",
				hostname: "ipfs.io",
			},
			{
				protocol: "https",
				hostname: "dweb.link",
			},
			{
				protocol: "https",
				hostname: "lh3.googleusercontent.com",
			},
			{
				protocol: "https",
				hostname: "mariesthetics.ca",
			},
			{
				protocol: "https",
				hostname: "*.mariesthetics.ca",
			},
		],
	},
};

export default nextConfig;
