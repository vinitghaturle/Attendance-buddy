import { LogOut, User } from "lucide-react";
import { useAppContext } from "../../contexts/AppContext";

interface ProfileProps {
	lastSyncedAt: number | null;
	onLogout: () => void;
}

export default function Profile({ lastSyncedAt, onLogout }: ProfileProps) {
	const { attendanceData } = useAppContext();

	function handleLogout(): void {
		onLogout();
	}

	if (!attendanceData) return null;

	const initials = (attendanceData.fullName || "")
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() ?? "")
		.join("");

	return (
		<div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between">
			<div className="flex items-start sm:items-center gap-4">
				<div
					aria-hidden="true"
					className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[3px] border-[var(--hazri-ink)] bg-[#FFC93C] text-2xl font-extrabold text-[#17153B] shadow-[3px_3px_0_var(--hazri-shadow)]"
				>
					{initials || <User className="h-8 w-8 stroke-[2.5]" />}
				</div>
				<div className="flex flex-col min-w-0">
					<span className="font-hand text-2xl font-bold leading-none text-[var(--hazri-brick)]">
						student register
					</span>
					<h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--hazri-ink)] mb-2">
						{attendanceData.fullName}
					</h1>
					<div className="flex flex-wrap items-center gap-2">
						<span className="inline-flex items-center px-2.5 py-0.5 text-xs font-extrabold bg-[#43E0A8] text-[#17153B] border-2 border-[#17153B] rounded-lg">
							{attendanceData.registrationNumber}
							{attendanceData.rollNumber
								? ` (Roll ${attendanceData.rollNumber})`
								: ""}
						</span>
						<span className="inline-flex items-center px-2.5 py-0.5 text-xs font-extrabold bg-[#6EC7FF] text-[#17153B] border-2 border-[#17153B] rounded-lg">
							{attendanceData.branchShortName} · Sec{" "}
							{attendanceData.sectionName}
						</span>
						<span className="inline-flex items-center px-2.5 py-0.5 text-xs font-extrabold bg-[#FFC93C] text-[#17153B] border-2 border-[#17153B] rounded-lg">
							{attendanceData.degreeName
								? `${attendanceData.degreeName} · `
								: ""}
							{attendanceData.semesterName}
							{attendanceData.academicSessionName
								? ` (${attendanceData.academicSessionName})`
								: ""}
						</span>
					</div>
					{lastSyncedAt && (
						<p className="text-xs font-semibold text-[var(--hazri-muted)] mt-1.5">
							Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}
						</p>
					)}
				</div>
			</div>
			<div className="flex flex-col items-start lg:items-end gap-1.5 self-start lg:self-center">
				<button
					type="button"
					onClick={handleLogout}
					className="hazri-btn py-2.5 px-4 text-xs sm:text-sm font-extrabold flex items-center gap-2 text-[#17153B] bg-[#FFC93C]"
				>
					<LogOut className="h-4 w-4 shrink-0 stroke-[2.5]" />
					<span>Log Out</span>
				</button>
				<p className="text-[11px] font-semibold text-[var(--hazri-muted)]">
					To refresh attendance, click Log Out and reconnect.
				</p>
			</div>
		</div>
	);
}
