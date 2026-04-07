import { Router } from "express";
import { prisma } from "../db/prisma";
import { changePasswordSchema, loginSchema, signupSchema } from "../validation/schemas.js";
import { signToken, requireAuth } from "../middleware/auth.js";
import argon2 from "argon2";
import { Role } from "@prisma/client";

export const router = Router();

router.post("/signup", async (req, res, next) => {
	try {
		const data = signupSchema.parse(req.body);
		const existing = await prisma.user.findUnique({ where: { email: data.email } });
		if (existing) return res.status(409).json({ error: "EmailAlreadyUsed" });
		const passwordHash = await argon2.hash(data.password);
		const user = await prisma.user.create({
			data: { name: data.name, email: data.email, address: data.address, password: passwordHash, role: Role.USER },
			select: { id: true, name: true, email: true, address: true, role: true },
		});
		const token = signToken({ id: user.id, role: user.role });
		return res.status(201).json({ user, token });
	} catch (e) {
		return next(e);
	}
});

router.post("/login", async (req, res, next) => {
	try {
		const data = loginSchema.parse(req.body);
		const user = await prisma.user.findUnique({ where: { email: data.email } });
		if (!user) return res.status(401).json({ error: "InvalidCredentials" });
		const ok = await argon2.verify(user.password, data.password);
		if (!ok) return res.status(401).json({ error: "InvalidCredentials" });
		const token = signToken({ id: user.id, role: user.role });
		return res.json({
			user: { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role },
			token,
		});
	} catch (e) {
		return next(e);
	}
});

router.post("/change-password", requireAuth, async (req, res, next) => {
	try {
		const data = changePasswordSchema.parse(req.body);
		const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
		if (!user) return res.status(404).json({ error: "UserNotFound" });
		const ok = await argon2.verify(user.password, data.oldPassword);
		if (!ok) return res.status(400).json({ error: "IncorrectOldPassword" });
		const newHash = await argon2.hash(data.newPassword);
		await prisma.user.update({ where: { id: user.id }, data: { password: newHash } });
		return res.json({ success: true });
	} catch (e) {
		return next(e);
	}
});

