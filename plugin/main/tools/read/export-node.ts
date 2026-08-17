import { ExportNodeParams } from "@shared/types";
import { ToolResult } from "../tool-result";

export async function exportNode(args: ExportNodeParams): Promise<ToolResult> {
    const node = await figma.getNodeByIdAsync(args.nodeId);
    if (!node) {
        return {
            isError: true,
            content: "Node not found"
        };
    }

    // Check if node supports export
    if (!("exportAsync" in node)) {
        return {
            isError: true,
            content: `Node type ${node.type} cannot be exported`
        };
    }

    try {
        let exportSettings: ExportSettings;

        // Build appropriate export settings based on format
        if (args.format === "PNG" || args.format === "JPG") {
            exportSettings = {
                format: args.format,
                constraint: { type: "SCALE", value: args.scale }
            };
        } else if (args.format === "SVG") {
            exportSettings = {
                format: "SVG",
                ...(args.svgOutlineText !== undefined && { svgOutlineText: args.svgOutlineText }),
                ...(args.svgIdAttribute !== undefined && { svgIdAttribute: args.svgIdAttribute })
            };
        } else {
            // PDF
            exportSettings = {
                format: "PDF"
            };
        }

        // Export the node
        const bytes = await (node as ExportMixin).exportAsync(exportSettings);

        // Convert to base64 (figma.base64Encode is available in plugin environment)
        const base64 = figma.base64Encode(bytes);

        // Determine MIME type
        const mimeTypes: Record<string, string> = {
            "PNG": "image/png",
            "JPG": "image/jpeg",
            "SVG": "image/svg+xml",
            "PDF": "application/pdf"
        };

        // Generate filename suggestion
        const extension = args.format.toLowerCase();
        const sanitizedName = node.name.replace(/[^a-zA-Z0-9-_]/g, "_");
        const fileName = `${sanitizedName}.${extension}`;

        return {
            isError: false,
            content: {
                nodeId: args.nodeId,
                nodeName: node.name,
                nodeType: node.type,
                format: args.format,
                sizeBytes: bytes.length,
                mimeType: mimeTypes[args.format],
                fileName: fileName,
                base64: base64
            }
        };
    } catch (error) {
        return {
            isError: true,
            content: error instanceof Error ? error.message : "Export failed"
        };
    }
}
