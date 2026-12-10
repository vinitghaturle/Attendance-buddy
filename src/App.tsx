import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Attendance from "./components/Attendance";
import Footer from "./components/Footer";
import LoginForm from "./components/LoginForm";
import {
	RemoteAnnouncementBanner,
	RemoteBlockScreen,
} from "./components/RemoteGateScreen";
import TermsGate from "./components/TermsGate";
import TnC from "./components/TnC";
import {
	AttendanceDataContext,
	useAttendanceCriteria,
} from "./contexts/AppContext";
import { fetchLiveStats } from "./core/analytics";
import { fetchGHRCEAttendance, isAuthError } from "./core/api/client";
import {
	APP_VERSION,
	DEFAULT_REMOTE_CONFIG,
	fetchRemoteConfig,
	isVersionLower,
	type RemoteConfig,
} from "./core/remoteConfig";
import {
	clearAuthSession,
	getAcceptedTermsVersion,
	getAuthSession,
	getCachedAttendance,
	getCachedTotalInstalls,
	setAcceptedTermsVersion,
	TERMS_VERSION,
} from "./core/storage/adapter";
import type { StudentDetails } from "./types/response";
import { clearAuthCookies } from "./utils/jwt";
import {
	applyTheme,
	getInitialTheme,
	saveTheme,
	type Theme,
} from "./utils/theme";

