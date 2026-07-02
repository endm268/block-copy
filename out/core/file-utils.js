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
exports.getConfig = getConfig;
exports.getName = getName;
exports.getWorkspaceRelativePath = getWorkspaceRelativePath;
exports.joinRelativePath = joinRelativePath;
exports.getExtension = getExtension;
exports.isEnvFile = isEnvFile;
exports.decodeUtf8 = decodeUtf8;
exports.appearsBinary = appearsBinary;
const vscode = __importStar(require("vscode"));
const defaults_1 = require("../config/defaults");
function getConfig() {
    const config = vscode.workspace.getConfiguration("blockCopy");
    return {
        includeEnvFiles: config.get("includeEnvFiles", true),
        maxFileSizeKB: config.get("maxFileSizeKB", 1024),
        maxTotalCharacters: config.get("maxTotalCharacters", 500000),
        excludeFolders: config.get("excludeFolders", defaults_1.defaultExcludeFolders),
        excludeFiles: config.get("excludeFiles", defaults_1.defaultExcludeFiles)
    };
}
function getName(uri) {
    const parts = uri.path.split("/").filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] ?? uri.path);
}
function getWorkspaceRelativePath(uri) {
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);
    if (!workspaceFolder) {
        return getName(uri);
    }
    return vscode.workspace.asRelativePath(uri, false).replace(/\\/g, "/");
}
function joinRelativePath(parent, name) {
    return parent ? `${parent}/${name}` : name;
}
function getExtension(fileName) {
    const index = fileName.lastIndexOf(".");
    return index > 0 ? fileName.slice(index).toLowerCase() : "";
}
function isEnvFile(fileName) {
    return fileName === ".env" || fileName.startsWith(".env.");
}
function decodeUtf8(bytes) {
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    catch {
        return undefined;
    }
}
function appearsBinary(content) {
    if (content.includes("\u0000")) {
        return true;
    }
    if (content.length === 0) {
        return false;
    }
    const sample = content.slice(0, 8000);
    let controlCharacters = 0;
    for (const char of sample) {
        const code = char.charCodeAt(0);
        const isAllowedControl = code === 9 || code === 10 || code === 13;
        if (code < 32 && !isAllowedControl) {
            controlCharacters++;
        }
    }
    return controlCharacters / sample.length > 0.02;
}
//# sourceMappingURL=file-utils.js.map