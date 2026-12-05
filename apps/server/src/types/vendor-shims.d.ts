/**
 * Ambient types for modules the server typechecks but does not depend on directly.
 * The live gateway is the Hono app. These describe the unused Express-shaped
 * modules and bcryptjs so the check can see the calls that already exist.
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
		params: Record<string, string>;
		query: Record<string, unknown>;
		socket: { remoteAddress?: string };
	}
	interface Response {
		statusCode: number;
		status(code: number): Response;
		json(body?: unknown): Response;
		on(event: "finish", listener: () => void): Response;
	}
	type NextFunction = (err?: unknown) => void;
	type RequestHandler = (req: Request, res: Response, next: NextFunction) => unknown;
	interface Router {
		get(path: string, ...handlers: RequestHandler[]): Router;
		post(path: string, ...handlers: RequestHandler[]): Router;
		put(path: string, ...handlers: RequestHandler[]): Router;
		patch(path: string, ...handlers: RequestHandler[]): Router;
		delete(path: string, ...handlers: RequestHandler[]): Router;
		use(...handlers: Array<string | RequestHandler>): Router;
	}
	export function Router(): Router;
	export type { Request, Response, NextFunction, RequestHandler };
}
