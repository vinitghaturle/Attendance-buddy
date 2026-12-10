export interface KVNamespaceLike {
	get(key: string): Promise<string | null>;
	put(key: string, value: string): Promise<void>;
}

export interface Env {
	STATS_KV: KVNamespaceLike;
}

interface TrackPayload {
	type?: unknown;
	platform?: unknown;
	date?: unknown;
}

interface StatsResponse {
	totalInstalls: number;
	todayDau: number;
	androidInstalls: number;
	extensionInstalls: number;
}

const KEYS = {
	TOTAL_INSTALLS: "total_installs",
	ANDROID_INSTALLS: "android_installs",
	EXTENSION_INSTALLS: "extension_installs",
} as const;

const INITIAL_TOTAL_INSTALLS = 150;
const INITIAL_ANDROID_INSTALLS = 100;
const INITIAL_EXTENSION_INSTALLS = 50;

const CORS_HEADERS: Record<string, string> = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "no-store",
			...CORS_HEADERS,
		},
	});
}

function getTodayUtcKey(override?: unknown): string {
	if (typeof override === "string" && /^\d{4}-\d{2}-\d{2}$/.test(override)) {
		return `dau:${override}`;
	}
	return `dau:${new Date().toISOString().slice(0, 10)}`;
}

async function readCounter(
	kv: KVNamespaceLike,
	key: string,
	fallback: number,
): Promise<number> {
	const raw = await kv.get(key);
	if (raw === null) return fallback;
	const parsed = Number.parseInt(raw, 10);
	return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

async function readStats(
	kv: KVNamespaceLike,
	dauKey: string,
): Promise<StatsResponse> {
	const [totalInstalls, androidInstalls, extensionInstalls, todayDau] =
		await Promise.all([
			readCounter(kv, KEYS.TOTAL_INSTALLS, INITIAL_TOTAL_INSTALLS),
			readCounter(kv, KEYS.ANDROID_INSTALLS, INITIAL_ANDROID_INSTALLS),
			readCounter(kv, KEYS.EXTENSION_INSTALLS, INITIAL_EXTENSION_INSTALLS),
			readCounter(kv, dauKey, 0),
		]);

	return {
		totalInstalls,
		todayDau,
		androidInstalls,
		extensionInstalls,
	};
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		if (request.method === "OPTIONS") {
			return new Response(null, {
				status: 204,
				headers: {
					...CORS_HEADERS,
					"Cache-Control": "no-store",
				},
			});
		}

		const url = new URL(request.url);

		if (request.method === "GET" && url.pathname === "/stats") {
			const stats = await readStats(env.STATS_KV, getTodayUtcKey());
			return jsonResponse(stats);
		}

		if (request.method === "POST" && url.pathname === "/track") {
			let body: TrackPayload;
			try {
				body = (await request.json()) as TrackPayload;
			} catch {
				return jsonResponse({ error: "Invalid JSON body" }, 400);
			}

			const type = body.type;
			const platform = body.platform;

			if (type !== "install" && type !== "dau") {
				return jsonResponse({ error: "Invalid track type" }, 400);
			}
			if (platform !== "android" && platform !== "extension") {
				return jsonResponse({ error: "Invalid platform" }, 400);
			}

			const dauKey = getTodayUtcKey(body.date);
			const current = await readStats(env.STATS_KV, dauKey);

			if (type === "install") {
				const nextTotal = current.totalInstalls + 1;
				const nextAndroid =
					platform === "android"
						? current.androidInstalls + 1
						: current.androidInstalls;
				const nextExtension =
					platform === "extension"
						? current.extensionInstalls + 1
						: current.extensionInstalls;

				await Promise.all([
					env.STATS_KV.put(KEYS.TOTAL_INSTALLS, String(nextTotal)),
					env.STATS_KV.put(KEYS.ANDROID_INSTALLS, String(nextAndroid)),
					env.STATS_KV.put(KEYS.EXTENSION_INSTALLS, String(nextExtension)),
				]);

				return jsonResponse({
					totalInstalls: nextTotal,
					todayDau: current.todayDau,
					androidInstalls: nextAndroid,
					extensionInstalls: nextExtension,
				});
			}

			const nextDau = current.todayDau + 1;
			await env.STATS_KV.put(dauKey, String(nextDau));

			return jsonResponse({
				totalInstalls: current.totalInstalls,
				todayDau: nextDau,
				androidInstalls: current.androidInstalls,
				extensionInstalls: current.extensionInstalls,
			});
		}

		return jsonResponse({ error: "Not found" }, 404);
	},
};
