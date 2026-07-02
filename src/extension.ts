import * as vscode from "vscode";
import { copyFolderAsMarkdown } from "./commands/copy-folder-as-markdown";

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand(
    "blockCopy.copyFolderAsMarkdown",
    copyFolderAsMarkdown
  );

  context.subscriptions.push(disposable);
}

export function deactivate(): void {}
