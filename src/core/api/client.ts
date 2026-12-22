import { Capacitor, CapacitorHttp } from "@capacitor/core";
import axios from "axios";
import type { StudentDetails } from "../../types/response";
import {
	cleanStorageValue,
	clearAuthSession,
	clearAuthTokens,
	getAuthSession,
	isJwtExpired,
	setCachedAttendance,
	stripAuthSchemePrefix,
} from "../storage/adapter";
import type {
	GHRCEAttendanceResponse,
	GHRCEAuthSession,
} from "../types/attendance";

export const GHRCE_BASE_URL = "https://ghrce.cybervidya.net";
export const GHRCE_ATTENDANCE_ENDPOINT = `${GHRCE_BASE_URL}/api/attendance/course/component/student`;
export const GHRCE_REFERER = `${GHRCE_BASE_URL}/attendance/my-attendance`;

export class AuthError extends Error {
	readonly code: "MISSING_TOKEN" | "UNAUTHORIZED";

	constructor(code: "MISSING_TOKEN" | "UNAUTHORIZED", message: string) {
		super(message);
		this.name = "AuthError";
		this.code = code;
	}
}

export function isAuthError(error: unknown): error is AuthError {
	return error instanceof AuthError;
}

export function buildGHRCEHeaders(
	session: GHRCEAuthSession,
	includeReferer = false,
): Record<string, string> {
	const token = stripAuthSchemePrefix(
		cleanStorageValue(session.authenticationtoken),
	);
	const uid = cleanStorageValue(session.id).trim();
	const headers: Record<string, string> = {
		Authorization: `GlobalEducation ${token}`,
		UID: String(uid),
		Accept: "application/json, text/plain, */*",
	};
	if (includeReferer) {
		headers.Referer = GHRCE_REFERER;
	}
	return headers;
}

export function mapGHRCEAttendanceToStudentDetails(
	payload: GHRCEAttendanceResponse,
): StudentDetails {
	const data = payload?.data;
	if (!data || !Array.isArray(data.attendanceCourseComponentInfoList)) {
		throw new Error("Invalid attendance response from CyberVidya.");
	}

	return {
		fullName: data.fullName ?? "",
		registrationNumber: data.registrationNumber ?? "",
		rollNumber: data.rollNumber ?? "",
		sectionName: data.sectionName ?? "",
		branchShortName: data.branchShortName ?? "",
		degreeName: data.degreeName ?? data.degreeBranchSemesterName ?? "",
		semesterName: data.semesterName ?? "",
		academicSessionName: data.academicSessionName ?? "",
		attendanceCourseComponentInfoList:
			data.attendanceCourseComponentInfoList.map((course) => ({
				courseName: course.courseName ?? "",
				courseCode: course.courseCode ?? "",
				courseId: course.courseId,
				attendanceCourseComponentNameInfoList: (
					course.attendanceCourseComponentNameInfoList ?? []
				).map((component) => ({
					courseComponentId: component.courseComponentId,
					numberOfExtraAttendance: component.numberOfExtraAttendance ?? 0,
					componentName: component.componentName ?? "",
					numberOfPeriods: component.numberOfPeriods ?? 0,
					numberOfPresent: component.numberOfPresent ?? 0,
					presentPercentage: component.presentPercentage ?? null,
					presentPercentageWith: String(
						component.presentPercentageWith ??
							(component.presentPercentage != null
								? `${component.presentPercentage}%`
								: "0%"),
					),
					isProjected: false,
				})),
			})),
	};
}

