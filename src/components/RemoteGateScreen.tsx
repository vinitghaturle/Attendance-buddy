import {
	AlertTriangle,
	Download,
	ExternalLink,
	PauseCircle,
	X,
} from "lucide-react";
import { APP_VERSION, type RemoteConfig } from "../core/remoteConfig";

function openExternalUrl(url: string): void {
	if (
		typeof chrome !== "undefined" &&
		typeof chrome.tabs !== "undefined" &&
		typeof chrome.tabs.create === "function"
	) {
		chrome.tabs.create({ url });
		return;
	}
	window.open(url, "_blank", "noopener,noreferrer");
}

interface RemoteBlockScreenProps {
	mode: "kill" | "update";
	config: RemoteConfig;
}

export function RemoteBlockScreen({ mode, config }: RemoteBlockScreenProps) {
	const isKill = mode === "kill";

	return (
		<div className="flex w-full flex-1 flex-col items-center justify-center px-4 py-12">
			<div className="hazri-card w-full max-w-md p-7 sm:p-8 text-center space-y-5">
				<div
					className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[var(--hazri-ink)] ${
						isKill ? "bg-[#FF5B3A]" : "bg-[#FFC93C]"
					} text-[#17153B] shadow-[4px_4px_0_var(--hazri-shadow)]`}
				>
					{isKill ? (
						<PauseCircle className="h-8 w-8 stroke-[2.5]" />
					) : (
						<Download className="h-8 w-8 stroke-[2.5]" />
					)}
				</div>

				<div className="space-y-2">
					<h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--hazri-ink)]">
						{isKill ? "Service Paused" : "Mandatory Update Required"}
					</h1>
					<p className="text-sm sm:text-base font-medium text-[var(--hazri-muted)] leading-relaxed">
						{isKill
							? config.killMessage
							: "This version of Attendance Buddy is no longer supported. Please update to continue."}
					</p>
				</div>

				{!isKill && (
					<div className="flex items-center justify-center gap-3 text-xs font-extrabold">
						<span className="px-2.5 py-1 rounded-lg border-2 border-[#17153B] bg-[#FF5B3A] text-[#17153B]">
							Current: v{APP_VERSION}
						</span>
						<span className="px-2.5 py-1 rounded-lg border-2 border-[#17153B] bg-[#43E0A8] text-[#17153B]">
							Required: v{config.minSupportedVersion}+
						</span>
					</div>
				)}

				<button
					type="button"
					onClick={() => openExternalUrl(config.updateUrl)}
					className="hazri-btn w-full py-3 px-5 flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold bg-[#FFC93C] text-[#17153B]"
				>
					<ExternalLink className="h-4 w-4 stroke-[2.5]" />
					<span>{isKill ? "Check Status / Releases" : "Download Update"}</span>
				</button>
			</div>
		</div>
	);
}

interface RemoteAnnouncementBannerProps {
	config: RemoteConfig;
	hasSoftUpdate: boolean;
	onDismiss: () => void;
}

export function RemoteAnnouncementBanner({
	config,
	hasSoftUpdate,
	onDismiss,
}: RemoteAnnouncementBannerProps) {
	const hasAnnouncement = config.announcement.length > 0;
	if (!hasSoftUpdate && !hasAnnouncement) return null;

	return (
		<div className="bg-[#FFC93C] text-[#17153B] border-b-[3px] border-[#17153B] w-full">
			<div className="max-w-7xl mx-auto py-2 px-4 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
				<div className="flex items-center gap-2 min-w-0">
					<AlertTriangle className="h-4 w-4 shrink-0 stroke-[2.5]" />
					<span className="truncate">
						{hasAnnouncement
							? config.announcement
							: `Update available: v${config.latestVersion} (you are on v${APP_VERSION}).`}
					</span>
					{hasSoftUpdate && (
						<button
							type="button"
							onClick={() => openExternalUrl(config.updateUrl)}
							className="underline underline-offset-2 font-extrabold shrink-0 cursor-pointer hover:text-[#C23A1E]"
						>
							Update
						</button>
					)}
				</div>
				<button
					type="button"
					onClick={onDismiss}
					aria-label="Dismiss notice"
					className="p-1 rounded-lg hover:bg-black/10 cursor-pointer shrink-0"
				>
					<X className="h-4 w-4 stroke-[2.5]" />
				</button>
			</div>
		</div>
	);
}
