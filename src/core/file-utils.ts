import * as vscode from "vscode";
import { defaultExcludeFiles, defaultExcludeFolders } from "../config/defaults";

export interface BlockCopyConfig {
  includeEnvFiles: boolean;
  maxFileSizeKB: number;
  maxTotalCharacters: number;
  excludeFolders: string[];
  excludeFiles: string[];
}

export interface IncludedFile {
  uri: vscode.Uri;
  relativePath: string;
  content: string;
}

export interface SkippedFile {
  relativePath: string;
  reason: string;
}

export interface FileReadResult {
  file?: IncludedFile;
  skipped?: SkippedFile;
}

export function getConfig(): BlockCopyConfig {
  const config = vscode.workspace.getConfiguration("blockCopy");

  return {
    includeEnvFiles: config.get<boolean>("includeEnvFiles", true),
    maxFileSizeKB: config.get<number>("maxFileSizeKB", 1024),
    maxTotalCharacters: config.get<number>("maxTotalCharacters", 500000),
    excludeFolders: config.get<string[]>("excludeFolders", defaultExcludeFolders),
    excludeFiles: config.get<string[]>("excludeFiles", defaultExcludeFiles)
  };
}

export function getName(uri: vscode.Uri): string {
  const parts = uri.path.split("/").filter(Boolean);
  return decodeURIComponent(parts[parts.length - 1] ?? uri.path);
}

export function getWorkspaceRelativePath(uri: vscode.Uri): string {
  const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);

  if (!workspaceFolder) {
    return getName(uri);
  }

  return vscode.workspace.asRelativePath(uri, false).replace(/\\/g, "/");
}

export function joinRelativePath(parent: string, name: string): string {
  return parent ? `${parent}/${name}` : name;
}

export function getExtension(fileName: string): string {
  const index = fileName.lastIndexOf(".");
  return index > 0 ? fileName.slice(index).toLowerCase() : "";
}

export function isEnvFile(fileName: string): boolean {
  return fileName === ".env" || fileName.startsWith(".env.");
}

export function decodeUtf8(bytes: Uint8Array): string | undefined {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

export function appearsBinary(content: string): boolean {
  if (content.includes("\u0000")) {
    return true;
  }

  if (content.length === 0) {
    return false;
  }

  const sample = content.slice(0, 8000);
  let controlCharacters = 0;

  for (const char of sample) {
    const code = char.charCodeAt(0);
    const isAllowedControl = code === 9 || code === 10 || code === 13;

    if (code < 32 && !isAllowedControl) {
      controlCharacters++;
    }
  }

  return controlCharacters / sample.length > 0.02;
}
