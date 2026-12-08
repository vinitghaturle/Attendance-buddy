import { Capacitor } from "@capacitor/core";
import { ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { GHRCE_BASE_URL } from "../core/api/client";
import { openCyberVidyaMobileLogin } from "../core/auth/mobileAuthBridge";
import WinterSnow from "./WinterSnow";

interface LoginFormProps {
	setIsTnCVisible: React.Dispatch<React.SetStateAction<boolean>>;
	onRetryConnect: () => void;
	loading: boolean;
	error: string;
	isReconnect?: boolean;
}

function LoginForm({
	setIsTnCVisible,
	onRetryConnect,
	loading,
	error,
	isReconnect = false,
}: LoginFormProps) {
	const cardRef = useRef<HTMLDivElement>(null);
	const [connectingMobile, setConnectingMobile] = useState(false);

	const handleOpenCyberVidya = async () => {
		if (Capacitor.isNativePlatform()) {
			setConnectingMobile(true);
			try {
				const session = await openCyberVidyaMobileLogin();
				if (session) {
					onRetryConnect();
				}
			} finally {
				setConnectingMobile(false);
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
		<div className="relative isolate flex w-full flex-1 flex-col justify-center overflow-x-clip py-8">
			<WinterSnow cardRef={cardRef} />

			<div
				ref={cardRef}
				className="relative z-10 w-full max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg style-border shadow-md"
			>
				<div className="text-center mb-6">
					<span className="inline-block px-2.5 py-0.5 mb-2 text-[11px] font-bold uppercase tracking-wider rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
						Unofficial Student Tool
					</span>
					<h1 className="text-2xl font-black text-black dark:text-white style-text">
						Attendance Buddy for GHRCE
					</h1>
					<p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
						{isReconnect
							? "Your CyberVidya session has expired or is missing. Log in on CyberVidya and solve the CAPTCHA to reconnect."
							: "Log in on the official GHRCE CyberVidya portal and solve the CAPTCHA natively. Your session stays 100% local in your browser."}
					</p>
				</div>

				{error && (
					<div className="mb-4 p-3 rounded border border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300 text-sm font-medium">
						{error}
					</div>
				)}

				<div className="space-y-3">
					<button
						type="button"
						onClick={() => void handleOpenCyberVidya()}
						disabled={connectingMobile || loading}
						className="w-full py-2.5 px-4 flex items-center justify-center gap-2 font-bold text-white bg-black hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 style-border style-text cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
					>
						<ExternalLink className="h-4 w-4" />
						<span>
							{connectingMobile
								? "Waiting for CyberVidya Login..."
								: isReconnect
									? "Reconnect CyberVidya"
									: "Connect CyberVidya"}
						</span>
					</button>

					<button
						type="button"
						onClick={onRetryConnect}
						disabled={loading}
						className="w-full py-2.5 px-4 flex items-center justify-center gap-2 font-bold text-black bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 style-border style-text cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
					>
						<RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
						<span>
							{loading
								? "Loading Attendance..."
								: "I've Logged In — Load Attendance"}
						</span>
					</button>
				</div>

				<div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400">
					<ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
					<p>
						Zero passwords collected. Zero central servers. Attendance refreshes
						only when you open the dashboard or click Refresh.
					</p>
				</div>

				<div className="mt-4 text-center">
					<button
						type="button"
						onClick={() => setIsTnCVisible(true)}
						className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
					>
						Terms of Service & Privacy Policy
					</button>
				</div>
			</div>
		</div>
	);
}

export default LoginForm;
