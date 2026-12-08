import Cookies from "js-cookie";
import { useCallback, useEffect, useMemo, useState } from "react";
import Attendance from "./components/Attendance";
import Footer from "./components/Footer";
import LoginForm from "./components/LoginForm";
import TnC from "./components/TnC";
import {
	AttendanceDataContext,
	useAttendanceCriteria,
} from "./contexts/AppContext";
import { fetchGHRCEAttendance, isAuthError } from "./core/api/client";
import {
	clearAuthSession,
	getAuthSession,
	getCachedAttendance,
} from "./core/storage/adapter";
import {
	COOKIE_EXPIRY,
	STUDENT_ID_COOKIE_NAME,
} from "./types/constants";
import type { StudentDetails } from "./types/response";
import { clearAuthCookies, setAuthCookie } from "./utils/jwt";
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

	const syncSessionAndFetch = useCallback(async (showMissingError: boolean) => {
		setLoading(true);
		setAuthError("");
		try {
			const session = await getAuthSession();
			if (!session) {
				if (showMissingError) {
					setAuthError(
						"No active CyberVidya session detected. Please click 'Connect CyberVidya', log in with CAPTCHA, and then try again.",
					);
				}
				setAttendanceData(null);
				return;
			}

			// Keep cookies synced for secondary views (Daywise, Projections, HolidayPlanner)
			setAuthCookie(session.authenticationtoken);
			Cookies.set(STUDENT_ID_COOKIE_NAME, session.id, {
				expires: COOKIE_EXPIRY,
			});

			const data = await fetchGHRCEAttendance(session);
			setAttendanceData(data);
			setLastSyncedAt(Date.now());
			setIsReconnect(false);
		} catch (err: unknown) {
			if (isAuthError(err)) {
				clearAuthCookies();
				setAttendanceData(null);
				setIsReconnect(err.code === "UNAUTHORIZED");
				if (err.code === "UNAUTHORIZED" || showMissingError) {
					setAuthError(err.message);
				}
			} else {
				const message =
					err instanceof Error
						? err.message
						: "Failed to load attendance from CyberVidya.";
				setAuthError(message);
			}
		} finally {
			setLoading(false);
		}
	}, []);

	// Initial load on dashboard open (no background polling)
	useEffect(() => {
		let active = true;
		(async () => {
			const cached = await getCachedAttendance();
			if (active && cached) {
				setAttendanceData(cached.data);
				setLastSyncedAt(cached.lastSyncedAt);
			}
			if (active) {
				await syncSessionAndFetch(false);
			}
		})();
		return () => {
			active = false;
		};
	}, [syncSessionAndFetch]);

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

	return (
		<div className="min-h-screen bg-gray-100 text-black dark:bg-gray-950 dark:text-gray-100 flex flex-col">
			<div className="overflow-hidden bg-blue-50 dark:bg-blue-950/60 border-b border-blue-200 dark:border-blue-900 w-full">
				<div className="py-2 px-4 text-center text-xs sm:text-sm font-medium text-blue-800 dark:text-blue-200">
					<strong>Attendance Buddy for GHRCE</strong> — Unofficial client-side
					student tool. All data stays locally in your browser.
				</div>
			</div>
			<div className="grow flex flex-col justify-center">
				<AttendanceDataContext.Provider value={contextValue}>
					{!attendanceData ? (
						isTnCVisible ? (
							<TnC setIsPasswordVisible={setIsTnCVisible} />
						) : (
							<LoginForm
								setIsTnCVisible={setIsTnCVisible}
								onRetryConnect={() => void syncSessionAndFetch(true)}
								loading={loading}
								error={authError}
								isReconnect={isReconnect}
							/>
						)
					) : (
						<Attendance
							onRefresh={() => void syncSessionAndFetch(true)}
							refreshing={loading}
							lastSyncedAt={lastSyncedAt}
							onLogout={() => void handleLogout()}
						/>
					)}
				</AttendanceDataContext.Provider>
			</div>

			<Footer theme={theme} onToggleTheme={toggleTheme} />
		</div>
	);
}

export default App;
