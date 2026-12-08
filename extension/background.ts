const APP_PAGE = "index.html";

chrome.action.onClicked.addListener(async () => {
	const targetUrl = chrome.runtime.getURL(APP_PAGE);
	const existingTabs = await chrome.tabs.query({ url: targetUrl });

	if (existingTabs.length > 0) {
		const tab = existingTabs[0];
		if (tab.id !== undefined) {
			await chrome.tabs.update(tab.id, { active: true });
			if (tab.windowId !== undefined) {
				await chrome.windows.update(tab.windowId, { focused: true });
			}
			return;
		}
	}

	await chrome.tabs.create({ url: targetUrl });
});
