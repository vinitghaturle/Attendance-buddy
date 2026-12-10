import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import TermsContent from "./TermsContent";

interface TermsGateProps {
	onAccept: () => void;
}

export default function TermsGate({ onAccept }: TermsGateProps) {
	const [checked, setChecked] = useState(false);

	return (
		<div className="flex w-full flex-1 flex-col items-center justify-center px-4 py-8 sm:py-10">
			<div className="hazri-card w-full max-w-3xl flex flex-col max-h-[88vh] overflow-hidden">
				<header className="shrink-0 p-5 sm:p-6 border-b-[3px] border-[var(--hazri-ink)] bg-[#FFC93C] text-[#17153B]">
					<div className="flex items-center gap-2.5">
						<ShieldCheck className="h-6 w-6 shrink-0 stroke-[2.5]" />
						<h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
							Terms &amp; Conditions &amp; Disclaimer
						</h1>
					</div>
					<p className="text-xs sm:text-sm font-bold mt-1 text-[#17153B]/85">
						Please review and accept before using Attendance Buddy for GHRCE.
					</p>
				</header>

				<div className="flex-1 overflow-y-auto p-5 sm:p-6 min-h-0">
					<TermsContent />
				</div>

				<footer className="shrink-0 p-5 sm:p-6 border-t-[3px] border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)] space-y-4">
					<label className="flex items-start gap-3 cursor-pointer select-none">
						<input
							type="checkbox"
							checked={checked}
							onChange={(e) => setChecked(e.target.checked)}
							className="mt-0.5 h-5 w-5 shrink-0 accent-[#17153B] cursor-pointer"
						/>
						<span className="text-xs sm:text-sm font-bold text-[var(--hazri-ink)] leading-snug">
							I have read and agree to the Terms &amp; Conditions, Privacy
							Policy, and Unofficial Tool Disclaimer.
						</span>
					</label>

					<button
						type="button"
						onClick={onAccept}
						disabled={!checked}
						className="hazri-btn w-full py-3 px-5 text-sm sm:text-base font-extrabold text-[#17153B] bg-[#43E0A8]"
					>
						Accept &amp; Continue
					</button>
				</footer>
			</div>
		</div>
	);
}
