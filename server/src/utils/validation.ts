import { z } from "zod";

export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const messages = result.error.issues
      .map((issue) => issue.message)
      .join(", ");
    throw new Error(`Validation error: ${messages}`);
  }
  return result.data;
}
