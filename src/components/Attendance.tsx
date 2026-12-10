import Cookies from "js-cookie";
import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAppContext } from "../contexts/AppContext";
import { AUTH_COOKIE_NAME, STUDENT_ID_COOKIE_NAME } from "../types/constants";
import type {
	AttendanceComponentInfo,
	CourseAttendanceInfo,
} from "../types/response";
import CourseCard from "./Attendance/CourseCard";
import Profile from "./Attendance/Profile";
import DaywiseReport from "./Daywise";
import OverallAtt from "./OverallAtt";
import TodayCheckup from "./TodayCheckup";

export interface SelectedComponentType {
	course: CourseAttendanceInfo;
	component: AttendanceComponentInfo;
}

interface AttendanceProps {
	lastSyncedAt: number | null;
	onLogout: () => void;
}

function Attendance({ lastSyncedAt, onLogout }: AttendanceProps) {
	const { attendanceData } = useAppContext();
	const [studentId, setStudentId] = useState<number | null>(() => {
		const cookieStudentId = (Cookies.get(STUDENT_ID_COOKIE_NAME) || "")
			.replace(/^"|"$/g, "")
			.trim();
		const parsed = Number(cookieStudentId);
		return parsed && !Number.isNaN(parsed) && parsed > 0 ? parsed : null;
	});

	useEffect(() => {
		if (attendanceData === null) {
			setStudentId(null);
		}
	}, [attendanceData]);

	const [selectedComponent, setSelectedComponent] =
		useState<SelectedComponentType | null>(null);
	const [isDaywiseModalOpen, setIsDaywiseModalOpen] = useState(false);

	const handleViewDaywiseAttendance = useCallback(
		(
			course: SelectedComponentType["course"],
			component: SelectedComponentType["component"],
		) => {
			setSelectedComponent({ course, component });
			setIsDaywiseModalOpen(true);
		},
		[],
	);

	useEffect(() => {
		if (isDaywiseModalOpen) {
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "auto";
		}
	}, [isDaywiseModalOpen]);

	useEffect(() => {
		//  Scroll to the top after login
		window.scrollTo({ top: 0, behavior: "instant" });
	}, []);

	if (!attendanceData) return null;

	return (
		<div className="relative isolate flex grow flex-col">
			<div className="container mx-auto grow px-4 pt-8 pb-32">
				<div className="hazri-card p-5 sm:p-6 mb-8 style-fade-in">
					<div className="flex flex-col  gap-4">
						<Profile lastSyncedAt={lastSyncedAt} onLogout={onLogout} />
					</div>
				</div>
				<div>
					<TodayCheckup studentId={studentId} />
					<OverallAtt />
				</div>

				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{attendanceData.attendanceCourseComponentInfoList.map(
						(course, index) => (
							<CourseCard
								key={`${course.courseCode}-${course.courseId}-${index}`}
								onViewDaywiseAttendance={handleViewDaywiseAttendance}
								course={course}
							/>
						),
					)}
				</div>

				{/*  Modal to Show Daywise Attendance */}
				{isDaywiseModalOpen && selectedComponent && (
					<div className="fixed inset-0 bg-black/50 backdrop-blur-[3px] flex items-center justify-center z-50 px-4">
						<div className="relative hazri-card p-5 sm:p-6 max-w-3xl w-full">
							<div className="flex justify-between items-center gap-4 mb-4">
								<h2 className="text-lg sm:text-xl font-extrabold text-[var(--hazri-ink)]">
									Daywise Attendance for{" "}
									<span className="hazri-hl">
										{selectedComponent.course.courseName} -{" "}
										{selectedComponent.component.componentName}
									</span>
								</h2>

								<button
									type="button"
									aria-label="Close daywise attendance"
									className="hazri-btn bg-[#FF5B3A] text-[#17153B] p-1.5 rounded-xl shrink-0"
									onClick={() => setIsDaywiseModalOpen(false)}
								>
									<X className="h-5 w-5 stroke-[2.5]" />
								</button>
							</div>

							{studentId ? (
								<DaywiseReport
									token={Cookies.get(AUTH_COOKIE_NAME) || ""}
									payload={{
										courseCompId: selectedComponent.component.courseComponentId,
										courseId: selectedComponent.course.courseId,
										sessionId: null,
										studentId,
									}}
								/>
							) : (
								<p className="text-gray-500 dark:text-gray-400 text-sm">
									Loading student attendance data...
								</p>
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default Attendance;
