"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.copyFileAsMarkdown = copyFileAsMarkdown;
const vscode = __importStar(require("vscode"));
const collect_files_1 = require("../core/collect-files");
const format_markdown_1 = require("../core/format-markdown");
const file_utils_1 = require("../core/file-utils");
async function copyFileAsMarkdown(fileUri) {
    if (!fileUri) {
        vscode.window.showErrorMessage("No file selected.");
        return;
    }
    try {
        const stat = await vscode.workspace.fs.stat(fileUri);
        if (stat.type !== vscode.FileType.File) {
            vscode.window.showInformationMessage("Block Copy: File skipped: not a file.");
            return;
        }
        const config = (0, file_utils_1.getConfig)();
        const relativePath = (0, file_utils_1.getWorkspaceRelativePath)(fileUri);
        const result = await (0, collect_files_1.readFileIfReadable)(fileUri, (0, file_utils_1.getName)(fileUri), relativePath, config);
        if (result.skipped) {
            vscode.window.showInformationMessage(`Block Copy: File skipped: ${result.skipped.reason}.`);
            return;
        }
        if (!result.file) {
            vscode.window.showInformationMessage("Block Copy: File skipped: file not readable.");
            return;
        }
        const markdown = (0, format_markdown_1.formatSingleFileMarkdown)(result.file);
        if (markdown.length > config.maxTotalCharacters) {
            const answer = await vscode.window.showWarningMessage("The generated block is large. Copy anyway?", { modal: true }, "Copy", "Cancel");
            if (answer !== "Copy") {
                return;
            }
        }
        await vscode.env.clipboard.writeText(markdown);
        vscode.window.showInformationMessage(`Block Copy: Copied file ${relativePath}, ${markdown.length.toLocaleString()} characters.`);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`Block Copy: ${message}`);
    }
}
//# sourceMappingURL=copy-file-as-markdown.js.map