import { AlertTriangle, CheckCircle } from "lucide-react";
import { memo } from "react";
import { useAppContext } from "../../contexts/AppContext";
import type { CourseAttendanceInfo } from "../../types/response";
import {
	calculateAttendanceProjection,
	meetsAttendanceTarget,
	resolveSubjectTarget,
	toCount,
} from "../../utils/attendanceMath";
import type { SelectedComponentType } from "../Attendance";

interface CourseCardProps {
	onViewDaywiseAttendance: (
		course: SelectedComponentType["course"],
		component: SelectedComponentType["component"],
	) => void;
	course: CourseAttendanceInfo;
}

function CourseCard({ onViewDaywiseAttendance, course }: CourseCardProps) {
	const { targetPercentage, subjectOverrides } = useAppContext();
	const isCustom = Object.hasOwn(subjectOverrides, course.courseCode);
	const resolvedTarget = resolveSubjectTarget(
		course.courseCode,
		subjectOverrides,
		targetPercentage,
	);

	return (
		<div className="hazri-card p-5 sm:p-6 style-fade-in">
			<div className="flex items-start justify-between gap-2 mb-1.5">
				<h3 className="flex-1 min-w-0 text-base sm:text-lg font-extrabold leading-snug text-[var(--hazri-ink)]">
					{course.courseName}
				</h3>
				<span
					className={`inline-flex items-center px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider tabular-nums shrink-0 whitespace-nowrap rounded-lg border-2 border-[#17153B] text-[#17153B] ${
						isCustom ? "bg-[#FFC93C]" : "bg-[#C9BBFF]"
					}`}
					title={
						isCustom
							? `Custom target criteria applied (${resolvedTarget}%)`
							: `Following global target criteria (${resolvedTarget}%)`
					}
				>
					TARGET: {resolvedTarget}%
				</span>
			</div>
			<div className="mb-4">
				<span className="inline-block rounded-lg border-2 border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)] px-2 py-0.5 text-xs font-extrabold tracking-wider text-[var(--hazri-ink)]">
					{course.courseCode}
				</span>
			</div>
			<div className="space-y-5">
				{course.attendanceCourseComponentNameInfoList.map((component) => {
					const present =
						toCount(component.numberOfPresent) +
						toCount(component.numberOfExtraAttendance);
					const total = toCount(component.numberOfPeriods);
					const percent = total > 0 ? (present / total) * 100 : 0;
					const isTargetMet = meetsAttendanceTarget(
						present,
						total,
						resolvedTarget,
					);
					const projection = calculateAttendanceProjection(
						present,
						total,
						resolvedTarget,
					);
					const statusColor = isTargetMet ? "#43E0A8" : "#FF5B3A";

					return (
						<div
							key={`${component.courseComponentId}-${component.componentName}`}
							className="border-t-[3px] border-dashed border-[var(--hazri-ink)]/25 pt-4 space-y-3"
						>
							<div className="flex items-center justify-between gap-3">
								<div className="flex items-center gap-2.5 min-w-0">
									<div aria-hidden="true" className="shrink-0">
										{isTargetMet ? (
											<svg
												aria-hidden="true"
												width="36"
												height="36"
												viewBox="0 0 56 56"
											>
												<circle
													cx="28"
													cy="30"
													r="23"
													fill="#43E0A8"
													stroke="#17153B"
													strokeWidth="3.5"
												/>
												<circle cx="20" cy="26" r="3.2" fill="#17153B" />
												<circle cx="36" cy="26" r="3.2" fill="#17153B" />
												<path
													d="M17 35 Q28 47 39 35"
													fill="none"
													stroke="#17153B"
													strokeWidth="3.5"
													strokeLinecap="round"
												/>
											</svg>
										) : (
											<svg
												aria-hidden="true"
												width="36"
												height="36"
												viewBox="0 0 56 56"
											>
												<circle
													cx="28"
													cy="30"
													r="23"
													fill="#FF5B3A"
													stroke="#17153B"
													strokeWidth="3.5"
												/>
												<circle cx="20" cy="26" r="3.2" fill="#17153B" />
												<circle cx="36" cy="26" r="3.2" fill="#17153B" />
												<path
													d="M19 43 Q28 33 37 43"
													fill="none"
													stroke="#17153B"
													strokeWidth="3.5"
													strokeLinecap="round"
												/>
												<path
													d="M48 3 Q54 12 48 16 Q42 12 48 3Z"
													fill="#6EC7FF"
													stroke="#17153B"
													strokeWidth="2.5"
													strokeLinejoin="round"
												/>
											</svg>
										)}
									</div>
									<span className="text-sm font-extrabold text-[var(--hazri-ink)] truncate">
										{component.componentName}
									</span>
								</div>
								<span className="text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight text-[var(--hazri-ink)] shrink-0">
									{`${percent.toFixed(1)}%${component.isProjected ? " *" : ""}`}
								</span>
							</div>

							{/* Striped progress bar with dashed cutoff flag */}
							<div className="relative pt-5">
								<div
									style={{
										left: `calc(3px + (100% - 6px) * ${Math.min(Math.max(resolvedTarget, 0), 100) / 100})`,
									}}
									className="absolute top-0 -translate-x-1/2 rounded-md bg-[#17153B] dark:bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-[#FFF3D6] dark:text-[#17153B] tabular-nums"
								>
									{resolvedTarget}%
								</div>
								<div className="relative h-6">
									<div className="h-full w-full overflow-hidden rounded-full border-[3px] border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)]">
										<div
											style={{
												width: `${Math.min(Math.max(percent, 0), 100)}%`,
												backgroundColor: statusColor,
											}}
											className="hazri-bar-fill h-full border-r-[3px] border-[var(--hazri-ink)] transition-all duration-500"
										/>
									</div>
									<div
										aria-hidden="true"
										style={{
											left: `calc(3px + (100% - 6px) * ${Math.min(Math.max(resolvedTarget, 0), 100) / 100})`,
										}}
										className="pointer-events-none absolute -top-1.5 -bottom-1.5 w-0 -ml-[1.5px] border-l-[3px] border-dashed border-[var(--hazri-ink)]"
									/>
								</div>
							</div>

							<div className="text-sm font-medium text-[var(--hazri-muted)] tabular-nums">
								<strong className="text-base font-extrabold text-[var(--hazri-ink)]">
									{present}
								</strong>{" "}
								of{" "}
								<strong className="text-base font-extrabold text-[var(--hazri-ink)]">
									{total}
								</strong>{" "}
								classes attended
								{component.isProjected && (
									<span className="ml-1.5 text-xs font-bold">(Projected)</span>
								)}
							</div>

							<div
								style={{ backgroundColor: statusColor }}
								className="flex items-center gap-2 rounded-2xl border-[3px] border-[var(--hazri-ink)] px-3 py-2 text-xs sm:text-sm font-bold text-[#17153B]"
							>
								{projection.status === "safe" ? (
									<CheckCircle className="h-4 w-4 shrink-0 stroke-[2.5]" />
								) : (
									<AlertTriangle className="h-4 w-4 shrink-0 stroke-[2.5]" />
								)}
								<span>{projection.message}</span>
							</div>

							<div className="pt-1">
								<button
									type="button"
									onClick={() => onViewDaywiseAttendance(course, component)}
									className="hazri-btn py-2 px-3.5 text-xs font-extrabold flex items-center gap-1.5 bg-[var(--hazri-surface-soft)] text-[var(--hazri-ink)]"
								>
									See Daywise Attendance
								</button>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}

export default memo(CourseCard);
