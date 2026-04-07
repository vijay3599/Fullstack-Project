import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
	if (err instanceof ZodError) {
		return res.status(400).json({ error: "ValidationError", issues: err.flatten() });
	}
	if (err && typeof err === "object" && "status" in err && "message" in err) {
		const anyErr = err as { status?: number; message?: string };
		return res.status(anyErr.status || 400).json({ error: anyErr.message || "Error" });
	}
	console.error(err);
	return res.status(500).json({ error: "InternalServerError" });
}

