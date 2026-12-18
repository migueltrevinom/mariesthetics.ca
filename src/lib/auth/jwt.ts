import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { isProductionRuntime } from "@/lib/runtimeEnv";

export type AuthRole = "client" | "manager";

export interface SessionPayload {
	sub: string;
	role: AuthRole;
	email: string;
	name: string;
}

const COOKIE_NAME = "mari_session";
const SESSION_AUDIENCE = "mari_session";
const SESSION_ISSUER = "mariesthetics.ca";
const INSECURE_DEFAULT_SECRET = "dev-insecure-secret-change-me";

function secretKey() {
	const secret = process.env.JWT_SECRET || config.jwtSecret;
	if (!secret || (secret === INSECURE_DEFAULT_SECRET && isProductionRuntime())) {
		throw new Error("JWT_SECRET is not configured for production");
	}
	return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload, expiresIn = "7d"): Promise<string> {
	return new SignJWT({
		role: payload.role,
		email: payload.email,
		name: payload.name,
	})
		.setProtectedHeader({ alg: "HS256", typ: "JWT" })
		.setIssuer(SESSION_ISSUER)
		.setAudience(SESSION_AUDIENCE)
		.setSubject(payload.sub)
		.setIssuedAt()
		.setExpirationTime(expiresIn)
		.sign(secretKey());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
	try {
		const { payload } = await jwtVerify(token, secretKey(), {
			algorithms: ["HS256"],
		});
		// Reject scoped non-session tokens (studio_charge, booking_hold, booking_receipt, etc.)
		if (payload.aud !== undefined) {
			const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
			if (!auds.includes(SESSION_AUDIENCE)) return null;
		}
		if (payload.iss !== undefined && payload.iss !== SESSION_ISSUER) {
			return null;
		}
		const role = payload.role;
		if (!payload.sub || (role !== "client" && role !== "manager") || !payload.email) {
			return null;
		}
		return {
			sub: payload.sub,
			role,
			email: String(payload.email),
			name: String(payload.name ?? ""),
		};
	} catch {
		return null;
	}
}

export async function setSessionCookie(token: string) {
	const jar = await cookies();
	jar.set(COOKIE_NAME, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 60 * 60 * 24 * 7,
	});
}

export async function clearSessionCookie() {
	const jar = await cookies();
	jar.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
	const jar = await cookies();
	const token = jar.get(COOKIE_NAME)?.value;
	if (!token) return null;
	return verifySession(token);
}

export async function requireManager() {
	const session = await getSession();
	if (!session || session.role !== "manager") {
		throw new AuthError("Unauthorized", 401);
	}
	return session;
}

export async function requireClient() {
	const session = await getSession();
	if (!session || session.role !== "client") {
		throw new AuthError("Unauthorized", 401);
	}
	return session;
}

export class AuthError extends Error {
	status: number;
	constructor(message: string, status = 401) {
		super(message);
		this.status = status;
	}
}

export function withManagerAuth(
	handler: (req: Request, ...args: any[]) => Promise<NextResponse>
) {
	return async (req: Request, ...args: any[]): Promise<NextResponse> => {
		try {
			await requireManager();
			return handler(req, ...args);
		} catch (err: any) {
			if (err instanceof AuthError) {
				return NextResponse.json({ error: err.message }, { status: err.status });
			}
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}
	};
}

export function withClientAuth(
	handler: (req: Request, session: SessionPayload, ...args: any[]) => Promise<NextResponse>
) {
	return async (req: Request, ...args: any[]): Promise<NextResponse> => {
		try {
			const session = await requireClient();
			return handler(req, session, ...args);
		} catch (err: any) {
			if (err instanceof AuthError) {
				return NextResponse.json({ error: err.message }, { status: err.status });
			}
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}
	};
}

export { COOKIE_NAME };
