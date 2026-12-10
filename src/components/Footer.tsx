import { Moon, Sun } from "lucide-react";
import type { Theme } from "../utils/theme";

interface FooterProps {
	theme: Theme;
	onToggleTheme: () => void;
	onOpenTerms: () => void;
}

function Footer({ theme, onToggleTheme, onOpenTerms }: FooterProps) {
	return (
		<footer className="bg-[var(--hazri-surface)] border-t-[3px] border-[var(--hazri-ink)] mt-auto">
			<div className="max-w-7xl mx-auto py-5 px-4 sm:px-6 lg:px-8">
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
						</div>
					</div>

					<button
						type="button"
						onClick={onToggleTheme}
						aria-pressed={theme === "dark"}
						aria-label={
							theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
						}
						className={`hazri-btn inline-flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-[#17153B] ${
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
			</div>
		</footer>
	);
}

export default Footer;
