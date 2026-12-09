import { NextResponse } from "next/server";
import { z } from "zod";

const languageMapSchema = z.object({
	en: z.string().optional().default(""),
	tl: z.string().optional().default(""),
	pa: z.string().optional().default(""),
	ar: z.string().optional().default(""),
	es: z.string().optional().default(""),
}).optional();

export const createServiceSchema = z.object({
	name: z.string().min(1, "Service name is required"),
	description: z.string().optional().default(""),
	durationMin: z.number().int().min(15, "Duration must be at least 15 minutes"),
	priceCents: z.number().int().min(0, "Price cannot be negative"),
	depositCents: z.number().int().min(0, "Deposit cannot be negative"),
	category: z.string().min(1, "Category is required"),
	sortOrder: z.number().int().optional().default(0),
	active: z.boolean().optional().default(true),
	photos: z.array(z.string().url("Please enter valid image URLs")).max(5, "Maximum of 5 photos allowed").optional().default([]),
	slug: z.string().optional().default(""),
	metaTitle: z.string().optional().default(""),
	metaDescription: z.string().optional().default(""),
	keywords: z.string().optional().default(""),
	nameTranslations: languageMapSchema,
	descriptionTranslations: languageMapSchema,
});

const partialLanguageMapSchema = z.object({
	en: z.string().optional(),
	tl: z.string().optional(),
	pa: z.string().optional(),
	ar: z.string().optional(),
	es: z.string().optional(),
}).optional();

/**
 * Updates only touch the fields that were sent. No defaults here: a default of "" used to
 * wipe a service's slug, SEO fields and translations whenever a client (the active toggle,
 * or the editor) saved without them, which unlinked the powder brows pages from their service.
 */
export const updateServiceSchema = z.object({
	id: z.string().min(1, "Service ID is required"),
	name: z.string().min(1, "Service name is required").optional(),
	description: z.string().optional(),
	durationMin: z.number().int().min(15, "Duration must be at least 15 minutes").optional(),
	priceCents: z.number().int().min(0, "Price cannot be negative").optional(),
	depositCents: z.number().int().min(0, "Deposit cannot be negative").optional(),
	category: z.string().min(1, "Category is required").optional(),
	sortOrder: z.number().int().optional(),
	active: z.boolean().optional(),
	photos: z.array(z.string().url("Please enter valid image URLs")).max(5, "Maximum of 5 photos allowed").optional(),
	slug: z.string().optional(),
	metaTitle: z.string().optional(),
	metaDescription: z.string().optional(),
	keywords: z.string().optional(),
	nameTranslations: partialLanguageMapSchema,
	descriptionTranslations: partialLanguageMapSchema,
});

/** Drop undefined keys so `$set` never receives them. */
export function definedOnly<T extends Record<string, unknown>>(data: T): Partial<T> {
	return Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)) as Partial<T>;
}

export function withValidation<T>(schema: z.Schema<T>, handler: (req: Request, validatedData: T) => Promise<NextResponse>) {
	return async (req: Request): Promise<NextResponse> => {
		try {
			const clonedReq = req.clone();
			const body = await clonedReq.json();
			const validatedData = schema.parse(body);
			return handler(req, validatedData);
		} catch (err: any) {
			if (err instanceof z.ZodError) {
				return NextResponse.json({ error: err.issues[0]?.message || "Validation error" }, { status: 400 });
			}
			return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
		}
	};
}
