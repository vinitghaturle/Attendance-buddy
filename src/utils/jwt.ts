import Cookies from "js-cookie";
import { AUTH_COOKIE_NAME, STUDENT_ID_COOKIE_NAME } from "../types/constants";
import { clearStudentIdCache } from "../types/utils";

const FALLBACK_LIFETIME_MS = 60 * 60 * 1000;

/** Expiry of a JWT as a Date, or null if it has no readable `exp` claim. */
export function getTokenExpiry(token: string): Date | null {
	try {
		const payload = token.split(".")[1];
		if (!payload) return null;

		const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
		const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
		const claims = JSON.parse(atob(padded)) as { exp?: unknown };

		return typeof claims.exp === "number" ? new Date(claims.exp * 1000) : null;
	} catch {
		return null;
	}
}

/** Stores the auth cookie so it lives exactly as long as the JWT does. */
export function setAuthCookie(token: string): void {
	const expiry =
		getTokenExpiry(token) ?? new Date(Date.now() + FALLBACK_LIFETIME_MS);
	Cookies.set(AUTH_COOKIE_NAME, token, { expires: expiry });
}

export function clearAuthCookies(): void {
	clearStudentIdCache();
	Cookies.remove(AUTH_COOKIE_NAME);
	Cookies.remove(STUDENT_ID_COOKIE_NAME);
}
