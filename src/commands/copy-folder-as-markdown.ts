import * as vscode from "vscode";
import { buildTree } from "../core/build-tree";
import { collectFiles, getRootName } from "../core/collect-files";
import { formatMarkdown } from "../core/format-markdown";
import { getConfig } from "../core/file-utils";

export async function copyFolderAsMarkdown(folderUri?: vscode.Uri): Promise<void> {
  if (!folderUri) {
    vscode.window.showErrorMessage("No folder selected.");
    return;
  }

  try {
    const config = getConfig();
    const rootName = getRootName(folderUri);
    const result = await collectFiles(folderUri, config);

    if (result.files.length === 0) {
      vscode.window.showInformationMessage("Block Copy: No readable files found.");
      return;
    }

    const tree = buildTree(rootName, result.files);
    const markdown = formatMarkdown(rootName, tree, result.files, result.skipped);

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
    vscode.window.showInformationMessage(
      `Block Copy: Copied ${result.files.length} files, ${markdown.length.toLocaleString()} characters.`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Block Copy: ${message}`);
  }
}
