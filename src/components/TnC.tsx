import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import TermsContent from "./TermsContent";

export default function TnC({
	setIsPasswordVisible,
}: {
	setIsPasswordVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	useEffect(() => {
		window.scrollTo({ top: 0, behavior: "instant" });
	}, []);

	return (
		<article className="m-4 sm:m-10 max-w-4xl mx-auto hazri-card p-6 sm:p-8 text-[var(--hazri-ink)] leading-relaxed">
			<button
				type="button"
				className="hazri-btn bg-[#FFC93C] text-[#17153B] font-extrabold inline-flex items-center justify-center px-4 py-2 gap-1.5 text-sm"
				onClick={() => setIsPasswordVisible(false)}
			>
				<ArrowLeft className="h-4 w-4 stroke-[2.5]" />
				Back
			</button>
			<header className="mt-6 mb-8 border-b-2 border-dashed border-[var(--hazri-ink)]/25 pb-6">
				<h1 className="text-2xl sm:text-3xl font-extrabold mb-2 text-[var(--hazri-ink)]">
					Terms of Service &amp; Privacy Policy
				</h1>
				<p className="text-[var(--hazri-muted)] text-sm font-semibold">
					Last Updated: 10-12-2026
				</p>
			</header>

			<TermsContent />
		</article>
	);
}
