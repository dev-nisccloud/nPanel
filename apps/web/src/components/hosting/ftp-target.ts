/** What the browser sends for a file-manager call. The password stays on the server. */
export function hostingFtpTarget(pleskSubscriptionId: string | number) {
	const port = Number.parseInt(
		import.meta.env.VITE_FTP_PORT || import.meta.env.VITE_PUBLIC_FTP_PORT || "21",
		10,
	);
	return {
		host: import.meta.env.VITE_FTP_HOST || import.meta.env.VITE_PUBLIC_FTP_HOST || "orion.nisccloud.com",
		port: Number.isFinite(port) ? port : 21,
		secure: true,
		timeout: 30000,
		pleskSubscriptionId: String(pleskSubscriptionId),
	};
}
