import { z } from "zod";

const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

export const nameSchema = z.string().min(20).max(60);
export const addressSchema = z.string().max(400);
export const emailSchema = z.string().email();
export const passwordSchema = z.string().regex(passwordRegex, {
	message: "Password must be 8-16 chars, include uppercase and special char",
});

export const signupSchema = z.object({
	name: nameSchema,
	email: emailSchema,
	address: addressSchema,
	password: passwordSchema,
});

export const loginSchema = z.object({
	email: emailSchema,
	password: z.string().min(1),
});

export const changePasswordSchema = z.object({
	oldPassword: z.string().min(1),
	newPassword: passwordSchema,
});

export const createStoreSchema = z.object({
	name: z.string().min(1).max(100),
	email: emailSchema,
	address: addressSchema,
	ownerId: z.string().optional().nullable(),
});

export const createUserByAdminSchema = z.object({
	name: nameSchema,
	email: emailSchema,
	address: addressSchema,
	password: passwordSchema,
	role: z.enum(["ADMIN", "USER", "OWNER"]),
});

export const ratingSchema = z.object({
	value: z.number().int().min(1).max(5),
});

export const listQuerySchema = z.object({
	q: z.string().optional(),
	name: z.string().optional(),
	email: z.string().optional(),
	address: z.string().optional(),
	role: z.enum(["ADMIN", "USER", "OWNER"]).optional(),
	sortBy: z.enum(["name", "email", "address", "createdAt"]).optional(),
	order: z.enum(["asc", "desc"]).optional(),
	page: z.coerce.number().int().min(1).optional(),
	pageSize: z.coerce.number().int().min(1).max(100).optional(),
});

