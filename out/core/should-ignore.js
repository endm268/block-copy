"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shouldIgnoreFolder = shouldIgnoreFolder;
exports.getFileIgnoreReason = getFileIgnoreReason;
const defaults_1 = require("../config/defaults");
const file_utils_1 = require("./file-utils");
function shouldIgnoreFolder(name, config) {
    return config.excludeFolders.includes(name);
}
function getFileIgnoreReason(name, config) {
    if (config.excludeFiles.includes(name)) {
        return "excluded file";
    }
    if (!config.includeEnvFiles && (0, file_utils_1.isEnvFile)(name)) {
        return "env file excluded by setting";
    }
    if (defaults_1.binaryExtensions.has((0, file_utils_1.getExtension)(name))) {
        return "binary file";
    }
    return undefined;
}
//# sourceMappingURL=should-ignore.js.map