import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import type { StudentDetails } from "../../types/response";
import { getTokenExpiry } from "../../utils/jwt";
import type { GHRCEAuthSession } from "../types/attendance";

export interface StorageAdapter {
	get(key: string): Promise<string | null>;
	set(key: string, value: string): Promise<void>;
	remove(key: string): Promise<void>;
}

export const TERMS_VERSION = "1.0";

export const STORAGE_KEYS = {
	AUTH_TOKEN: "authenticationtoken",
	AUTH_PREFIX: "auth_prefix",
	UID: "id",
	CACHED_ATTENDANCE: "ghrce_cached_attendance_v1",
	LAST_SYNCED_AT: "ghrce_last_synced_at_v1",
	TERMS_ACCEPTED_VERSION: "terms_accepted_version",
	CACHED_TOTAL_INSTALLS: "cached_total_installs",
	INSTALL_TRACKED: "install_tracked_v1",
	LAST_DAU_DATE: "last_dau_date_v1",
} as const;

export const DEFAULT_AUTH_PREFIX = "GlobalEducation ";

function isNativePlatform(): boolean {
	try {
		return Capacitor.isNativePlatform();
	} catch {
		return false;
	}
}

function hasChromeStorage(): boolean {
	return (
		typeof chrome !== "undefined" &&
		typeof chrome.storage !== "undefined" &&
		typeof chrome.storage.local !== "undefined"
	);
}

const INVALID_TOKEN_LITERALS = new Set(["null", "undefined", "{}", "[]"]);

/**
 * Safely strips surrounding JSON quotes if a value was stored via JSON.stringify
 * (e.g. `"\"GlobalEducation \""`), and normalizes null/undefined literals to "".
 */
export function cleanStorageValue(raw: string | null | undefined): string {
	if (!raw) return "";
	let current = raw.trim();
	if (!current) return "";

	for (let i = 0; i < 2; i++) {
		if (!current) return "";
		try {
			const parsed: unknown = JSON.parse(current);
			if (parsed === null || parsed === undefined) {
				return "";
			}
			if (typeof parsed === "string") {
				current = parsed.trim();
				continue;
			}
			if (typeof parsed === "number") {
				return String(parsed);
			}
			return "";
		} catch {
			break;
		}
	}

	const stripped = current.replace(/^"+|"+$/g, "").trim();
	if (!stripped || INVALID_TOKEN_LITERALS.has(stripped.toLowerCase())) {
		return "";
	}
	return stripped;
}

/**
 * Returns true if the token is a JWT whose `exp` claim is already in the past.
 * Opaque (non-JWT) tokens or JWTs without an `exp` claim return false.
 */
export function isJwtExpired(token: string, nowMs = Date.now()): boolean {
	const expiry = getTokenExpiry(token);
	if (!expiry) return false;
	return expiry.getTime() <= nowMs;
}

/**
 * Strips any redundant auth scheme prefix (e.g. `GlobalEducation ` or `Bearer `)
 * from a raw token value so headers never contain duplicated prefixes.
 */
export function stripAuthSchemePrefix(token: string): string {
	return token
		.trim()
		.replace(/^(?:GlobalEducation|Bearer)\s+/i, "")
		.trim();
}

export const storageAdapter: StorageAdapter = {
	async get(key: string): Promise<string | null> {
		if (isNativePlatform()) {
			const { value } = await Preferences.get({ key });
			return value ?? null;
		}
		if (hasChromeStorage()) {
			return new Promise((resolve) => {
				chrome.storage.local.get([key], (result) => {
					if (chrome.runtime?.lastError) {
						resolve(null);
						return;
					}
					const value = result?.[key];
					resolve(
						typeof value === "string"
							? value
							: value != null
								? String(value)
								: null,
					);
				});
			});
		}
		try {
			return window.localStorage.getItem(key);
		} catch {
			return null;
		}
	},

	async set(key: string, value: string): Promise<void> {
		if (isNativePlatform()) {
			await Preferences.set({ key, value });
			return;
		}
		if (hasChromeStorage()) {
			return new Promise((resolve) => {
				chrome.storage.local.set({ [key]: value }, () => {
					resolve();
				});
			});
		}
		try {
			window.localStorage.setItem(key, value);
		} catch {
			// Ignore storage quota errors
		}
	},

	async remove(key: string): Promise<void> {
		if (isNativePlatform()) {
			await Preferences.remove({ key });
			return;
		}
		if (hasChromeStorage()) {
			return new Promise((resolve) => {
				chrome.storage.local.remove([key], () => {
					resolve();
				});
			});
		}
		try {
			window.localStorage.removeItem(key);
		} catch {
			// Ignore storage errors
		}
	},
};

export function normalizeAuthPrefix(
	rawPrefix: string | null | undefined,
): string {
	const cleaned = cleanStorageValue(rawPrefix);
	if (!cleaned || /^bearer$/i.test(cleaned)) {
		return DEFAULT_AUTH_PREFIX;
	}
	if (/^globaleducation$/i.test(cleaned)) {
		return DEFAULT_AUTH_PREFIX;
	}
	return DEFAULT_AUTH_PREFIX;
}

