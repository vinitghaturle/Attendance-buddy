import { Capacitor } from "@capacitor/core";
import {
	getCachedTotalInstalls,
	STORAGE_KEYS,
	setCachedTotalInstalls,
	storageAdapter,
} from "./storage/adapter";

export const WORKER_BASE_URL =
	"https://attendance-buddy-stats.minecraft44694469.workers.dev";

const FETCH_TIMEOUT_MS = 3000;

export interface LiveStats {
	totalInstalls: number;
	todayDau: number;
	androidInstalls: number;
	extensionInstalls: number;
}

function getPlatform(): "android" | "extension" {
	try {
		return Capacitor.isNativePlatform() ? "android" : "extension";
	} catch {
		return "extension";
	}
}

function parseTotalInstalls(raw: unknown): number | null {
	if (!raw || typeof raw !== "object") return null;
	const total = (raw as { totalInstalls?: unknown }).totalInstalls;
	return typeof total === "number" && Number.isFinite(total) && total > 0
		? Math.floor(total)
		: null;
}

async function fetchWithTimeout(
	url: string,
	init: RequestInit,
): Promise<Response> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
	try {
		return await fetch(url, {
			...init,
			cache: "no-store",
			signal: controller.signal,
		});
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Tracks install / daily active usage (at most once per day) and returns the
 * latest total downloads count, caching it locally for offline fallback.
 */
export async function fetchLiveStats(): Promise<number | null> {
	const cached = await getCachedTotalInstalls();
	const platform = getPlatform();
	const todayUtc = new Date().toISOString().slice(0, 10);

	try {
		const [installTracked, lastDauDate] = await Promise.all([
			storageAdapter.get(STORAGE_KEYS.INSTALL_TRACKED),
			storageAdapter.get(STORAGE_KEYS.LAST_DAU_DATE),
		]);

		let response: Response;
		if (!installTracked) {
			response = await fetchWithTimeout(`${WORKER_BASE_URL}/track`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ type: "install", platform, date: todayUtc }),
			});
			if (response.ok) {
				await Promise.all([
					storageAdapter.set(STORAGE_KEYS.INSTALL_TRACKED, "1"),
					storageAdapter.set(STORAGE_KEYS.LAST_DAU_DATE, todayUtc),
				]);
			}
		} else if (lastDauDate !== todayUtc) {
			response = await fetchWithTimeout(`${WORKER_BASE_URL}/track`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ type: "dau", platform, date: todayUtc }),
			});
			if (response.ok) {
				await storageAdapter.set(STORAGE_KEYS.LAST_DAU_DATE, todayUtc);
			}
		} else {
			response = await fetchWithTimeout(`${WORKER_BASE_URL}/stats`, {
				method: "GET",
			});
		}

		if (!response.ok) {
			return cached;
		}

		const data: unknown = await response.json();
		const total = parseTotalInstalls(data);
		if (total !== null) {
			await setCachedTotalInstalls(total);
			return total;
		}
		return cached;
	} catch {
		return cached;
	}
}
