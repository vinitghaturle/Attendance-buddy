const TOKEN_KEY = "authenticationtoken";
const AUTH_PREFIX_KEY = "auth_prefix";
const UID_KEY = "id";
const DEFAULT_AUTH_PREFIX = "GlobalEducation ";

/**
 * Safely parses a JSON-stringified localStorage value (e.g. `"\"GlobalEducation \""`)
 * and falls back to stripping surrounding quotes.
 */
function readCleanLocalStorage(key: string): string | null {
	try {
		const raw = window.localStorage.getItem(key);
		if (!raw) return null;
		const trimmed = raw.trim();
		if (!trimmed) return null;

		try {
			const parsed: unknown = JSON.parse(trimmed);
			if (typeof parsed === "string") {
				return parsed;
			}
			if (typeof parsed === "number") {
				return String(parsed);
			}
		} catch {
			// Fallback if value is not valid JSON
		}

		return trimmed.replace(/^"|"$/g, "");
	} catch {
		return null;
	}
}

let lastSyncedSignature = "";

function syncCyberVidyaSession(): void {
	const rawToken = readCleanLocalStorage(TOKEN_KEY);
	const rawId = readCleanLocalStorage(UID_KEY);

	if (!rawToken || !rawId) {
		return;
	}

	const authenticationtoken = rawToken.trim();
	const id = rawId.trim();
	const rawPrefix = readCleanLocalStorage(AUTH_PREFIX_KEY);
	const auth_prefix = rawPrefix
		? rawPrefix.endsWith(" ")
			? rawPrefix
			: `${rawPrefix} `
		: DEFAULT_AUTH_PREFIX;

	if (!authenticationtoken || !id) {
		return;
	}

	const signature = `${authenticationtoken}|${auth_prefix}|${id}`;
	if (signature === lastSyncedSignature) {
		return;
	}
	lastSyncedSignature = signature;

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
