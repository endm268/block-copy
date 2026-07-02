"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.binaryExtensions = exports.defaultExcludeFiles = exports.defaultExcludeFolders = void 0;
exports.defaultExcludeFolders = [
    "node_modules",
    ".git",
    ".next",
    "dist",
    "build",
    "coverage",
    ".cache",
    ".turbo",
    ".vercel",
    "__pycache__",
    ".venv",
    "venv",
    "vendor",
    ".idea",
    ".vscode"
];
exports.defaultExcludeFiles = [
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "composer.lock",
    "poetry.lock"
];
exports.binaryExtensions = new Set([
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".ico",
    ".pdf",
    ".zip",
    ".rar",
    ".7z",
    ".exe",
    ".dll",
    ".so",
    ".dmg",
    ".mp4",
    ".mp3",
    ".wav",
    ".sqlite",
    ".db"
]);
//# sourceMappingURL=defaults.js.map