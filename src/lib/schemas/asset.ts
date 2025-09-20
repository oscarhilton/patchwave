import { z } from "zod";

export const uploadAssetSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  size: z.number().min(1),
  graphId: z.string().optional(),
});

export const getAssetSchema = z.object({
  id: z.string(),
});

export const deleteAssetSchema = z.object({
  id: z.string(),
});

export const listAssetsSchema = z.object({
  graphId: z.string().optional(),
  limit: z.number().min(1).max(100).default(10),
  offset: z.number().min(0).default(0),
});

export type UploadAssetInput = z.infer<typeof uploadAssetSchema>;
export type GetAssetInput = z.infer<typeof getAssetSchema>;
export type DeleteAssetInput = z.infer<typeof deleteAssetSchema>;
export type ListAssetsInput = z.infer<typeof listAssetsSchema>;
