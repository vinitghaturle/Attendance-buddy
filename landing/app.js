(() => {
	/* ---- Live downloads counter ----
     Set WORKER_URL to your deployed Cloudflare Worker, e.g. https://buddy-stats.yourname.workers.dev */
	var WORKER_URL =
		"https://attendance-buddy-stats.minecraft44694469.workers.dev";
	var pill = document.getElementById("count");
	var txt = document.getElementById("countText");
	function show(n) {
		var end = Math.max(0, Math.floor(n));
		pill.classList.add("live");
		var reduce =
			window.matchMedia &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reduce || end < 2) {
			txt.textContent = end.toLocaleString("en-IN") + " Total Downloads";
			return;
		}
		var t0 = null,
			dur = 900;
		function step(ts) {
			if (t0 === null) t0 = ts;
			var p = Math.min(1, (ts - t0) / dur);
			txt.textContent =
				Math.round(end * p).toLocaleString("en-IN") +
				(p === 1 ? " Total Downloads" : "");
			if (p < 1) requestAnimationFrame(step);
		}
		requestAnimationFrame(step);
	}
	if (WORKER_URL.indexOf("YOUR_WORKER_URL") === -1 && window.fetch) {
		var ctl = "AbortController" in window ? new AbortController() : null;
		var timer = setTimeout(() => {
			if (ctl) ctl.abort();
		}, 6000);
		fetch(WORKER_URL.replace(/\/$/, "") + "/stats", {
			method: "GET",
			mode: "cors",
			cache: "no-store",
			signal: ctl ? ctl.signal : undefined,
		})
			.then((r) => {
				if (!r.ok) throw 0;
				return r.json();
			})
			.then((d) => {
				clearTimeout(timer);
				var n = Number(d && d.totalInstalls);
				if (isFinite(n) && n >= 0) show(n);
			})
			.catch(() => {
				clearTimeout(timer); /* keep fallback text */
			});
	}

	/* ---- Keep release download links synced with latest GitHub release ---- */
	if (window.fetch) {
		fetch(
			"https://api.github.com/repos/vinitghaturle/Attendance-buddy/releases/latest",
			{ method: "GET", cache: "no-store" },
		)
			.then((r) => {
				if (!r.ok) throw 0;
				return r.json();
			})
			.then((rel) => {
				var assets = rel && Array.isArray(rel.assets) ? rel.assets : [];
				var apk = assets.find((a) => a && /\.apk$/i.test(a.name));
				var ext = assets.find((a) => a && /\.zip$/i.test(a.name));
				if (apk && apk.browser_download_url) {
					["dlApk", "dlApkStep"].forEach((id) => {
						var el = document.getElementById(id);
						if (el) el.href = apk.browser_download_url;
					});
					var af = document.getElementById("apkFile");
					if (af) af.textContent = apk.name;
				}
				if (ext && ext.browser_download_url) {
					["dlExt", "dlExtStep"].forEach((id) => {
						var el = document.getElementById(id);
						if (el) el.href = ext.browser_download_url;
					});
					var ef = document.getElementById("extFile");
					if (ef) ef.textContent = ext.name;
				}
			})
			.catch(() => {
				/* keep v1.0.0 fallback links */
			});
	}

	/* ---- Install tabs ---- */
	var tabs = [
		document.getElementById("tab-apk"),
		document.getElementById("tab-ext"),
	];
	var panels = [
		document.getElementById("panel-apk"),
		document.getElementById("panel-ext"),
	];
	function pick(i, focus) {
		tabs.forEach((t, j) => {
			t.setAttribute("aria-selected", j === i ? "true" : "false");
			t.tabIndex = j === i ? 0 : -1;
			panels[j].hidden = j !== i;
		});
		if (focus) tabs[i].focus();
	}
	tabs.forEach((t, i) => {
		t.addEventListener("click", () => {
			pick(i);
		});
		t.addEventListener("keydown", (e) => {
			if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
				pick(1 - i, true);
				e.preventDefault();
			}
		});
	});
	/* Laptops land on the extension tab */
	if (!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) pick(1);

	/* ---- Preview: bunk simulator (Operating Systems 29/40) ---- */
	var R = 75,
		BASE_A = 29,
		BASE_H = 40;
	var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
	var sim = [0, 0, 0];
	var names = ["Unmarked", "Present", "Absent"];
	var days = ["Mon", "Tue", "Wed"];
	function render() {
		var a = BASE_A,
			h = BASE_H;
		sim.forEach((s) => {
			if (s === 1) {
				a++;
				h++;
			} else if (s === 2) {
				h++;
			}
		});
		var pct = (a / h) * 100,
			safe = a * 100 >= R * h;
		var spare = Math.floor((a * 100 - R * h) / R);
		var need = Math.ceil((R * h - a * 100) / (100 - R));
		document.getElementById("osPct").textContent = Math.round(pct) + "%";
		document.getElementById("osAtt").textContent = a;
		document.getElementById("osHeld").textContent = h;
		var f = document.getElementById("osFill");
		f.style.width = pct.toFixed(1) + "%";
		f.style.backgroundColor = safe ? "var(--mint)" : "var(--tomato)";
		var say = document.getElementById("osSay");
		say.style.backgroundColor = safe ? "var(--mint)" : "var(--tomato)";
		if (safe && spare <= 0)
			say.innerHTML =
				"<b>Chill zone:</b> right on the flag. Don’t skip a single class.";
		else if (safe)
			say.innerHTML =
				"<b>Chill zone:</b> you can skip " +
				spare +
				" more class" +
				(spare === 1 ? "" : "es") +
				" and stay at 75%.";
		else
			say.innerHTML =
				"<b>Danger zone:</b> attend the next " +
				need +
				" class" +
				(need === 1 ? "" : "es") +
				" in a row to climb back over the flag.";
		chips.forEach((c, i) => {
			c.className =
				"chip" + (sim[i] === 1 ? " present" : sim[i] === 2 ? " absent" : "");
			c.innerHTML = days[i] + "<small>" + names[sim[i]] + "</small>";
			c.setAttribute(
				"aria-label",
				days[i] + " lecture: " + names[sim[i]] + ". Tap to change.",
			);
		});
	}
	chips.forEach((c, i) => {
		c.addEventListener("click", () => {
			sim[i] = (sim[i] + 1) % 3;
			render();
		});
	});
	render();
})();
