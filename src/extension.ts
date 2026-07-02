import * as vscode from "vscode";
import { copyFileAsMarkdown } from "./commands/copy-file-as-markdown";
import { copyFolderAsMarkdown } from "./commands/copy-folder-as-markdown";
import { copyFolderTreeOnly } from "./commands/copy-folder-tree-only";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("blockCopy.copyFolderAsMarkdown", copyFolderAsMarkdown),
    vscode.commands.registerCommand("blockCopy.copyFolderTreeOnly", copyFolderTreeOnly),
    vscode.commands.registerCommand("blockCopy.copyFileAsMarkdown", copyFileAsMarkdown)
  );
}

export function deactivate(): void {}
