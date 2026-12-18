import { NextResponse } from "next/server";
import { z } from "zod";

export const releaseHoldSchema = z.object({
  holdToken: z.string().min(20, "Invalid hold token"),
});

export type ReleaseHoldInput = z.infer<typeof releaseHoldSchema>;

export function withValidation<T>(
  schema: z.Schema<T>,
  handler: (req: Request, validatedData: T) => Promise<NextResponse>,
) {
  return async (req: Request): Promise<NextResponse> => {
    try {
      const body = await req.json();
      const validatedData = schema.parse(body);
      return handler(req, validatedData);
    } catch (err: unknown) {
      if (err instanceof z.ZodError) {
        return NextResponse.json(
          { error: err.issues[0]?.message || "Validation error" },
          { status: 400 },
        );
      }
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
  };
}
