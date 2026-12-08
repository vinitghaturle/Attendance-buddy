export interface GHRCEComponentDetail {
	componentName: "THEORY" | "PRACTICAL" | string;
	courseVariant: string;
	numberOfPeriods: number;
	numberOfPresent: number;
	presentPercentage: number;
	presentPercentageWith: string | number;
	courseComponentId: number;
	courseRegisterDate: string;
	courseAttendanceDate: string | null;
	strCourseRegisterDate: string | null;
	attendanceAdjusted: number | null;
	numberOfExtraAttendance: number;
}

export interface GHRCECourseItem {
	courseName: string;
	courseId: number;
	courseCode: string;
	attendanceCourseComponentNameInfoList: GHRCEComponentDetail[];
}

export interface GHRCEStudentAttendanceData {
	fullName: string;
	firstName?: string;
	middleName?: string;
	lastName?: string;
	registrationNumber: string;
	rollNumber: string;
	sectionName: string;
	branchShortName: string;
	degreeName?: string;
	semesterName: string;
	admissionBatchName?: string;
	academicSessionName: string;
	degreeBranchSemesterName?: string;
	totalComponent?: number;
	attendanceCourseComponentInfoList: GHRCECourseItem[];
}

export interface GHRCEAttendanceResponse {
	success?: boolean;
	data: GHRCEStudentAttendanceData;
	timeStamp?: string;
	message?: string;
	version?: string;
	reload?: boolean;
}

export interface GHRCEAuthSession {
	authenticationtoken: string;
	auth_prefix: string;
	id: string;
}
