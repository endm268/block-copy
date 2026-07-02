import * as vscode from "vscode";
import { readFileIfReadable } from "../core/collect-files";
import { formatSingleFileMarkdown } from "../core/format-markdown";
import { getConfig, getName, getWorkspaceRelativePath } from "../core/file-utils";

export async function copyFileAsMarkdown(fileUri?: vscode.Uri): Promise<void> {
  if (!fileUri) {
    vscode.window.showErrorMessage("No file selected.");
    return;
  }

  try {
    const stat = await vscode.workspace.fs.stat(fileUri);

    if (stat.type !== vscode.FileType.File) {
      vscode.window.showInformationMessage("Block Copy: File skipped: not a file.");
      return;
    }

    const config = getConfig();
    const relativePath = getWorkspaceRelativePath(fileUri);
    const result = await readFileIfReadable(fileUri, getName(fileUri), relativePath, config);

    if (result.skipped) {
      vscode.window.showInformationMessage(`Block Copy: File skipped: ${result.skipped.reason}.`);
      return;
    }

    if (!result.file) {
      vscode.window.showInformationMessage("Block Copy: File skipped: file not readable.");
      return;
    }

    const markdown = formatSingleFileMarkdown(result.file);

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
      `Block Copy: Copied file ${relativePath}, ${markdown.length.toLocaleString()} characters.`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Block Copy: ${message}`);
  }
}
