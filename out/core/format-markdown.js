"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatMarkdown = formatMarkdown;
exports.formatSingleFileMarkdown = formatSingleFileMarkdown;
exports.formatTreeOnlyMarkdown = formatTreeOnlyMarkdown;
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
function formatSingleFileMarkdown(file) {
    const fence = getFence(file.content);
    return [
        "# Block Copy",
        "",
        `File: \`${file.relativePath}\``,
        "",
        "## Files",
        "",
        `### \`${file.relativePath}\``,
        "",
        `${fence}${(0, detect_language_1.detectLanguage)(file.relativePath)}`,
        file.content,
        fence,
        ""
    ].join("\n");
}
function formatTreeOnlyMarkdown(rootName, tree, skipped) {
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
        ""
    ];
    if (skipped.length > 0) {
        sections.push("## Skipped", "");
        for (const file of skipped) {
            sections.push(`* \`${getDisplayPath(rootName, file.relativePath)}\` \u2014 ${file.reason}`);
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