export async function fetchGHRCEAttendance(
	sessionOverride?: GHRCEAuthSession,
): Promise<StudentDetails> {
	const session = sessionOverride ?? (await getAuthSession());
	if (!session) {
		console.debug("[CyberVidya Auth] Attendance fetch aborted: no session", {
			present: false,
			length: 0,
		});
		throw new AuthError(
			"MISSING_TOKEN",
			"No CyberVidya session found. Please log in on CyberVidya first.",
		);
	}

	const cleanToken = stripAuthSchemePrefix(
		cleanStorageValue(session.authenticationtoken),
	);
	const cleanUid = cleanStorageValue(session.id).trim();
	const expiredLocally = isJwtExpired(cleanToken);
	console.debug("[CyberVidya Auth] Fetching attendance", {
		platform: Capacitor.isNativePlatform() ? "native" : "web",
		hasToken: Boolean(cleanToken),
		tokenLength: cleanToken.length,
		authPrefix: "GlobalEducation",
		hasUid: Boolean(cleanUid),
		expiredLocally,
	});

	if (!cleanToken || !cleanUid || expiredLocally) {
		console.warn(
			"[CyberVidya Auth] Session incomplete or expired before request",
			{
				hasToken: Boolean(cleanToken),
				authPrefix: "GlobalEducation",
				hasUid: Boolean(cleanUid),
				reason: !cleanToken
					? "empty_token"
					: !cleanUid
						? "missing_uid"
						: "jwt_expired_locally",
			},
		);
		await clearAuthSession();
		throw new AuthError(
			"UNAUTHORIZED",
			"Your CyberVidya session has expired (401). Please reconnect.",
		);
	}

	try {
		let payload: GHRCEAttendanceResponse;

		if (Capacitor.isNativePlatform()) {
			const response = await CapacitorHttp.get({
				url: GHRCE_ATTENDANCE_ENDPOINT,
				headers: buildGHRCEHeaders(session, true),
			});

			console.debug("[CyberVidya Auth] Attendance API HTTP status", {
				platform: "native",
				status: response.status,
			});

			if (response.status === 401 || response.status === 403) {
				console.warn("[CyberVidya Auth] Attendance API rejected session", {
					status: response.status,
					tokenPresent: Boolean(cleanToken),
					tokenLength: cleanToken.length,
					reason:
						"Server returned 401/403 (stale, revoked, or malformed Authorization/UID header)",
				});
				await clearAuthSession();
				throw new AuthError(
					"UNAUTHORIZED",
					"Your CyberVidya session has expired (401). Please reconnect.",
				);
			}

			if (response.status < 200 || response.status >= 300) {
				throw new Error(
					`CyberVidya returned status ${response.status}. Please try again.`,
				);
			}

			payload =
				typeof response.data === "string"
					? (JSON.parse(response.data) as GHRCEAttendanceResponse)
					: (response.data as GHRCEAttendanceResponse);
		} else {
			const response = await axios.get<GHRCEAttendanceResponse>(
				GHRCE_ATTENDANCE_ENDPOINT,
				{
					headers: buildGHRCEHeaders(session, false),
				},
			);
			console.debug("[CyberVidya Auth] Attendance API HTTP status", {
				platform: "web",
				status: response.status,
			});
			payload = response.data;
		}

		const mapped = mapGHRCEAttendanceToStudentDetails(payload);
		await setCachedAttendance(mapped);
		// Wipe auth tokens immediately after the single fetch so no subsequent
		// network calls can be made without re-authenticating.
		await clearAuthTokens();
		return mapped;
	} catch (err: unknown) {
		if (axios.isAxiosError(err)) {
			const status = err.response?.status;
			console.debug("[CyberVidya Auth] Axios error response", {
				status: status ?? "network_error",
			});
			if (status === 401 || status === 403) {
				console.warn("[CyberVidya Auth] Attendance API rejected session", {
					status,
					tokenPresent: Boolean(cleanToken),
					tokenLength: cleanToken.length,
					reason:
						"Server returned 401/403 (stale, revoked, or malformed Authorization/UID header)",
				});
				await clearAuthSession();
				throw new AuthError(
					"UNAUTHORIZED",
					"Your CyberVidya session has expired (401). Please reconnect.",
				);
			}
		}
		if (err instanceof AuthError) {
			throw err;
		}
		throw new Error(
			"CyberVidya didn't return your attendance data. Please try again in a moment.",
		);
	}
}
