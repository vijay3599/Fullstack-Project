import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { Role } from "@prisma/client";

export type AuthUser = {
	id: string;
	role: Role;
};

declare global {
	// eslint-disable-next-line @typescript-eslint/no-namespace
	namespace Express {
		interface Request {
			user?: AuthUser;
		}
	}
}

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
	const header = req.headers.authorization;
	if (!header?.startsWith("Bearer ")) {
		return res.status(401).json({ error: "Unauthorized" });
	}
	const token = header.slice("Bearer ".length);
	try {
		const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
		req.user = decoded;
		return next();
	} catch {
		return res.status(401).json({ error: "Unauthorized" });
	}
}

export function requireRole(...roles: Role[]) {
	return (req: Request, res: Response, next: NextFunction) => {
		if (!req.user) return res.status(401).json({ error: "Unauthorized" });
		if (!roles.includes(req.user.role)) return res.status(403).json({ error: "Forbidden" });
		return next();
	};
}

export function signToken(payload: AuthUser) {
	return jwt.sign(payload, JWT_SECRET, { expiresIn: "2h" });
}

