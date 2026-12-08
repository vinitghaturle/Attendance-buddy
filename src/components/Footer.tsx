import { Moon, Sun } from "lucide-react";
import type { Theme } from "../utils/theme";

interface FooterProps {
	theme: Theme;
	onToggleTheme: () => void;
}

function Footer({ theme, onToggleTheme }: FooterProps) {
	return (
		<footer className="bg-white dark:bg-gray-800 shadow-md mt-auto style-border">
			<div className="max-w-7xl mx-auto py-5 px-4 sm:px-6 lg:px-8">
				<div className="flex flex-col sm:flex-row justify-between items-center gap-4">
					<div className="text-center sm:text-left">
						<p className="text-sm font-extrabold text-gray-800 dark:text-gray-100 style-text">
							Attendance Buddy for GHRCE
						</p>
						<p className="text-xs text-gray-500 dark:text-gray-400">
							Unofficial open-source student tool (MIT License). Not affiliated
							with GHRCE or CyberVidya.
						</p>
					</div>

					<button
						type="button"
						onClick={onToggleTheme}
						aria-pressed={theme === "dark"}
						aria-label={
							theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
						}
						className="style-border style-text inline-flex items-center gap-2 px-3 py-2 text-xs font-black cursor-pointer bg-white text-black hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 transition-colors"
					>
						{theme === "dark" ? (
							<Sun className="h-4 w-4" />
						) : (
							<Moon className="h-4 w-4" />
						)}
						<span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
					</button>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
