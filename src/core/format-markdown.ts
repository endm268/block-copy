import { IncludedFile, SkippedFile } from "./file-utils";
import { detectLanguage } from "./detect-language";

export function formatMarkdown(rootName: string, tree: string, files: IncludedFile[], skipped: SkippedFile[]): string {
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

    sections.push(
      `### \`${getDisplayPath(rootName, file.relativePath)}\``,
      "",
      `${fence}${detectLanguage(file.relativePath)}`,
      file.content,
      fence,
      ""
    );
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

export function formatSingleFileMarkdown(file: IncludedFile): string {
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
    `${fence}${detectLanguage(file.relativePath)}`,
    file.content,
    fence,
    ""
  ].join("\n");
}

export function formatTreeOnlyMarkdown(rootName: string, tree: string, skipped: SkippedFile[]): string {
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

function getFence(content: string): string {
  const matches = content.match(/`+/g) ?? [];
  const longest = matches.reduce((length, match) => Math.max(length, match.length), 2);

  return "`".repeat(longest + 1);
}

function getDisplayPath(rootName: string, relativePath: string): string {
  return `${rootName}/${relativePath}`;
}
