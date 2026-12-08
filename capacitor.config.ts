import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
	appId: "com.ghrce.attendancebuddy",
	appName: "Attendance Buddy for GHRCE",
	webDir: "dist",
	plugins: {
		CapacitorHttp: {
			enabled: true,
		},
	},
};

export default config;
