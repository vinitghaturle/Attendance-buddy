export const GHRCE_BASE_URL = "https://ghrce.cybervidya.net";
export const LIVE_URL = GHRCE_BASE_URL;
export const BASE_URL = GHRCE_BASE_URL;

export function getBaseUrl(): string {
	return GHRCE_BASE_URL;
}

export const AUTH_COOKIE_NAME = "auth_token";
export const COOKIE_EXPIRY = 7; // Days
export const STUDENT_ID_COOKIE_NAME = "studentId";
export const TARGET_PERCENTAGE = 75;

// College non-working days in local YYYY-MM-DD format. The ERP timetable can
// still list classes on these dates, so schedule-based features must explicitly
// ignore them.
export const NON_WORKING_DAYS: readonly string[] = [];
