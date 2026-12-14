import type { PluginListenerHandle } from "@capacitor/core";
import { InAppBrowser } from "@capgo/capacitor-inappbrowser";
import { GHRCE_BASE_URL } from "../api/client";
import { saveAuthSession } from "../storage/adapter";
import type { GHRCEAuthSession } from "../types/attendance";

const CLEAR_STALE_STORAGE_SCRIPT = `
(function() {
  try {
    var hasToken = Boolean(window.localStorage.getItem("authenticationtoken"));
    var hasUid = Boolean(window.localStorage.getItem("id"));
    window.localStorage.removeItem("authenticationtoken");
    window.localStorage.removeItem("auth_prefix");
    window.localStorage.removeItem("id");
    window.sessionStorage.clear();
    if (hasToken || hasUid) {
      window.location.reload();
      return true;
    }
  } catch (e) {}
  return false;
})();
`;

const EXTRACT_SESSION_SCRIPT = `
(function() {
  function readSession() {
    if (window.__ghrceSessionSent) return;
    try {
      var token = window.localStorage.getItem("authenticationtoken");
      var uid = window.localStorage.getItem("id");
      if (!token || !uid) return;
      var prefix = window.localStorage.getItem("auth_prefix") || "GlobalEducation ";
      window.__ghrceSessionSent = true;
      if (window.mobileApp && typeof window.mobileApp.postMessage === "function") {
        window.mobileApp.postMessage({
          detail: {
            authenticationtoken: token,
            auth_prefix: prefix,
            id: uid
          }
        });
      }
    } catch (e) {}
  }

  readSession();

  if (!window.__ghrceObserverAttached) {
    window.__ghrceObserverAttached = true;
    window.addEventListener("storage", readSession);
    var timer;
    var observer = new MutationObserver(function() {
      clearTimeout(timer);
      timer = setTimeout(readSession, 350);
    });
    if (document.documentElement) {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
})();
`;

function buildWebViewProgressScript(percent: number): string {
	const clamped = Math.max(0, Math.min(100, Math.round(percent)));
	return `
(function() {
  try {
    var root = document.documentElement || document.body;
    if (!root) return;
    var bar = document.getElementById("__ghrce_loading_bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "__ghrce_loading_bar";
      bar.style.position = "fixed";
      bar.style.top = "0";
      bar.style.left = "0";
      bar.style.height = "4px";
      bar.style.zIndex = "2147483647";
      bar.style.background = "linear-gradient(90deg, #FF5B3A, #FFC93C, #43E0A8)";
      bar.style.transition = "width 180ms ease, opacity 250ms ease";
      bar.style.pointerEvents = "none";
      root.appendChild(bar);
    }
    bar.style.opacity = "${clamped >= 100 ? "0" : "1"}";
    bar.style.width = "${clamped}%";
    if (${clamped >= 100}) {
      setTimeout(function() {
        var el = document.getElementById("__ghrce_loading_bar");
        if (el && el.style.opacity === "0") el.remove();
      }, 300);
    }
  } catch (e) {}
})();
`;
}

export interface MobileLoginOptions {
	onProgress?: (percent: number) => void;
	onError?: (message: string) => void;
	loadTimeoutMs?: number;
}

const DEFAULT_LOAD_TIMEOUT_MS = 120_000;

