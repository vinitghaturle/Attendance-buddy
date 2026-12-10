import { Download, Github, Instagram, Linkedin, Moon, Sun } from "lucide-react";
import type { Theme } from "../utils/theme";

const REPO_URL = "https://github.com/vinitghaturle/Attendance-buddy";

const SOCIAL_LINKS = [
	{
		label: "GitHub",
		href: "https://github.com/vinitghaturle",
		icon: Github,
	},
	{
		label: "LinkedIn",
		href: "https://www.linkedin.com/in/vinit-ghaturle-g6",
		icon: Linkedin,
	},
	{
		label: "Instagram",
		href: "https://www.instagram.com/vinitghaturle",
		icon: Instagram,
	},
] as const;

interface FooterProps {
	theme: Theme;
	onToggleTheme: () => void;
	onOpenTerms: () => void;
	totalInstalls: number | null;
}

function Footer({
	theme,
	onToggleTheme,
	onOpenTerms,
	totalInstalls,
}: FooterProps) {
	return (
		<footer className="bg-[var(--hazri-surface)] border-t-[3px] border-[var(--hazri-ink)] mt-auto">
			<div className="max-w-7xl mx-auto py-5 px-4 sm:px-6 lg:px-8 space-y-3">
				<div className="flex flex-col sm:flex-row justify-between items-center gap-4">
					<div className="flex items-center gap-3 text-center sm:text-left">
						<img
							src="/logo.svg"
							alt="Attendance Buddy logo"
							className="hidden sm:block h-9 w-9 shrink-0 rounded-xl border-2 border-[var(--hazri-ink)] bg-[#FFF3D6] object-contain p-0.5"
						/>
						<div>
							<p className="text-base font-extrabold text-[var(--hazri-ink)]">
								Attendance Buddy for GHRCE
							</p>
							<p className="text-xs font-medium text-[var(--hazri-muted)]">
								Unofficial student tool. Not affiliated with GHRCE or
								CyberVidya.{" "}
								<button
									type="button"
									onClick={onOpenTerms}
									className="underline underline-offset-2 font-bold text-[var(--hazri-ink)] hover:text-[var(--hazri-brick)] cursor-pointer"
								>
									Terms &amp; Conditions
								</button>
							</p>
							<p className="text-xs font-medium text-[var(--hazri-muted)] mt-1">
								Open-source project — inspect the code, verify how your data is
								handled, or contribute on{" "}
								<a
									href={REPO_URL}
									target="_blank"
									rel="noopener noreferrer"
									className="underline underline-offset-2 font-extrabold text-[var(--hazri-ink)] hover:text-[var(--hazri-brick)]"
								>
									GitHub
								</a>
								.
							</p>
						</div>
					</div>

					<button
						type="button"
						onClick={onToggleTheme}
						aria-pressed={theme === "dark"}
						aria-label={
							theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
						}
						className={`hazri-btn shrink-0 inline-flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-[#17153B] ${
							theme === "dark" ? "bg-[#FFC93C]" : "bg-[#C9BBFF]"
						}`}
					>
						{theme === "dark" ? (
							<Sun className="h-4 w-4 stroke-[2.5]" />
						) : (
							<Moon className="h-4 w-4 stroke-[2.5]" />
						)}
						<span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
					</button>
				</div>

				<div className="pt-3 border-t-2 border-dashed border-[var(--hazri-ink)]/20 flex flex-wrap items-center justify-between gap-2.5">
					<div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
						<span className="text-xs font-extrabold text-[var(--hazri-muted)]">
							Connect:
						</span>
						{SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
							<a
								key={label}
								href={href}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[var(--hazri-ink)] bg-[var(--hazri-surface-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--hazri-ink)] hover:bg-[#FFC93C] hover:text-[#17153B] transition-colors"
							>
								<Icon className="h-3.5 w-3.5 stroke-[2.5]" />
								<span>{label}</span>
							</a>
						))}
					</div>

					{totalInstalls !== null && totalInstalls > 0 && (
						<a
							href={REPO_URL}
							target="_blank"
							rel="noopener noreferrer"
							title="Total community downloads across Chrome/Edge extension & Android"
							className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#17153B] bg-[#43E0A8] px-2.5 py-1 text-xs font-extrabold text-[#17153B] tabular-nums hover:bg-[#FFC93C] transition-colors"
						>
							<Download className="h-3.5 w-3.5 stroke-[2.5]" />
							<span>{totalInstalls.toLocaleString()}+ Downloads</span>
						</a>
					)}
				</div>
			</div>
		</footer>
	);
}

export default Footer;
