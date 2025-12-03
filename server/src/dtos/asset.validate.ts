import { z } from "zod";
import { AssetStatus } from "../interfaces/asset.js";

export const createAssetSchema = z.object({
  name: z.string().min(1, "Asset name is required"),
  code: z.string().min(1, "Asset code is required"),
  price: z.coerce.number().int().positive("Price must be positive integer"),
  status: z.nativeEnum(AssetStatus).optional().default(AssetStatus.AVAILABLE),
});

export const updateAssetSchema = z.object({
  name: z.string().min(1, "Asset name is required").optional(),
  code: z.string().min(1, "Asset code is required").optional(),
  price: z.coerce
    .number()
    .int()
    .positive("Price must be positive integer")
    .optional(),
  status: z.nativeEnum(AssetStatus).optional(),
});

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
