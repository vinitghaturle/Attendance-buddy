import { InAppBrowser } from "@capgo/capacitor-inappbrowser";
import type { PluginListenerHandle } from "@capacitor/core";
import { GHRCE_BASE_URL } from "../api/client";
import { saveAuthSession } from "../storage/adapter";
import type { GHRCEAuthSession } from "../types/attendance";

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
			try {
				await InAppBrowser.executeScript({
					id: targetId ?? webviewId,
					code: EXTRACT_SESSION_SCRIPT,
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
				});
				webviewId = opened.id;
			} catch {
				await finish(null);
			}
		})();
	});
}