function App() {
	const [attendanceData, setAttendanceData] = useState<StudentDetails | null>(
		null,
	);
	const [loading, setLoading] = useState<boolean>(false);
	const [authError, setAuthError] = useState<string>("");
	const [isReconnect, setIsReconnect] = useState<boolean>(false);
	const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

	const {
		targetPercentage,
		setTargetPercentage,
		subjectOverrides,
		setSubjectOverride,
		removeSubjectOverride,
		resetAllSubjectOverrides,
		clearAttendanceCriteria,
	} = useAttendanceCriteria();

	const [theme, setTheme] = useState<Theme>(getInitialTheme);

	// Keep the <html> class in sync with state. This does not write to storage.
	useEffect(() => {
		applyTheme(theme);
	}, [theme]);

	const toggleTheme = () => {
		const next: Theme = theme === "dark" ? "light" : "dark";
		setTheme(next);
		saveTheme(next);
	};

	const [isTnCVisible, setIsTnCVisible] = useState<boolean>(false);
	const [termsReady, setTermsReady] = useState<boolean>(false);
	const [termsAccepted, setTermsAccepted] = useState<boolean>(false);
	const [remoteConfig, setRemoteConfig] = useState<RemoteConfig>(
		DEFAULT_REMOTE_CONFIG,
	);
	const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);
	const [totalInstalls, setTotalInstalls] = useState<number | null>(null);
	const fetchInFlightRef = useRef<boolean>(false);

	// Strictly single-fetch: only hits CyberVidya when no local cache exists
	// and the user explicitly triggers login / Load Attendance.
	const loadAttendanceOnce = useCallback(async () => {
		if (fetchInFlightRef.current) return;
		fetchInFlightRef.current = true;
		setLoading(true);
		setAuthError("");
		try {
			const cached = await getCachedAttendance();
			if (cached) {
				setAttendanceData(cached.data);
				setLastSyncedAt(cached.lastSyncedAt);
				setIsReconnect(false);
				return;
			}

			const session = await getAuthSession();
			if (!session) {
				setAuthError(
					"No active CyberVidya session detected. Please click 'Connect CyberVidya', log in with CAPTCHA, and then try again.",
				);
				setAttendanceData(null);
				return;
			}

			const data = await fetchGHRCEAttendance(session);
			// Ensure no auth cookies linger after the single fetch.
			clearAuthCookies();
			const freshCache = await getCachedAttendance();
			setAttendanceData(freshCache?.data ?? data);
			setLastSyncedAt(freshCache?.lastSyncedAt ?? Date.now());
			setIsReconnect(false);
		} catch (err: unknown) {
			if (isAuthError(err)) {
				clearAuthCookies();
				setAttendanceData(null);
				setIsReconnect(err.code === "UNAUTHORIZED");
				setAuthError(err.message);
			} else {
				const message =
					err instanceof Error
						? err.message
						: "Failed to load attendance from CyberVidya.";
				setAuthError(message);
			}
		} finally {
			fetchInFlightRef.current = false;
			setLoading(false);
		}
	}, []);

	// Initial load on app open: read ONLY from local cache, check terms version,
	// and fetch remote kill-switch/version config (fail-open). Never auto-fetch attendance.
	useEffect(() => {
		let active = true;
		(async () => {
			const [cached, acceptedVersion, cachedInstalls] = await Promise.all([
				getCachedAttendance(),
				getAcceptedTermsVersion(),
				getCachedTotalInstalls(),
			]);
			if (!active) return;
			setTermsAccepted(acceptedVersion === TERMS_VERSION);
			setTermsReady(true);
			if (cachedInstalls !== null) {
				setTotalInstalls(cachedInstalls);
			}
			if (cached) {
				setAttendanceData(cached.data);
				setLastSyncedAt(cached.lastSyncedAt);
			}
		})();
		fetchRemoteConfig().then((cfg) => {
			if (active) setRemoteConfig(cfg);
		});
		fetchLiveStats().then((count) => {
			if (active && count !== null) setTotalInstalls(count);
		});
		return () => {
			active = false;
		};
	}, []);

	const handleAcceptTerms = useCallback(async () => {
		await setAcceptedTermsVersion(TERMS_VERSION);
		setTermsAccepted(true);
	}, []);

	const handleLogout = useCallback(async () => {
		await clearAuthSession();
		clearAuthCookies();
		clearAttendanceCriteria();
		setAttendanceData(null);
		setLastSyncedAt(null);
		setAuthError("");
		setIsReconnect(false);
	}, [clearAttendanceCriteria]);

	const contextValue = useMemo(
		() => ({
			attendanceData,
			setAttendanceData,
			targetPercentage,
			setTargetPercentage,
			subjectOverrides,
			setSubjectOverride,
			removeSubjectOverride,
			resetAllSubjectOverrides,
			clearAttendanceCriteria,
		}),
		[
			attendanceData,
			targetPercentage,
			setTargetPercentage,
			subjectOverrides,
			setSubjectOverride,
			removeSubjectOverride,
			resetAllSubjectOverrides,
			clearAttendanceCriteria,
		],
	);

	const isKilled = remoteConfig.killSwitch;
	const isForceUpdate = isVersionLower(
		APP_VERSION,
		remoteConfig.minSupportedVersion,
	);
	const hasSoftUpdate = isVersionLower(APP_VERSION, remoteConfig.latestVersion);

	return (
		<div className="min-h-screen hazri-canvas text-[var(--hazri-ink)] flex flex-col">
			<div className="overflow-hidden bg-[#6EC7FF] dark:bg-[#252152] border-b-[3px] border-[var(--hazri-ink)] w-full">
				<div className="py-2 px-4 text-center text-xs sm:text-sm font-bold text-[#17153B] dark:text-[#FFF3D6]">
					<strong>Attendance Buddy for GHRCE</strong> — Unofficial client-side
					student tool. All data stays locally in your browser.
				</div>
			</div>
			{!isKilled && !isForceUpdate && !bannerDismissed && attendanceData && (
				<RemoteAnnouncementBanner
					config={remoteConfig}
					hasSoftUpdate={hasSoftUpdate}
					onDismiss={() => setBannerDismissed(true)}
				/>
			)}
			<div className="grow flex flex-col justify-center">
				<AttendanceDataContext.Provider value={contextValue}>
					{isKilled ? (
						<RemoteBlockScreen mode="kill" config={remoteConfig} />
					) : isForceUpdate ? (
						<RemoteBlockScreen mode="update" config={remoteConfig} />
					) : !termsReady ? null : !termsAccepted ? (
						<TermsGate onAccept={() => void handleAcceptTerms()} />
					) : isTnCVisible ? (
						<TnC setIsPasswordVisible={setIsTnCVisible} />
					) : !attendanceData ? (
						<LoginForm
							setIsTnCVisible={setIsTnCVisible}
							onRetryConnect={() => void loadAttendanceOnce()}
							loading={loading}
							error={authError}
							isReconnect={isReconnect}
						/>
					) : (
						<Attendance
							lastSyncedAt={lastSyncedAt}
							onLogout={() => void handleLogout()}
						/>
					)}
				</AttendanceDataContext.Provider>
			</div>

			<Footer
				theme={theme}
				onToggleTheme={toggleTheme}
				onOpenTerms={() => setIsTnCVisible(true)}
				totalInstalls={totalInstalls}
			/>
		</div>
	);
}

export default App;
