"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatMarkdown = formatMarkdown;
const detect_language_1 = require("./detect-language");
function formatMarkdown(rootName, tree, files, skipped) {
    const sections = [
        "# Block Copy",
        "",
        `Root: \`${rootName}\``,
        "",
        "## Tree",
        "",
        "```txt",
        tree,
        "```",
        "",
        "## Files",
        ""
    ];
    for (const file of files) {
        const fence = getFence(file.content);
        sections.push(`### \`${getDisplayPath(rootName, file.relativePath)}\``, "", `${fence}${(0, detect_language_1.detectLanguage)(file.relativePath)}`, file.content, fence, "");
    }
    if (skipped.length > 0) {
        sections.push("## Skipped", "");
        for (const file of skipped) {
            sections.push(`- \`${getDisplayPath(rootName, file.relativePath)}\` — ${file.reason}`);
        }
        sections.push("");
    }
    return sections.join("\n");
}
function getFence(content) {
    const matches = content.match(/`+/g) ?? [];
    const longest = matches.reduce((length, match) => Math.max(length, match.length), 2);
    return "`".repeat(longest + 1);
}
function getDisplayPath(rootName, relativePath) {
    return `${rootName}/${relativePath}`;
}
//# sourceMappingURL=format-markdown.js.map