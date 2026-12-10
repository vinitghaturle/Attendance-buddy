export default function TermsContent() {
	return (
		<div className="space-y-6 text-sm sm:text-base text-[var(--hazri-ink)] leading-relaxed">
			{/* CRITICAL DISCLAIMER (preserved) */}
			<section className="rounded-2xl border-[3px] border-[#C23A1E] bg-[#FF5B3A]/15 p-4">
				<h3 className="text-lg sm:text-xl font-extrabold text-[#C23A1E] dark:text-[#FF8B73] mb-2 uppercase tracking-wide">
					Strictly Personal Project - Disclaimer
				</h3>
				<p className="mb-2 font-bold">
					PLEASE READ THIS CAREFULLY BEFORE PROCEEDING.
				</p>
				<p className="mb-3">
					This Application is a <strong>personal project</strong> created solely
					for the private use of its developer/creator. It is{" "}
					<strong>NOT</strong> an official product of CyberVidya.
				</p>
				<p className="mb-3">
					While the source code is hosted publicly (e.g., on GitHub) for
					educational and portfolio purposes,{" "}
					<strong>
						the creator assumes NO RESPONSIBILITY for its use, distribution, or
						modification by any third party.
					</strong>
				</p>
				<p className="mb-0 italic">
					If you are not the creator and you choose to use this Application, you
					do so entirely at your own risk. The creator expressly disclaims any
					liability for any consequences resulting from your use of this
					software.
				</p>
			</section>

			{/* Section 1 (preserved) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					1. Nature of the Application
				</h3>
				<p className="mb-3">
					This Application is a client-side interface designed to facilitate
					access to attendance data.
				</p>
				<ul className="list-disc pl-6 space-y-2">
					<li>
						<strong>No Server-Side Storage:</strong> We do not store your
						passwords or academic records on our servers.
					</li>
					<li>
						<strong>Direct Connection:</strong> Your browser connects directly
						to the official CyberVidya API.
					</li>
					<li>
						<strong>Open Source:</strong> The code is open-source, allowing
						transparency. However, this transparency does not constitute a
						license for unauthorized public deployment or commercial use.
					</li>
				</ul>
			</section>

			{/* Section 2 (preserved) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					2. Limitation of Liability &amp; Indemnification
				</h3>
				<p className="mb-3">
					<strong>To the fullest extent permitted by Indian Law:</strong>
				</p>
				<ul className="list-disc pl-6 space-y-2">
					<li>
						The creator shall not be liable for any direct, indirect,
						incidental, special, consequential, or exemplary damages, including
						but not limited to, damages for loss of profits, goodwill, use,
						data, or other intangible losses.
					</li>
					<li>
						The creator is not responsible for any legal disputes, academic
						penalties, or administrative actions taken against you by your
						Institution or CyberVidya arising from your use of this tool.
					</li>
					<li>
						<strong>Unauthorized Distribution:</strong> If this Application is
						shared, hosted, or distributed by third parties without the
						creator&apos;s explicit consent, the creator holds no responsibility
						for such actions. Any person using such third-party distributions
						does so at their own peril.
					</li>
				</ul>
			</section>

			{/* Section 3 (preserved) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					3. Compliance with Indian Laws
				</h3>
				<p className="mb-3">
					This project is created with the intent of purely personal utility and
					educational experimentation, protected under the principles of fair
					dealing/fair use.
				</p>
				<p className="mb-2">
					<strong>Notice to CyberVidya:</strong>
				</p>
				<p className="p-3 rounded-2xl border-2 border-[var(--hazri-ink)]/30 bg-[var(--hazri-surface-soft)] text-sm">
					&ldquo;This software acts as a user-agent (browser
					extension/interface) that automates the retrieval of data that the
					user is already authorized to access via their official credentials.
					It does not bypass authentication, does not hack into servers, and
					does not access data of other users. It strictly operates within the
					scope of the user&apos;s own authorized session. Any legal notice
					regarding this personal project should be directed to the creator for
					amicable resolution, acknowledging that this is a non-commercial,
					student-made utility.&rdquo;
				</p>
			</section>

			{/* Section 4 (preserved) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					4. Data Privacy
				</h3>
				<p className="mb-3">Since the project is designed for personal use:</p>
				<ul className="list-disc pl-6 space-y-2">
					<li>
						<strong>Credentials:</strong> Your credentials are sent only to the
						official ERP. We do not see them.
					</li>
					<li>
						<strong>Local Storage:</strong> Any data persisting across sessions
						(like tokens) is stored locally on your device via browser
						mechanisms (Cookies/LocalStorage).
					</li>
				</ul>
			</section>

			{/* Section 5 (preserved) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					5. Third-Party Services
				</h3>
				<p>
					This Application interacts with the API provided by{" "}
					<strong>CyberVidya</strong>. We claim no ownership over the data
					provided by their service. All rights to the attendance data and
					institutional records belong to CyberVidya.
				</p>
			</section>

			{/* Section 6 (new) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					6. Unofficial Student Utility Disclaimer
				</h3>
				<p>
					This Application is an independent, unofficial open-source student
					project and is{" "}
					<strong>
						not affiliated with, endorsed by, or maintained by G. H. Raisoni
						College of Engineering (GHRCE) or CyberVidya
					</strong>
					. All institutional names, portals, and trademarks belong to their
					respective owners.
				</p>
			</section>

			{/* Section 7 (new) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					7. No Warranty &amp; Calculation Accuracy (&ldquo;As-Is&rdquo; Basis)
				</h3>
				<p>
					This software is provided on an <strong>&ldquo;AS-IS&rdquo;</strong>{" "}
					and <strong>&ldquo;AS-AVAILABLE&rdquo;</strong> basis without any
					warranties of any kind. Displayed attendance percentages and 75%
					bunk/recovery projections are mathematical estimates derived from raw
					portal data. The developer is not liable if a student falls short of
					college attendance criteria, detention thresholds, or exam eligibility
					due to portal sync delays, calculation rounding, cached snapshots, or
					reliance on this Application. Always verify your official attendance
					directly on the GHRCE CyberVidya portal.
				</p>
			</section>

			{/* Section 8 (new) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					8. User Responsibility &amp; Portal Terms
				</h3>
				<p>
					By using this tool, you confirm that you are accessing{" "}
					<strong>only your own authorized CyberVidya session</strong> and
					accept full responsibility for complying with your institution&apos;s
					IT policies, CyberVidya&apos;s terms of service, and all applicable
					Acceptable Use policies.
				</p>
			</section>

			{/* Section 9 (new) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					9. Client-Side Data &amp; Local Storage Responsibility
				</h3>
				<p>
					Session tokens and cached attendance records are processed strictly
					client-side and never leave your device to any developer-controlled
					server. Auth tokens are discarded immediately after fetching your
					snapshot, while cached attendance remains locally on your device until
					you log out. You are solely responsible for securing your own browser,
					extension profile, and device against unauthorized physical or local
					access.
				</p>
			</section>

			{/* Section 10 (new) */}
			<section>
				<h3 className="text-lg sm:text-xl font-extrabold mb-3">
					10. Service Availability &amp; Kill Switch
				</h3>
				<p>
					The creator reserves the right to pause, restrict, disable, or require
					mandatory updates to the Application at any time—including via a
					remote configuration check—if upstream CyberVidya APIs change, rate
					limits or security issues arise, or maintenance is required.
				</p>
			</section>

			<hr className="my-6 border-t-2 border-dashed border-[var(--hazri-ink)]/25" />

			<footer className="text-xs sm:text-sm text-[var(--hazri-muted)] italic text-center">
				By using this software, you confirm that you have read, understood, and
				agreed to these terms. If you do not agree, you must stop using this
				Application immediately.
			</footer>
		</div>
	);
}
