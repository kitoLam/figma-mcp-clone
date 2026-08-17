import z from "zod";

export const ExportNodeParamsSchema = z.object({
    nodeId: z.string().regex(/^\d+:\d+$/).describe("Node ID to export (format: page:node)"),
    format: z.enum(["PNG", "JPG", "SVG", "PDF"]).default("PNG").describe("Export format"),
    scale: z.number().min(0.01).max(4).default(1).describe("Export scale (0.01-4x, applies to PNG/JPG)"),
    svgOutlineText: z.boolean().optional().describe("Whether to outline text in SVG exports"),
    svgIdAttribute: z.boolean().optional().describe("Whether to include id attributes in SVG exports")
});

export type ExportNodeParams = z.infer<typeof ExportNodeParamsSchema>;
