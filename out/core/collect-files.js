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
exports.collectFiles = collectFiles;
exports.getRootName = getRootName;
const vscode = __importStar(require("vscode"));
const file_utils_1 = require("./file-utils");
const should_ignore_1 = require("./should-ignore");
async function collectFiles(rootUri, config) {
    const files = [];
    const skipped = [];
    await walkFolder(rootUri, "", config, files, skipped);
    files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
    skipped.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
    return { files, skipped };
}
async function walkFolder(folderUri, relativeFolder, config, files, skipped) {
    let entries;
    try {
        entries = await vscode.workspace.fs.readDirectory(folderUri);
    }
    catch {
        if (relativeFolder) {
            skipped.push({ relativePath: relativeFolder, reason: "folder not readable" });
        }
        return;
    }
    entries.sort(([aName, aType], [bName, bType]) => {
        if (aType !== bType) {
            return aType === vscode.FileType.Directory ? -1 : 1;
        }
        return aName.localeCompare(bName);
    });
    for (const [name, type] of entries) {
        const relativePath = (0, file_utils_1.joinRelativePath)(relativeFolder, name);
        const childUri = vscode.Uri.joinPath(folderUri, name);
        if (type === vscode.FileType.Directory) {
            if ((0, should_ignore_1.shouldIgnoreFolder)(name, config)) {
                skipped.push({ relativePath: `${relativePath}/`, reason: "ignored folder" });
            }
            else {
                await walkFolder(childUri, relativePath, config, files, skipped);
            }
            continue;
        }
        if (type === vscode.FileType.File) {
            await includeFileIfReadable(childUri, name, relativePath, config, files, skipped);
        }
    }
}
async function includeFileIfReadable(uri, name, relativePath, config, files, skipped) {
    const ignoreReason = (0, should_ignore_1.getFileIgnoreReason)(name, config);
    if (ignoreReason) {
        skipped.push({ relativePath, reason: ignoreReason });
        return;
    }
    try {
        const stat = await vscode.workspace.fs.stat(uri);
        const maxBytes = config.maxFileSizeKB * 1024;
        if (stat.size > maxBytes) {
            skipped.push({ relativePath, reason: "file too large" });
            return;
        }
        const bytes = await vscode.workspace.fs.readFile(uri);
        const content = (0, file_utils_1.decodeUtf8)(bytes);
        if (content === undefined || (0, file_utils_1.appearsBinary)(content)) {
            skipped.push({ relativePath, reason: "binary file" });
            return;
        }
        files.push({ uri, relativePath, content });
    }
    catch {
        skipped.push({ relativePath, reason: "file not readable" });
    }
}
function getRootName(rootUri) {
    return (0, file_utils_1.getName)(rootUri);
}
//# sourceMappingURL=collect-files.js.map