export async function openCyberVidyaMobileLogin(
	options?: MobileLoginOptions,
): Promise<GHRCEAuthSession | null> {
	const handles: PluginListenerHandle[] = [];
	let settled = false;
	let didClearStaleStorage = false;
	let initialPageLoaded = false;
	let webviewId: string | undefined;
	let loadTimer: ReturnType<typeof setTimeout> | undefined;

	const clearLoadTimer = () => {
		if (loadTimer !== undefined) {
			clearTimeout(loadTimer);
			loadTimer = undefined;
		}
	};

	const cleanup = async () => {
		clearLoadTimer();
		for (const handle of handles) {
			try {
				await handle.remove();
			} catch {
				// Ignore listener cleanup errors
			}
		}
	};

	return new Promise<GHRCEAuthSession | null>((resolve) => {
		const finish = async (
			session: GHRCEAuthSession | null,
			errorMessage?: string,
		) => {
			if (settled) return;
			settled = true;
			await cleanup();
			try {
				await InAppBrowser.close(webviewId ? { id: webviewId } : undefined);
			} catch {
				// WebView may already be closed
			}
			if (errorMessage) {
				options?.onError?.(errorMessage);
			}
			resolve(session);
		};

		const injectExtractor = async (targetId?: string) => {
			if (settled) return;
			const shouldClearFirst = !didClearStaleStorage;
			if (shouldClearFirst) {
				didClearStaleStorage = true;
			}
			const code = shouldClearFirst
				? `(function(){ var reloaded = ${CLEAR_STALE_STORAGE_SCRIPT.trim().replace(/;$/, "")}; if (!reloaded) { ${EXTRACT_SESSION_SCRIPT} } })();`
				: EXTRACT_SESSION_SCRIPT;
			try {
				await InAppBrowser.executeScript({
					id: targetId ?? webviewId,
					code,
				});
			} catch {
				// Ignore script injection errors during intermediate redirects
			}
		};

		void (async () => {
			const timeoutMs = options?.loadTimeoutMs ?? DEFAULT_LOAD_TIMEOUT_MS;
			loadTimer = setTimeout(() => {
				if (!initialPageLoaded) {
					void finish(
						null,
						"CyberVidya is taking too long to respond and may be down right now. Please try again in a moment.",
					);
				}
			}, timeoutMs);

			handles.push(
				await InAppBrowser.addListener("browserPageLoaded", (event) => {
					initialPageLoaded = true;
					clearLoadTimer();
					options?.onProgress?.(100);
					void injectExtractor(event.id);
				}),
			);

			handles.push(
				await InAppBrowser.addListener("pageLoadError", () => {
					if (!initialPageLoaded) {
						void finish(
							null,
							"CyberVidya appears to be down or unreachable. Please check your internet connection and try again.",
						);
					}
				}),
			);

			handles.push(
				await InAppBrowser.addListener("browserPageLoadProgress", (event) => {
					if (settled) return;
					const pct = Math.max(
						0,
						Math.min(100, Math.round((event.progress ?? 0) * 100)),
					);
					options?.onProgress?.(pct);
					const targetId = event.id ?? webviewId;
					if (targetId) {
						void InAppBrowser.executeScript({
							id: targetId,
							code: buildWebViewProgressScript(pct),
						}).catch(() => {
							// Ignore progress bar injection errors during early navigation
						});
					}
				}),
			);

			handles.push(
				await InAppBrowser.addListener("urlChangeEvent", (event) => {
					if (!didClearStaleStorage) return;
					void injectExtractor(event.id);
				}),
			);

			handles.push(
				await InAppBrowser.addListener("messageFromWebview", (event) => {
					const detail = event.detail as
						| {
								authenticationtoken?: string;
								auth_prefix?: string;
								id?: string;
						  }
						| undefined;
					if (!detail?.authenticationtoken || !detail?.id) return;

					void saveAuthSession({
						authenticationtoken: String(detail.authenticationtoken),
						auth_prefix: detail.auth_prefix
							? String(detail.auth_prefix)
							: undefined,
						id: String(detail.id),
					}).then((saved) => {
						void finish(saved);
					});
				}),
			);

			handles.push(
				await InAppBrowser.addListener("closeEvent", () => {
					void finish(null);
				}),
			);

			try {
				const opened = await InAppBrowser.openWebView({
					url: GHRCE_BASE_URL,
					title: "CyberVidya Login — GHRCE",
					showReloadButton: true,
					closeModal: false,
					isPresentAfterPageLoad: true,
					clearCookiesOnOpen: true,
					clearCacheOnOpen: true,
				});
				webviewId = opened.id;
			} catch {
				await finish(null);
			}
		})();
	});
}
