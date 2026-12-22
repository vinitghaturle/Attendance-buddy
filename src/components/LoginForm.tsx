import { Capacitor } from "@capacitor/core";
import { ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { GHRCE_BASE_URL } from "../core/api/client";
import { openCyberVidyaMobileLogin } from "../core/auth/mobileAuthBridge";
import { clearAuthTokens } from "../core/storage/adapter";
import { clearAuthCookies } from "../utils/jwt";

interface LoginFormProps {
	setIsTnCVisible: React.Dispatch<React.SetStateAction<boolean>>;
	onRetryConnect: () => void;
	onConnectStart?: () => void;
	loading: boolean;
	error: string;
	isReconnect?: boolean;
}

function LoginForm({
	setIsTnCVisible,
	onRetryConnect,
	onConnectStart,
	loading,
	error,
	isReconnect = false,
}: LoginFormProps) {
	const [connectingMobile, setConnectingMobile] = useState(false);
	const [mobileLoadProgress, setMobileLoadProgress] = useState<number | null>(
		null,
	);
	const [mobileError, setMobileError] = useState<string>("");

	const handleOpenCyberVidya = async () => {
		// Clear any previous 401/auth error and leftover expired tokens before starting login
		setMobileError("");
		onConnectStart?.();
		clearAuthCookies();
		await clearAuthTokens();

		if (Capacitor.isNativePlatform()) {
			setConnectingMobile(true);
			setMobileLoadProgress(5);
			try {
				const session = await openCyberVidyaMobileLogin({
					onProgress: (percent) => {
						setMobileLoadProgress(Math.max(5, percent));
					},
					onError: (message) => {
						setMobileError(message);
					},
				});
				if (session) {
					onRetryConnect();
				}
			} finally {
				setConnectingMobile(false);
				setMobileLoadProgress(null);
			}
			return;
		}
		if (
			typeof chrome !== "undefined" &&
			typeof chrome.tabs !== "undefined" &&
			typeof chrome.tabs.create === "function"
		) {
			chrome.tabs.create({ url: GHRCE_BASE_URL });
			return;
		}
		window.open(GHRCE_BASE_URL, "_blank", "noopener,noreferrer");
	};

	return (
		<div className="relative isolate flex w-full flex-1 flex-col justify-center overflow-hidden px-4 py-12">
			{/* Decorative sketchbook background accents */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full border-[3px] border-[var(--hazri-ink)] bg-[#C9BBFF] opacity-85 dark:opacity-25"
			/>
			<svg
				className="hazri-wiggle pointer-events-none absolute left-[10%] top-8 hidden sm:block opacity-90 dark:opacity-40"
				aria-hidden="true"
				width="52"
				height="52"
				viewBox="0 0 60 60"
			>
				<polygon
					points="30,3 37,22 57,22 41,35 47,56 30,43 13,56 19,35 3,22 23,22"
					fill="#FFC93C"
					stroke="var(--hazri-ink)"
					strokeWidth="3"
					strokeLinejoin="round"
				/>
			</svg>
			<svg
				className="pointer-events-none absolute bottom-6 left-8 hidden sm:block opacity-75 dark:opacity-35"
				aria-hidden="true"
				width="96"
				height="24"
				viewBox="0 0 100 24"
			>
				<path
					d="M2 12 Q14 -2 26 12 T50 12 T74 12 T98 12"
					fill="none"
					stroke="var(--hazri-ink)"
					strokeWidth="4"
					strokeLinecap="round"
				/>
			</svg>

			<div className="relative z-10 w-full max-w-md mx-auto p-7 pt-10 sm:p-8 sm:pt-10 bg-[var(--hazri-surface)] rounded-[28px] border-[3px] border-[var(--hazri-ink)] shadow-[10px_10px_0_var(--hazri-shadow)]">
				{/* Yellow tape strip */}
				<div
					aria-hidden="true"
					className="absolute -top-4 left-1/2 -ml-[52px] h-7 w-[104px] border-[3px] border-[var(--hazri-ink)] bg-[#FFC93C] -rotate-3"
				/>
				{/* Present stamp */}
				<div
					aria-hidden="true"
					className="absolute -right-4 -top-6 hidden sm:flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-dashed border-[#C23A1E] bg-[#FFF3D6] text-center text-xs font-extrabold tracking-wider text-[#C23A1E] rotate-12"
				>
					PRESENT!
				</div>

				<div className="mb-6 flex flex-col items-start gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<span className="inline-block px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider rounded-lg bg-[#6EC7FF] text-[#17153B] border-2 border-[#17153B]">
							Unofficial Student Tool
						</span>
						<span className="font-hand text-2xl font-bold leading-none text-[var(--hazri-brick)] -rotate-2">
							roll call, but make it fun
						</span>
					</div>

					<div className="flex items-center gap-3">
						<img
							src="/logo.svg"
							alt="Attendance Buddy logo"
							className="h-12 w-12 shrink-0 rounded-2xl border-[3px] border-[var(--hazri-ink)] bg-[#FFF3D6] object-contain p-0.5 shadow-[3px_3px_0_var(--hazri-shadow)]"
						/>
						<h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.05] text-[var(--hazri-ink)]">
							<span className="hazri-hl">Attendance</span> Buddy
							<span className="block text-xl sm:text-2xl font-bold text-[var(--hazri-muted)] mt-0.5">
								for GHRCE
							</span>
						</h1>
					</div>

					<p className="mt-1 text-sm sm:text-base leading-relaxed text-[var(--hazri-muted)]">
						{isReconnect
							? "Your CyberVidya session has expired or is missing. Log in on CyberVidya and solve the CAPTCHA to reconnect."
							: "Log in on the official GHRCE CyberVidya portal and solve the CAPTCHA natively. Your session stays 100% local in your browser."}
					</p>
				</div>

				{(mobileError || error) && (
					<div className="mb-5 p-3.5 rounded-2xl border-[3px] border-[#C23A1E] bg-[#FF5B3A]/15 text-[#C23A1E] dark:text-[#FF8B73] text-sm font-bold">
						{mobileError || error}
					</div>
				)}

				<div className="space-y-3.5">
					<button
						type="button"
						onClick={() => void handleOpenCyberVidya()}
						disabled={connectingMobile || loading}
						className="hazri-btn w-full py-3.5 px-5 flex items-center justify-center gap-2.5 font-extrabold text-base text-[#17153B] bg-[#FF5B3A]"
					>
						<ExternalLink className="h-5 w-5 stroke-[2.5]" />
						<span>
							{connectingMobile
								? mobileLoadProgress !== null && mobileLoadProgress < 100
									? `Loading CyberVidya... ${mobileLoadProgress}%`
									: "Waiting for CyberVidya Login..."
								: isReconnect
									? "Reconnect CyberVidya"
									: "Connect CyberVidya"}
						</span>
					</button>

					{connectingMobile && mobileLoadProgress !== null && (
						<div className="space-y-1.5" aria-live="polite">
							<div className="flex items-center justify-between text-xs font-bold text-[var(--hazri-muted)]">
								<span>
									{mobileLoadProgress < 100
										? "Connecting to CyberVidya..."
										: "CyberVidya loaded — complete login"}
								</span>
								<span className="tabular-nums">{mobileLoadProgress}%</span>
							</div>
							<div className="h-3 w-full overflow-hidden rounded-full border-2 border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)]">
								<div
									className="h-full bg-[#43E0A8] transition-[width] duration-200 ease-out"
									style={{ width: `${mobileLoadProgress}%` }}
								/>
							</div>
						</div>
					)}

					<button
						type="button"
						onClick={() => {
							setMobileError("");
							onRetryConnect();
						}}
						disabled={loading}
						className="hazri-btn w-full py-3 px-5 flex items-center justify-center gap-2.5 font-extrabold text-sm sm:text-base text-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)]"
					>
						<RefreshCw
							className={`h-4 w-4 stroke-[2.5] ${loading ? "animate-spin" : ""}`}
						/>
						<span>
							{loading
								? "Loading Attendance..."
								: "I've Logged In — Load Attendance"}
						</span>
					</button>
				</div>

				<div className="mt-6 pt-4 border-t-2 border-dashed border-[var(--hazri-ink)]/25 flex items-start gap-2.5 text-xs text-[var(--hazri-muted)] font-medium">
					<ShieldCheck className="h-4 w-4 shrink-0 text-[#118A5E] dark:text-[#43E0A8] mt-0.5" />
					<p>
						Zero passwords collected. Zero central servers. Attendance is
						fetched once on sign-in and cached locally until you log out.
					</p>
				</div>

				<div className="mt-4 text-center">
					<button
						type="button"
						onClick={() => setIsTnCVisible(true)}
						className="text-xs font-extrabold text-[var(--hazri-ink)] hover:text-[var(--hazri-brick)] underline underline-offset-4 cursor-pointer"
					>
						Terms of Service & Privacy Policy
					</button>
				</div>
			</div>
		</div>
	);
}

export default LoginForm;
