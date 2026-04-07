import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { listQuerySchema, ratingSchema } from "../validation/schemas.js";
import { requireAuth } from "../middleware/auth.js";

export const router = Router();

router.get("/", async (req, res, next) => {
	try {
		const query = listQuerySchema.parse(req.query);
		const page = query.page || 1;
		const pageSize = query.pageSize || 20;
		const skip = (page - 1) * pageSize;
		const where = {
			AND: [
				query.q
					? {
							OR: [
								{ name: { contains: query.q, mode: "insensitive" } },
								{ address: { contains: query.q, mode: "insensitive" } },
							],
					  }
					: {},
				query.name ? { name: { contains: query.name, mode: "insensitive" } } : {},
				query.address ? { address: { contains: query.address, mode: "insensitive" } } : {},
			],
		};
		const orderBy = query.sortBy
			? { [query.sortBy]: query.order === "desc" ? "desc" : "asc" }
			: { createdAt: "desc" as const };
		const [total, items] = await Promise.all([
			prisma.store.count({ where }),
			prisma.store.findMany({
				where,
				orderBy,
				skip,
				take: pageSize,
			}),
		]);
		// Prisma doesn't have virtual aggregate include; compute manually
		const storeIds = items.map((s) => s.id);
		const aggregates = await prisma.rating.groupBy({
			by: ["storeId"],
			where: { storeId: { in: storeIds } },
			_avg: { value: true },
			_count: { _all: true },
		});
		const userId = (req as any).user?.id as string | undefined;
		const userRatings = userId
			? await prisma.rating.findMany({ where: { userId, storeId: { in: storeIds } } })
			: [];
		const itemsWithAgg = items.map((s) => {
			const agg = aggregates.find((a) => a.storeId === s.id);
			const ur = userRatings.find((r) => r.storeId === s.id);
			return {
				id: s.id,
				name: s.name,
				email: s.email,
				address: s.address,
				averageRating: agg?._avg.value ?? null,
				totalRatings: agg?._count._all ?? 0,
				userRating: ur?.value ?? null,
			};
		});
		return res.json({ total, page, pageSize, items: itemsWithAgg });
	} catch (e) {
		return next(e);
	}
});

router.post("/:storeId/rating", requireAuth, async (req, res, next) => {
	try {
		const { storeId } = req.params;
		const { value } = ratingSchema.parse(req.body);
		// upsert user's rating
		const rating = await prisma.rating.upsert({
			where: { userId_storeId: { userId: req.user!.id, storeId } },
			create: { userId: req.user!.id, storeId, value },
			update: { value },
		});
		return res.status(201).json({ rating });
	} catch (e) {
		return next(e);
	}
});

