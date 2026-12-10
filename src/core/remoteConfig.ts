export const APP_VERSION = "1.0.0";

export const REMOTE_CONFIG_URL =
	"https://raw.githubusercontent.com/vinitghaturle/Attendance-buddy/main/app-config.json";

const FETCH_TIMEOUT_MS = 3000;

export interface RemoteConfig {
	killSwitch: boolean;
	killMessage: string;
	minSupportedVersion: string;
	latestVersion: string;
	updateUrl: string;
	announcement: string;
}

export const DEFAULT_REMOTE_CONFIG: RemoteConfig = {
	killSwitch: false,
	killMessage: "Service temporarily paused for maintenance.",
	minSupportedVersion: APP_VERSION,
	latestVersion: APP_VERSION,
	updateUrl:
		"https://github.com/vinitghaturle/Attendance-buddy/releases/latest",
	announcement: "",
};

function parseSemverParts(version: string): [number, number, number] {
	const cleaned = version.trim().replace(/^v/i, "").split("-")[0] ?? "";
	const parts = cleaned.split(".");
	const major = Number.parseInt(parts[0] ?? "0", 10);
	const minor = Number.parseInt(parts[1] ?? "0", 10);
	const patch = Number.parseInt(parts[2] ?? "0", 10);
	return [
		Number.isFinite(major) && major >= 0 ? major : 0,
		Number.isFinite(minor) && minor >= 0 ? minor : 0,
		Number.isFinite(patch) && patch >= 0 ? patch : 0,
	];
}

/**
 * Returns true if `current` is strictly lower than `target` (e.g. "1.0.0" < "1.1.0").
 */
export function isVersionLower(current: string, target: string): boolean {
	const [cMaj, cMin, cPat] = parseSemverParts(current);
	const [tMaj, tMin, tPat] = parseSemverParts(target);

	if (cMaj !== tMaj) return cMaj < tMaj;
	if (cMin !== tMin) return cMin < tMin;
	return cPat < tPat;
}

function sanitizeRemoteConfig(raw: unknown): RemoteConfig {
	if (!raw || typeof raw !== "object") {
		return DEFAULT_REMOTE_CONFIG;
	}
	const obj = raw as Record<string, unknown>;
	return {
		killSwitch: obj.killSwitch === true,
		killMessage:
			typeof obj.killMessage === "string" && obj.killMessage.trim()
				? obj.killMessage.trim()
				: DEFAULT_REMOTE_CONFIG.killMessage,
		minSupportedVersion:
			typeof obj.minSupportedVersion === "string" &&
			obj.minSupportedVersion.trim()
				? obj.minSupportedVersion.trim()
				: DEFAULT_REMOTE_CONFIG.minSupportedVersion,
		latestVersion:
			typeof obj.latestVersion === "string" && obj.latestVersion.trim()
				? obj.latestVersion.trim()
				: DEFAULT_REMOTE_CONFIG.latestVersion,
		updateUrl:
			typeof obj.updateUrl === "string" && obj.updateUrl.trim()
				? obj.updateUrl.trim()
				: DEFAULT_REMOTE_CONFIG.updateUrl,
		announcement:
			typeof obj.announcement === "string" ? obj.announcement.trim() : "",
	};
}

/**
 * Fetches remote kill-switch / version config with a 3-second timeout.
 * Fails open to DEFAULT_REMOTE_CONFIG when offline, timed out, or errored.
 */
export async function fetchRemoteConfig(): Promise<RemoteConfig> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

	try {
		const separator = REMOTE_CONFIG_URL.includes("?") ? "&" : "?";
		const response = await fetch(
			`${REMOTE_CONFIG_URL}${separator}t=${Date.now()}`,
			{
				cache: "no-store",
				signal: controller.signal,
			},
		);
		if (!response.ok) {
			return DEFAULT_REMOTE_CONFIG;
		}
		const data: unknown = await response.json();
		return sanitizeRemoteConfig(data);
	} catch {
		return DEFAULT_REMOTE_CONFIG;
	} finally {
		clearTimeout(timer);
	}
}
