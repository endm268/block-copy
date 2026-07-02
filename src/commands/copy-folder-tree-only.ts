import * as vscode from "vscode";
import { buildTree } from "../core/build-tree";
import { collectTreeFiles, getRootName } from "../core/collect-files";
import { formatTreeOnlyMarkdown } from "../core/format-markdown";
import { getConfig } from "../core/file-utils";

export async function copyFolderTreeOnly(folderUri?: vscode.Uri): Promise<void> {
  if (!folderUri) {
    vscode.window.showErrorMessage("No folder selected.");
    return;
  }

  try {
    const stat = await vscode.workspace.fs.stat(folderUri);

    if (stat.type !== vscode.FileType.Directory) {
      vscode.window.showInformationMessage("Block Copy: Folder skipped: not a folder.");
      return;
    }

    const config = getConfig();
    const rootName = getRootName(folderUri);
    const result = await collectTreeFiles(folderUri, config);
    const tree = buildTree(rootName, result.files);
    const markdown = formatTreeOnlyMarkdown(rootName, tree, result.skipped);

    if (markdown.length > config.maxTotalCharacters) {
      const answer = await vscode.window.showWarningMessage(
        "The generated block is large. Copy anyway?",
        { modal: true },
        "Copy",
        "Cancel"
      );

      if (answer !== "Copy") {
        return;
      }
    }

    await vscode.env.clipboard.writeText(markdown);
    vscode.window.showInformationMessage(`Block Copy: Copied tree for ${rootName}.`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Block Copy: ${message}`);
  }
}
