import { Settings, Sliders } from "lucide-react";
import { type CSSProperties, memo, useCallback, useState } from "react";
import { useAppContext } from "../contexts/AppContext";
import {
	MAX_TARGET_PERCENTAGE,
	MIN_TARGET_PERCENTAGE,
	meetsAttendanceTarget,
	sliderProgressPercent,
	toCount,
} from "../utils/attendanceMath";
import CustomizeSubjectsModal from "./Attendance/CustomizeSubjectsModal";

const OverallAtt = memo(function OverallAtt() {
	const {
		attendanceData,
		targetPercentage,
		setTargetPercentage,
		subjectOverrides,
	} = useAppContext();
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

	const handleCloseCustomize = useCallback(() => {
		setIsCustomizeOpen(false);
	}, []);

	if (!attendanceData) return null;

	const activeOverrideCount = Object.keys(subjectOverrides).length;

	let totalClasses = 0;
	let presentClasses = 0;

	// Every component counts: a course can have separate theory and lab rows,
	// and the overall bar used to silently ignore everything after the first.
	for (const course of attendanceData.attendanceCourseComponentInfoList ?? []) {
		const components = course.attendanceCourseComponentNameInfoList;
		if (!Array.isArray(components)) continue;

		for (const component of components) {
			if (!component) continue;
			totalClasses += toCount(component.numberOfPeriods);
			presentClasses +=
				toCount(component.numberOfExtraAttendance) +
				toCount(component.numberOfPresent);
		}
	}

	const isTargetMet = meetsAttendanceTarget(
		presentClasses,
		totalClasses,
		targetPercentage,
	);
	const rawPercentage =
		totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;
	const percentage = totalClasses > 0 ? Number(rawPercentage.toFixed(1)) : 0;

	const barColor = !isTargetMet
		? "#FF5B3A"
		: rawPercentage >= 80
			? "#43E0A8"
			: "#FFC93C";

	const toggleCriteria = () => {
		setTargetPercentage(targetPercentage === 75 ? 60 : 75);
	};

	const isPresetActive = targetPercentage === 75 || targetPercentage === 60;
	const hasCustomSettings = !isPresetActive || activeOverrideCount > 0;

	return (
		<div className="hazri-card p-5 sm:p-6 mb-8 style-fade-in m-auto">
			<div className="flex flex-wrap items-center justify-between gap-4 mb-4">
				<div>
					<span className="font-hand text-2xl font-bold leading-none text-[var(--hazri-brick)]">
						here's where you stand
					</span>
					<h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--hazri-ink)]">
						<span className="hazri-hl">Overall</span> Attendance
					</h1>
					<p className="text-xs sm:text-sm text-[var(--hazri-muted)] font-semibold mt-1">
						Target Criteria:{" "}
						<span
							className={`font-extrabold tabular-nums ${
								isTargetMet
									? "text-[#118A5E] dark:text-[#43E0A8]"
									: "text-[#C23A1E] dark:text-[#FF8B73]"
							}`}
						>
							{targetPercentage}%
						</span>
						{isTargetMet ? " (Chill zone ✓)" : " (Below target)"}
						{activeOverrideCount > 0 && (
							<span className="text-[#A66300] dark:text-[#FFC93C] font-bold">
								{" "}
								· {activeOverrideCount} custom
							</span>
						)}
					</p>
				</div>

				{/* Criteria Toggle (75% <-> 60%) + Collapsible Settings Button */}
				<div className="flex items-center gap-2.5 self-start sm:self-center">
					<span className="text-xs font-extrabold text-[var(--hazri-ink)]">
						Criteria:
					</span>
					<button
						type="button"
						onClick={toggleCriteria}
						role="switch"
						aria-checked={targetPercentage === 60}
						aria-label={`Toggle attendance criteria (currently ${targetPercentage}%)`}
						title={`Click to switch criteria to ${targetPercentage === 75 ? "60%" : "75%"}`}
						className="relative inline-flex items-center bg-[var(--hazri-surface-soft)] p-1 rounded-2xl border-[3px] border-[var(--hazri-ink)] shadow-[3px_3px_0_var(--hazri-shadow)] select-none cursor-pointer focus:outline-none transition-transform active:translate-x-[2px] active:translate-y-[2px]"
					>
						{/* Sliding animated indicator */}
						<div
							className={`absolute top-1 bottom-1 left-1 w-12 sm:w-14 bg-[#17153B] dark:bg-[#FFC93C] rounded-xl transition-all duration-300 ease-in-out pointer-events-none ${
								targetPercentage === 60 ? "translate-x-full" : "translate-x-0"
							} ${isPresetActive ? "opacity-100" : "opacity-0"}`}
						/>

						<span
							className={`relative z-10 w-12 sm:w-14 py-1 text-xs font-extrabold text-center transition-colors duration-200 pointer-events-none ${
								targetPercentage === 75
									? "text-white dark:text-[#17153B]"
									: "text-[var(--hazri-muted)]"
							}`}
						>
							75%
						</span>
						<span
							className={`relative z-10 w-12 sm:w-14 py-1 text-xs font-extrabold text-center transition-colors duration-200 pointer-events-none ${
								targetPercentage === 60
									? "text-white dark:text-[#17153B]"
									: "text-[var(--hazri-muted)]"
							}`}
						>
							60%
						</span>
					</button>

					<button
						type="button"
						onClick={() => setIsSettingsOpen((prev) => !prev)}
						aria-expanded={isSettingsOpen}
						aria-controls="criteria-settings-panel"
						aria-label="Toggle custom target percentage settings"
						title="Custom target percentage & per-subject settings"
						className={`hazri-btn relative inline-flex items-center justify-center p-2.5 rounded-xl ${
							isSettingsOpen
								? "bg-[#C9BBFF] text-[#17153B]"
								: "bg-[var(--hazri-surface-soft)] text-[var(--hazri-ink)]"
						}`}
					>
						<Settings className="w-4 h-4 stroke-[2.5]" />
						{hasCustomSettings && !isSettingsOpen && (
							<span
								aria-hidden="true"
								className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#FFC93C] border-2 border-[#17153B]"
							/>
						)}
					</button>
				</div>
			</div>

			{isSettingsOpen && (
				<div
					id="criteria-settings-panel"
					className="mb-5 p-4 rounded-2xl border-[3px] border-[var(--hazri-ink)] bg-[#C9BBFF] dark:bg-[#252152] flex flex-col sm:flex-row sm:items-center gap-4 style-fade-opacity"
				>
					<div className="flex-1 min-w-0">
						<div className="flex items-center justify-between gap-2 mb-2">
							<label
								htmlFor="global-criteria-slider"
								className="text-xs font-extrabold text-[#17153B] dark:text-[#FFF3D6]"
							>
								Custom Target ({MIN_TARGET_PERCENTAGE}%–{MAX_TARGET_PERCENTAGE}
								%)
							</label>
							<span className="text-sm font-extrabold tabular-nums px-2 py-0.5 rounded-lg bg-[#FFC93C] text-[#17153B] border-2 border-[#17153B]">
								{targetPercentage}%
							</span>
						</div>
						<input
							id="global-criteria-slider"
							type="range"
							min={MIN_TARGET_PERCENTAGE}
							max={MAX_TARGET_PERCENTAGE}
							step={1}
							value={targetPercentage}
							onChange={(e) => setTargetPercentage(Number(e.target.value))}
							aria-label="Global attendance target percentage"
							style={
								{
									"--slider-progress": `${sliderProgressPercent(targetPercentage)}%`,
								} as CSSProperties
							}
							className="criteria-slider w-full"
						/>
						<div className="flex justify-between text-[11px] font-extrabold tabular-nums text-[#17153B]/80 dark:text-[#B8B2D8] mt-1.5">
							<span>{MIN_TARGET_PERCENTAGE}%</span>
							<span>{MAX_TARGET_PERCENTAGE}%</span>
						</div>
					</div>

					<button
						type="button"
						onClick={() => setIsCustomizeOpen(true)}
						className="hazri-btn shrink-0 py-2.5 px-4 text-xs font-extrabold flex items-center justify-center gap-2 bg-[#FFC93C] text-[#17153B] select-none"
					>
						<Sliders className="w-4 h-4 shrink-0 stroke-[2.5]" />
						<span>Customize Subjects</span>
						{activeOverrideCount > 0 && (
							<span className="inline-flex items-center justify-center min-w-5 px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums rounded-full bg-[#17153B] text-[#FFF3D6]">
								{activeOverrideCount}
							</span>
						)}
					</button>
				</div>
			)}

			<CustomizeSubjectsModal
				isOpen={isCustomizeOpen}
				onClose={handleCloseCustomize}
			/>

			<div className="relative pt-6">
				<div
					style={{
						left: `calc(3px + (100% - 6px) * ${Math.min(Math.max(targetPercentage, 0), 100) / 100})`,
					}}
					className="absolute top-0 -translate-x-1/2 rounded-lg bg-[#17153B] dark:bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-extrabold leading-none text-[#FFF3D6] dark:text-[#17153B] tabular-nums"
				>
					{targetPercentage}%
				</div>
				<div className="relative h-10 sm:h-12">
					<div className="h-full w-full overflow-hidden rounded-full border-[3px] border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)]">
						<div
							style={{
								width: `${Math.min(Math.max(percentage, 0), 100)}%`,
								backgroundColor: barColor,
							}}
							className="hazri-bar-fill flex h-full items-center justify-end border-r-[3px] border-[var(--hazri-ink)] pr-3 transition-all duration-500"
						>
							<span className="text-sm sm:text-lg font-extrabold text-[#17153B] tabular-nums drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
								{percentage}%
							</span>
						</div>
					</div>
					<div
						aria-hidden="true"
						style={{
							left: `calc(3px + (100% - 6px) * ${Math.min(Math.max(targetPercentage, 0), 100) / 100})`,
						}}
						className="pointer-events-none absolute -top-2 -bottom-2 w-0 -ml-[1.5px] border-l-[3px] border-dashed border-[var(--hazri-ink)]"
					/>
				</div>
				<div className="mt-2 flex items-center justify-between text-xs font-bold text-[var(--hazri-muted)] tabular-nums">
					<span>
						<strong className="text-sm font-extrabold text-[var(--hazri-ink)]">
							{presentClasses}
						</strong>{" "}
						of{" "}
						<strong className="text-sm font-extrabold text-[var(--hazri-ink)]">
							{totalClasses}
						</strong>{" "}
						classes attended
					</span>
					<span className="font-extrabold text-[var(--hazri-ink)]">
						{percentage}%
					</span>
				</div>
			</div>
		</div>
	);
});

export default OverallAtt;
