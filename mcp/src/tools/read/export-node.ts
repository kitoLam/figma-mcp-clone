import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import type { TaskManager } from "../../task-manager.js";
import { ExportNodeParamsSchema, type ExportNodeParams } from "../../shared/types/index.js";
import { safeToolProcessor } from "../safe-tool-processor.js";
import * as fs from "fs";
import * as path from "path";

export function exportNode(server: McpServer, taskManager: TaskManager) {
    server.tool(
        "export-node",
        "Export a Figma node as PNG/SVG/PDF/JPG and save it to disk. Returns the absolute file path.",
        ExportNodeParamsSchema.shape,
        async (params: ExportNodeParams) => {
            const taskResult = await taskManager.runTask("export-node", params);

            // Handle the task result and save to disk
            if (taskResult.isError) {
                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(taskResult.content)
                    }],
                    isError: true
                };
            }

            try {
                const { base64, fileName, mimeType, ...metadata } = taskResult.content as any;

                // Get export directory from env or use default
                const exportDir = process.env.EXPORT_DIR || path.join(process.cwd(), "exports");

                // Create directory if it doesn't exist
                if (!fs.existsSync(exportDir)) {
                    fs.mkdirSync(exportDir, { recursive: true });
                }

                // Generate unique filename with timestamp to avoid collisions
                const timestamp = Date.now();
                const uniqueFileName = `${timestamp}_${fileName}`;
                const filePath = path.join(exportDir, uniqueFileName);

                // Decode base64 and write to file
                const buffer = Buffer.from(base64, "base64");
                fs.writeFileSync(filePath, buffer);

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify({
                            ...metadata,
                            filePath: path.resolve(filePath),
                            fileName: uniqueFileName,
                            mimeType: mimeType
                        })
                    }],
                    isError: false
                };
            } catch (error) {
                return {
                    content: [{
                        type: "text",
                        text: error instanceof Error ? error.message : "Failed to save file"
                    }],
                    isError: true
                };
            }
        }
    );
}
