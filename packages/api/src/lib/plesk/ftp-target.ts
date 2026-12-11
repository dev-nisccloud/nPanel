import { isIP } from "node:net";

const DEFAULT_FTP_HOST = "orion.nisccloud.com";

function configuredHosts(): Set<string> {
	const hosts = [
		DEFAULT_FTP_HOST,
		process.env.PLESK_PUBLIC_HOSTNAME,
		process.env.VITE_PUBLIC_PLESK_HOST,
		process.env.VITE_FTP_HOST,
		process.env.VITE_PUBLIC_FTP_HOST,
		process.env.FTP_HOST,
	];
	return new Set(
		hosts
			.map((value) => value?.trim().toLowerCase().replace(/\.$/, ""))
			.filter((value): value is string => Boolean(value)),
	);
}

function configuredPorts(): Set<number> {
	const ports = new Set<number>([21, 990]);
	for (const raw of [process.env.VITE_FTP_PORT, process.env.FTP_PORT]) {
		const parsed = Number(raw);
		if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) ports.add(parsed);
	}
	return ports;
}

/** The file manager may only open our shared hosting FTP service, never an address from the browser. */
export function sharedHostingFtpAllowed(host: string, port: number): boolean {
	const normalized = host.trim().toLowerCase().replace(/\.$/, "");
	if (!normalized || normalized.includes("/") || isIP(normalized)) return false;
	if (!configuredHosts().has(normalized)) return false;
	return configuredPorts().has(port);
}

export class FtpTargetRejectedError extends Error {
	constructor() {
		super("The file service can only connect to Nisc Cloud hosting.");
		this.name = "FtpTargetRejectedError";
	}
}

export function assertSharedHostingFtpTarget(host: string, port: number): void {
	if (!sharedHostingFtpAllowed(host, port)) throw new FtpTargetRejectedError();
}
