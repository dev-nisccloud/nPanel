/**
 * Local type shims for packages the API imports but does not declare.
 * These describe only the calls this package makes. They do not change runtime.
 */
declare module "bcryptjs" {
	const bcrypt: {
		hash(data: string, saltOrRounds: number): Promise<string>;
		compare(data: string, encrypted: string): Promise<boolean>;
	};
	export default bcrypt;
}

declare module "express" {
	interface Request {
		headers: {
			authorization?: string;
			"user-agent"?: string;
			"x-forwarded-for"?: string | string[];
			"x-real-ip"?: string;
			[header: string]: string | string[] | undefined;
		};
		body?: unknown;
		path: string;
		method: string;
		baseUrl: string;
		socket: { remoteAddress?: string };
	}
	interface Response {
		statusCode: number;
		status(code: number): Response;
		json(body?: unknown): Response;
		on(event: "finish", listener: () => void): Response;
	}
	type NextFunction = (err?: unknown) => void;
	export type { Request, Response, NextFunction };
}
