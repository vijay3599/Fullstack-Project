import { Router } from "express";
import { prisma } from "../db/prisma";
import { createStoreSchema, createUserByAdminSchema, listQuerySchema } from "../validation/schemas.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Role } from "@prisma/client";
import argon2 from "argon2";

export const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN));

router.get("/dashboard", async (_req, res, next) => {
	try {
		const [users, stores, ratings] = await Promise.all([
			prisma.user.count(),
			prisma.store.count(),
			prisma.rating.count(),
		]);
		return res.json({ totalUsers: users, totalStores: stores, totalRatings: ratings });
	} catch (e) {
		return next(e);
	}
});

router.post("/users", async (req, res, next) => {
	try {
		const data = createUserByAdminSchema.parse(req.body);
		const existing = await prisma.user.findUnique({ where: { email: data.email } });
		if (existing) return res.status(409).json({ error: "EmailAlreadyUsed" });
		const password = await argon2.hash(data.password);
		const user = await prisma.user.create({
			data: { name: data.name, email: data.email, address: data.address, password, role: data.role as Role },
			select: { id: true, name: true, email: true, address: true, role: true },
		});
		return res.status(201).json({ user });
	} catch (e) {
		return next(e);
	}
});

router.get("/users", async (req, res, next) => {
	try {
		const q = listQuerySchema.parse(req.query);
		const where = {
			AND: [
				q.q
					? {
							OR: [
								{ name: { contains: q.q, mode: "insensitive" } },
								{ email: { contains: q.q, mode: "insensitive" } },
								{ address: { contains: q.q, mode: "insensitive" } },
							],
					  }
					: {},
				q.name ? { name: { contains: q.name, mode: "insensitive" } } : {},
				q.email ? { email: { contains: q.email, mode: "insensitive" } } : {},
				q.address ? { address: { contains: q.address, mode: "insensitive" } } : {},
				q.role ? { role: q.role as Role } : {},
			],
		};
		const orderBy = q.sortBy
			? { [q.sortBy]: q.order === "desc" ? "desc" : "asc" }
			: { createdAt: "desc" as const };
		const page = q.page || 1;
		const pageSize = q.pageSize || 20;
		const skip = (page - 1) * pageSize;
		const [total, items] = await Promise.all([
			prisma.user.count({ where }),
			prisma.user.findMany({
				where,
				orderBy,
				skip,
				take: pageSize,
				select: { id: true, name: true, email: true, address: true, role: true },
			}),
		]);
		return res.json({ total, page, pageSize, items });
	} catch (e) {
		return next(e);
	}
});

router.get("/users/:userId", async (req, res, next) => {
	try {
		const { userId } = req.params;
		const user = await prisma.user.findUnique({
			where: { id: userId },
			select: { id: true, name: true, email: true, address: true, role: true, store: { select: { id: true } } },
		});
		if (!user) return res.status(404).json({ error: "UserNotFound" });
		let ownerAverage: number | null = null;
		if (user.role === Role.OWNER && user.store?.id) {
			const agg = await prisma.rating.aggregate({
				where: { storeId: user.store.id },
				_avg: { value: true },
			});
			ownerAverage = agg._avg.value ?? null;
		}
		return res.json({ user, ownerAverage });
	} catch (e) {
		return next(e);
	}
});

router.post("/stores", async (req, res, next) => {
	try {
		const data = createStoreSchema.parse(req.body);
		// If ownerId provided, ensure user exists and is OWNER
		let ownerId: string | undefined = undefined;
		if (data.ownerId) {
			const owner = await prisma.user.findUnique({ where: { id: data.ownerId } });
			if (!owner) return res.status(400).json({ error: "OwnerNotFound" });
			if (owner.role !== Role.OWNER) return res.status(400).json({ error: "UserNotOwnerRole" });
			ownerId = owner.id;
		}
		const store = await prisma.store.create({
			data: { name: data.name, email: data.email, address: data.address, ownerId },
		});
		return res.status(201).json({ store });
	} catch (e) {
		return next(e);
	}
});

router.get("/stores", async (req, res, next) => {
	try {
		const q = listQuerySchema.parse(req.query);
		const where = {
			AND: [
				q.q
					? {
							OR: [
								{ name: { contains: q.q, mode: "insensitive" } },
								{ email: { contains: q.q, mode: "insensitive" } },
								{ address: { contains: q.q, mode: "insensitive" } },
							],
					  }
					: {},
				q.name ? { name: { contains: q.name, mode: "insensitive" } } : {},
				q.email ? { email: { contains: q.email, mode: "insensitive" } } : {},
				q.address ? { address: { contains: q.address, mode: "insensitive" } } : {},
			],
		};
		const orderBy = q.sortBy
			? { [q.sortBy]: q.order === "desc" ? "desc" : "asc" }
			: { createdAt: "desc" as const };
		const page = q.page || 1;
		const pageSize = q.pageSize || 20;
		const skip = (page - 1) * pageSize;
		const [total, items] = await Promise.all([
			prisma.store.count({ where }),
			prisma.store.findMany({
				where,
				orderBy,
				skip,
				take: pageSize,
				select: { id: true, name: true, email: true, address: true, ownerId: true },
			}),
		]);
		const storeIds = items.map((s) => s.id);
		const aggregates = await prisma.rating.groupBy({
			by: ["storeId"],
			where: { storeId: { in: storeIds } },
			_avg: { value: true },
			_count: { _all: true },
		});
		const withAgg = items.map((s) => {
			const agg = aggregates.find((a) => a.storeId === s.id);
			return {
				...s,
				averageRating: agg?._avg.value ?? null,
				totalRatings: agg?._count._all ?? 0,
			};
		});
		return res.json({ total, page, pageSize, items: withAgg });
	} catch (e) {
		return next(e);
	}
});

