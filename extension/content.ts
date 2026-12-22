const TOKEN_KEY = "authenticationtoken";
const AUTH_PREFIX_KEY = "auth_prefix";
const UID_KEY = "id";
const DEFAULT_AUTH_PREFIX = "GlobalEducation ";

const INVALID_TOKEN_LITERALS = new Set(["null", "undefined", "{}", "[]"]);

/**
 * Safely parses a JSON-stringified localStorage value (e.g. `"\"GlobalEducation \""`)
 * and falls back to stripping surrounding quotes.
 */
function readCleanLocalStorage(key: string): string | null {
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return null;
		let current = raw.trim();
		if (!current) return null;

		for (let i = 0; i < 2; i++) {
			if (!current) return null;
			try {
				const parsed: unknown = JSON.parse(current);
				if (parsed === null || parsed === undefined) {
					return null;
				}
				if (typeof parsed === "string") {
					current = parsed.trim();
					continue;
				}
				if (typeof parsed === "number") {
					return String(parsed);
				}
				return null;
			} catch {
				break;
			}
		}

		const stripped = current.replace(/^"+|"+$/g, "").trim();
		if (!stripped || INVALID_TOKEN_LITERALS.has(stripped.toLowerCase())) {
			return null;
		}
		return stripped;
	} catch {
		return null;
	}
}

function isExpiredJwt(token: string): boolean {
	try {
		const parts = token.split(".");
		if (parts.length !== 3 || !parts[1]) return false;
		const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, "=");
		const claims = JSON.parse(atob(padded)) as { exp?: unknown };
		if (typeof claims.exp === "number") {
			return claims.exp * 1000 <= Date.now();
		}
	} catch {
		// Non-JWT or unreadable claims: treat as non-expired
	}
	return false;
}

let lastSyncedSignature = "";

function extractUid(): string | null {
	const directKeys = [UID_KEY, "uid", "userId", "studentId"];
	for (const key of directKeys) {
		const val = readCleanLocalStorage(key);
		if (val) return val;
	}
	const objKeys = ["user", "userDetails", "studentDetails"];
	for (const key of objKeys) {
		try {
			const raw = window.localStorage.getItem(key);
			if (!raw) continue;
			const parsed = JSON.parse(raw) as Record<string, unknown> | null;
			if (parsed && typeof parsed === "object") {
				const nested =
					parsed.id ?? parsed.uid ?? parsed.userId ?? parsed.studentId;
				if (nested !== undefined && nested !== null && String(nested).trim()) {
					return String(nested).trim();
				}
			}
		} catch {
			// Ignore invalid JSON
		}
	}
	return null;
}

function syncCyberVidyaSession(): void {
	const rawToken = readCleanLocalStorage(TOKEN_KEY);
	const rawId = extractUid();

	if (!rawToken || !rawId) {
		return;
	}

	const authenticationtoken = rawToken
		.trim()
		.replace(/^(?:GlobalEducation|Bearer)\s+/i, "")
		.trim();
	const id = rawId.trim();
	const auth_prefix = DEFAULT_AUTH_PREFIX;

	if (!authenticationtoken || !id || isExpiredJwt(authenticationtoken)) {
		return;
	}

	const signature = `${authenticationtoken}|${auth_prefix}|${id}`;
	if (signature === lastSyncedSignature) {
		return;
	}
	lastSyncedSignature = signature;

	console.debug("[CyberVidya Auth] Synced fresh extension session", {
		hasToken: true,
		tokenLength: authenticationtoken.length,
		authPrefix: "GlobalEducation",
		hasUid: true,
	});

	chrome.storage.local.set({
		[TOKEN_KEY]: authenticationtoken,
		[AUTH_PREFIX_KEY]: auth_prefix,
		[UID_KEY]: id,
	});
}

// Initial sync after document_end
syncCyberVidyaSession();

// Event-driven listeners (no setInterval polling)
window.addEventListener("storage", syncCyberVidyaSession);
window.addEventListener("focus", syncCyberVidyaSession);
window.addEventListener("popstate", syncCyberVidyaSession);
window.addEventListener("hashchange", syncCyberVidyaSession);
document.addEventListener("visibilitychange", () => {
	if (document.visibilityState === "visible") {
		syncCyberVidyaSession();
	}
});

// Watch SPA DOM transitions after native login + CAPTCHA without polling
let mutationTimer: number | undefined;
const observer = new MutationObserver(() => {
	if (mutationTimer !== undefined) {
		window.clearTimeout(mutationTimer);
	}
	mutationTimer = window.setTimeout(() => {
		syncCyberVidyaSession();
	}, 400);
});

if (document.documentElement) {
	observer.observe(document.documentElement, {
		childList: true,
		subtree: true,
	});
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
	if (
		!message ||
		typeof message !== "object" ||
		message.type !== "GHRCE_FETCH_ATTENDANCE"
	) {
		return false;
	}

	const rawToken =
		typeof message.token === "string"
			? message.token
					.trim()
					.replace(/^(?:GlobalEducation|Bearer)\s+/i, "")
					.trim()
			: "";
	const rawUid = typeof message.uid === "string" ? message.uid.trim() : "";

	if (!rawToken || !rawUid) {
		sendResponse({ ok: false, status: 401, error: "Missing token or UID" });
		return false;
	}

	fetch(
		"https://ghrce.cybervidya.net/api/attendance/course/component/student",
		{
			method: "GET",
			credentials: "include",
			headers: {
				Authorization: `GlobalEducation ${rawToken}`,
				UID: rawUid,
				Accept: "application/json, text/plain, */*",
			},
		},
	)
		.then(async (res) => {
			let data: unknown = null;
			try {
				data = await res.json();
			} catch {
				data = null;
			}
			sendResponse({ ok: res.ok, status: res.status, data });
		})
		.catch((err: unknown) => {
			sendResponse({
				ok: false,
				status: 0,
				error: err instanceof Error ? err.message : "Network error",
			});
		});

	return true;
});
