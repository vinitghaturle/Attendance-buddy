import { copyFileSync, cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, type Plugin } from "vite";

function copyExtensionAssets(): Plugin {
	return {
		name: "copy-extension-assets",
		closeBundle() {
			const distDir = resolve(__dirname, "dist");
			const extDir = resolve(__dirname, "extension");
			if (!existsSync(distDir)) {
				mkdirSync(distDir, { recursive: true });
			}
			copyFileSync(
				resolve(extDir, "manifest.json"),
				resolve(distDir, "manifest.json"),
			);
			copyFileSync(
				resolve(extDir, "rules.json"),
				resolve(distDir, "rules.json"),
			);
			const iconsSrc = resolve(extDir, "icons");
			const iconsDest = resolve(distDir, "icons");
			if (existsSync(iconsSrc)) {
				cpSync(iconsSrc, iconsDest, { recursive: true });
			}
		},
	};
}

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss(), copyExtensionAssets()],
	build: {
		rollupOptions: {
			input: {
				main: resolve(__dirname, "index.html"),
				background: resolve(__dirname, "extension/background.ts"),
				content: resolve(__dirname, "extension/content.ts"),
			},
			output: {
				entryFileNames: (chunkInfo) => {
					if (chunkInfo.name === "background" || chunkInfo.name === "content") {
						return "[name].js";
					}
					return "assets/[name]-[hash].js";
				},
			},
		},
	},
});
