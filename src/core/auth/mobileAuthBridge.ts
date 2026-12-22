import type { PluginListenerHandle } from "@capacitor/core";
import { InAppBrowser } from "@capgo/capacitor-inappbrowser";
import {
	GHRCE_ATTENDANCE_ENDPOINT,
	GHRCE_BASE_URL,
	mapGHRCEAttendanceToStudentDetails,
} from "../api/client";
import {
	clearAuthSession,
	clearAuthTokens,
	saveAuthSession,
	setCachedAttendance,
} from "../storage/adapter";
import type {
	GHRCEAttendanceResponse,
	GHRCEAuthSession,
} from "../types/attendance";

const CLEAR_STALE_STORAGE_SCRIPT = `
(function() {
  try {
    if (window.sessionStorage.getItem("__ghrce_cleared") === "1") {
      return false;
    }
    var hasToken = Boolean(window.localStorage.getItem("authenticationtoken"));
    var hasUid = Boolean(window.localStorage.getItem("id"));
    window.localStorage.removeItem("authenticationtoken");
    window.localStorage.removeItem("auth_prefix");
    window.localStorage.removeItem("id");
    window.sessionStorage.clear();
    window.sessionStorage.setItem("__ghrce_cleared", "1");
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
  function cleanVal(raw) {
    if (!raw) return "";
    var cur = String(raw).trim();
    for (var i = 0; i < 2; i++) {
      if (!cur) return "";
      try {
        var parsed = JSON.parse(cur);
        if (parsed === null || parsed === undefined) return "";
        if (typeof parsed === "string") { cur = parsed.trim(); continue; }
        if (typeof parsed === "number") return String(parsed);
        return "";
      } catch (e) { break; }
    }
    cur = cur.replace(/^"+|"+$/g, "").trim();
    var lower = cur.toLowerCase();
    if (!cur || lower === "null" || lower === "undefined" || lower === "{}" || lower === "[]") {
      return "";
    }
    return cur;
  }

  function isExpiredJwt(token) {
    try {
      var parts = token.split(".");
      if (parts.length !== 3 || !parts[1]) return false;
      var b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4 !== 0) b64 += "=";
      var claims = JSON.parse(atob(b64));
      if (typeof claims.exp === "number") {
        return claims.exp * 1000 <= Date.now();
      }
    } catch (e) {}
    return false;
  }

  function extractUid() {
    var directKeys = ["id", "uid", "userId", "studentId"];
    for (var i = 0; i < directKeys.length; i++) {
      var val = cleanVal(window.localStorage.getItem(directKeys[i]));
      if (val) return val;
    }
    var objKeys = ["user", "userDetails", "studentDetails"];
    for (var j = 0; j < objKeys.length; j++) {
      try {
        var rawObj = window.localStorage.getItem(objKeys[j]);
        if (!rawObj) continue;
        var parsed = JSON.parse(rawObj);
        if (parsed && typeof parsed === "object") {
          var nested = parsed.id || parsed.uid || parsed.userId || parsed.studentId;
          if (nested !== undefined && nested !== null && String(nested).trim()) {
            return String(nested).trim();
          }
        }
      } catch (e) {}
    }
    return "";
  }

  function readSession() {
    if (window.__ghrceSessionSent) return;
    try {
      var token = cleanVal(window.localStorage.getItem("authenticationtoken"))
        .replace(/^(?:GlobalEducation|Bearer)\\s+/i, "")
        .trim();
      var uid = extractUid();
      if (!token || !uid) return;
      if (isExpiredJwt(token)) return;
      var prefix = "GlobalEducation ";
      if (window.mobileApp && typeof window.mobileApp.postMessage === "function") {
        window.__ghrceSessionSent = true;
        fetch("${GHRCE_ATTENDANCE_ENDPOINT}", {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: prefix + token,
            UID: uid,
            Accept: "application/json, text/plain, */*"
          }
        })
          .then(function(res) {
            return res.json()
              .catch(function() { return null; })
              .then(function(data) {
                window.mobileApp.postMessage({
                  detail: {
                    authenticationtoken: token,
                    auth_prefix: prefix,
                    id: uid,
                    fetchStatus: res.status,
                    attendancePayload: res.ok ? data : null
                  }
                });
              });
          })
          .catch(function() {
            window.mobileApp.postMessage({
              detail: {
                authenticationtoken: token,
                auth_prefix: prefix,
                id: uid,
                fetchStatus: 0,
                attendancePayload: null
              }
            });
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
	// Clear any leftover/expired tokens in native storage before launching WebView
	await clearAuthTokens();
	console.debug(
		"[CyberVidya Auth] Starting mobile login flow (cleared prior tokens)",
	);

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
								fetchStatus?: number;
								attendancePayload?: GHRCEAttendanceResponse | null;
						  }
						| undefined;
					const rawToken = detail?.authenticationtoken
						? String(detail.authenticationtoken)
						: "";
					const rawId = detail?.id ? String(detail.id) : "";
					const fetchStatus =
						typeof detail?.fetchStatus === "number"
							? detail.fetchStatus
							: undefined;
					console.debug("[CyberVidya Auth] WebView message received", {
						hasToken: Boolean(rawToken),
						tokenLength: rawToken.length,
						authPrefix: "GlobalEducation",
						hasUid: Boolean(rawId),
						fetchStatus,
					});
					if (!rawToken || !rawId) return;

					void (async () => {
						if (fetchStatus === 401) {
							await clearAuthSession();
							await finish(
								null,
								"Your CyberVidya session has expired (401). Please reconnect.",
							);
							return;
						}
						if (fetchStatus === 403) {
							await clearAuthSession();
							await finish(
								null,
								"CyberVidya blocked the request (403). Please try again.",
							);
							return;
						}

						const saved = await saveAuthSession({
							authenticationtoken: rawToken,
							auth_prefix: detail?.auth_prefix
								? String(detail.auth_prefix)
								: undefined,
							id: rawId,
						});
						if (!saved) {
							console.warn(
								"[CyberVidya Auth] Ignored invalid or expired token from WebView; waiting for fresh post-login token",
							);
							return;
						}

						if (
							fetchStatus !== undefined &&
							fetchStatus >= 200 &&
							fetchStatus < 300 &&
							detail?.attendancePayload
						) {
							try {
								const mapped = mapGHRCEAttendanceToStudentDetails(
									detail.attendancePayload,
								);
								await setCachedAttendance(mapped);
								await clearAuthTokens();
								console.debug(
									"[CyberVidya Auth] Same-origin WebView fetch succeeded; tokens cleared",
									{ status: fetchStatus },
								);
								await finish(saved);
								return;
							} catch (err) {
								console.warn(
									"[CyberVidya Auth] Failed to map WebView attendance payload",
									err,
								);
							}
						}

						console.debug("[CyberVidya Auth] Captured fresh session", {
							present: true,
							length: saved.authenticationtoken.length,
							authPrefix: saved.auth_prefix,
						});
						await finish(saved);
					})();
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