export async function saveAuthSession(raw: {
	authenticationtoken: string;
	auth_prefix?: string | null;
	id: string;
}): Promise<GHRCEAuthSession | null> {
	const authenticationtoken = stripAuthSchemePrefix(
		cleanStorageValue(raw.authenticationtoken),
	);
	const id = cleanStorageValue(raw.id).trim();
	const auth_prefix = normalizeAuthPrefix(raw.auth_prefix);

	if (!authenticationtoken || !id || isJwtExpired(authenticationtoken)) {
		return null;
	}

	await Promise.all([
		storageAdapter.set(STORAGE_KEYS.AUTH_TOKEN, authenticationtoken),
		storageAdapter.set(STORAGE_KEYS.AUTH_PREFIX, auth_prefix),
		storageAdapter.set(STORAGE_KEYS.UID, id),
	]);

	return {
		authenticationtoken,
		auth_prefix,
		id,
	};
}

export async function getAuthSession(): Promise<GHRCEAuthSession | null> {
	const [rawToken, rawPrefix, rawId] = await Promise.all([
		storageAdapter.get(STORAGE_KEYS.AUTH_TOKEN),
		storageAdapter.get(STORAGE_KEYS.AUTH_PREFIX),
		storageAdapter.get(STORAGE_KEYS.UID),
	]);

	const authenticationtoken = stripAuthSchemePrefix(
		cleanStorageValue(rawToken),
	);
	const id = cleanStorageValue(rawId).trim();
	const auth_prefix = normalizeAuthPrefix(rawPrefix);

	if (!authenticationtoken || !id || isJwtExpired(authenticationtoken)) {
		return null;
	}

	return {
		authenticationtoken,
		auth_prefix,
		id,
	};
}

export async function clearAuthTokens(): Promise<void> {
	await Promise.all([
		storageAdapter.remove(STORAGE_KEYS.AUTH_TOKEN),
		storageAdapter.remove(STORAGE_KEYS.AUTH_PREFIX),
		storageAdapter.remove(STORAGE_KEYS.UID),
	]);
}

export async function clearAuthSession(): Promise<void> {
	await Promise.all([
		clearAuthTokens(),
		storageAdapter.remove(STORAGE_KEYS.CACHED_ATTENDANCE),
		storageAdapter.remove(STORAGE_KEYS.LAST_SYNCED_AT),
	]);
}

export async function getCachedAttendance(): Promise<{
	data: StudentDetails;
	lastSyncedAt: number | null;
} | null> {
	const [rawData, rawSyncedAt] = await Promise.all([
		storageAdapter.get(STORAGE_KEYS.CACHED_ATTENDANCE),
		storageAdapter.get(STORAGE_KEYS.LAST_SYNCED_AT),
	]);
	if (!rawData) return null;
	try {
		const parsed = JSON.parse(rawData) as StudentDetails;
		if (
			!parsed ||
			typeof parsed !== "object" ||
			!Array.isArray(parsed.attendanceCourseComponentInfoList)
		) {
			return null;
		}
		const syncedAt = rawSyncedAt ? Number(rawSyncedAt) : null;
		return {
			data: parsed,
			lastSyncedAt: syncedAt && Number.isFinite(syncedAt) ? syncedAt : null,
		};
	} catch {
		return null;
	}
}

export async function setCachedAttendance(
	data: StudentDetails,
): Promise<number> {
	const now = Date.now();
	await Promise.all([
		storageAdapter.set(STORAGE_KEYS.CACHED_ATTENDANCE, JSON.stringify(data)),
		storageAdapter.set(STORAGE_KEYS.LAST_SYNCED_AT, String(now)),
	]);
	return now;
}

export async function getAcceptedTermsVersion(): Promise<string | null> {
	const raw = await storageAdapter.get(STORAGE_KEYS.TERMS_ACCEPTED_VERSION);
	const cleaned = cleanStorageValue(raw).trim();
	return cleaned || null;
}

export async function setAcceptedTermsVersion(version: string): Promise<void> {
	await storageAdapter.set(STORAGE_KEYS.TERMS_ACCEPTED_VERSION, version);
}

export async function getCachedTotalInstalls(): Promise<number | null> {
	const raw = await storageAdapter.get(STORAGE_KEYS.CACHED_TOTAL_INSTALLS);
	const cleaned = cleanStorageValue(raw).trim();
	if (!cleaned) return null;
	const parsed = Number.parseInt(cleaned, 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export async function setCachedTotalInstalls(count: number): Promise<void> {
	if (!Number.isFinite(count) || count <= 0) return;
	await storageAdapter.set(
		STORAGE_KEYS.CACHED_TOTAL_INSTALLS,
		String(Math.floor(count)),
	);
}
