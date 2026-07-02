"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectLanguage = detectLanguage;
const file_utils_1 = require("./file-utils");
const languageByExtension = {
    ".ts": "ts",
    ".tsx": "tsx",
    ".js": "js",
    ".jsx": "jsx",
    ".py": "python",
    ".php": "php",
    ".xml": "xml",
    ".json": "json",
    ".md": "md",
    ".html": "html",
    ".css": "css",
    ".scss": "scss",
    ".sh": "bash"
};
function detectLanguage(relativePath) {
    const fileName = relativePath.split("/").pop() ?? relativePath;
    if ((0, file_utils_1.isEnvFile)(fileName)) {
        return "dotenv";
    }
    return languageByExtension[(0, file_utils_1.getExtension)(fileName)] ?? "text";
}
//# sourceMappingURL=detect-language.js.map