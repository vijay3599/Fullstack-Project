import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Role } from "@prisma/client";

export const router = Router();

router.use(requireAuth, requireRole(Role.OWNER));

router.get("/dashboard", async (req, res, next) => {
	try {
		// find owner's store
		const store = await prisma.store.findFirst({ where: { ownerId: req.user!.id } });
		if (!store) return res.status(404).json({ error: "OwnerStoreNotFound" });
		const [agg, raters] = await Promise.all([
			prisma.rating.aggregate({ where: { storeId: store.id }, _avg: { value: true }, _count: { _all: true } }),
			prisma.rating.findMany({
				where: { storeId: store.id },
				include: { user: { select: { id: true, name: true, email: true, address: true } } },
				orderBy: { updatedAt: "desc" },
			}),
		]);
		return res.json({
			store: { id: store.id, name: store.name, address: store.address },
			averageRating: agg._avg.value ?? null,
			totalRatings: agg._count._all ?? 0,
			raters: raters.map((r) => ({ id: r.user.id, name: r.user.name, email: r.user.email, address: r.user.address, value: r.value })),
		});
	} catch (e) {
		return next(e);
	}
});

