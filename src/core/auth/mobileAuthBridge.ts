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

export async function openCyberVidyaMobileLogin(): Promise<GHRCEAuthSession | null> {
	const handles: PluginListenerHandle[] = [];
	let settled = false;
	let didClearStaleStorage = false;
	let webviewId: string | undefined;

	const cleanup = async () => {
		for (const handle of handles) {
			try {
				await handle.remove();
			} catch {
				// Ignore listener cleanup errors
			}
		}
	};

	return new Promise<GHRCEAuthSession | null>((resolve) => {
		const finish = async (session: GHRCEAuthSession | null) => {
			if (settled) return;
			settled = true;
			await cleanup();
			try {
				await InAppBrowser.close(webviewId ? { id: webviewId } : undefined);
			} catch {
				// WebView may already be closed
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
			handles.push(
				await InAppBrowser.addListener("browserPageLoaded", (event) => {
					void injectExtractor(event.id);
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
