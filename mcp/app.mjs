import * as z from 'zod/v4';
import { comicMcpPort } from './port.mjs';

export const app = "comic-translation";
export const prefix = "comictranslate";
export const port = comicMcpPort;
export const operation = "process_page";
export const description = "Run extract, render_original, or refine against the selected page and current UI settings. Inspect extracted translations before requesting image generation. render_original reports the auto-review status.";
export const input = z.object({ action: z.enum(["extract", "render_original", "refine"]) }).strict();
export const output = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("source"), fileName: z.string().min(1).max(255),
    width: z.number().int().positive(), height: z.number().int().positive(),
    sha256: z.string().regex(/^[0-9a-f]{64}$/) }).strict(),
  z.object({ kind: z.literal("translations"), targetLanguage: z.string().min(1).max(40),
    rows: z.array(z.object({ original: z.string().max(5000), translated: z.string().max(5000) }).strict()).max(300) }).strict(),
  z.object({ kind: z.literal("image"), model: z.string().max(200), imageData: z.string().min(1).max(25_000_000),
    reviewStatus: z.enum(['passed', 'repaired', 'unresolved', 'unverified', 'disabled']).optional() }).strict(),
]);
