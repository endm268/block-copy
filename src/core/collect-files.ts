import * as vscode from "vscode";
import { BlockCopyConfig, IncludedFile, SkippedFile, appearsBinary, decodeUtf8, getName, joinRelativePath } from "./file-utils";
import { getFileIgnoreReason, shouldIgnoreFolder } from "./should-ignore";

export interface CollectResult {
  files: IncludedFile[];
  skipped: SkippedFile[];
}

export async function collectFiles(rootUri: vscode.Uri, config: BlockCopyConfig): Promise<CollectResult> {
  const files: IncludedFile[] = [];
  const skipped: SkippedFile[] = [];

  await walkFolder(rootUri, "", config, files, skipped);

  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  skipped.sort((a, b) => a.relativePath.localeCompare(b.relativePath));

  return { files, skipped };
}

async function walkFolder(
  folderUri: vscode.Uri,
  relativeFolder: string,
  config: BlockCopyConfig,
  files: IncludedFile[],
  skipped: SkippedFile[]
): Promise<void> {
  let entries: [string, vscode.FileType][];

  try {
    entries = await vscode.workspace.fs.readDirectory(folderUri);
  } catch {
    if (relativeFolder) {
      skipped.push({ relativePath: relativeFolder, reason: "folder not readable" });
    }
    return;
  }

  entries.sort(([aName, aType], [bName, bType]) => {
    if (aType !== bType) {
      return aType === vscode.FileType.Directory ? -1 : 1;
    }

    return aName.localeCompare(bName);
  });

  for (const [name, type] of entries) {
    const relativePath = joinRelativePath(relativeFolder, name);
    const childUri = vscode.Uri.joinPath(folderUri, name);

    if (type === vscode.FileType.Directory) {
      if (shouldIgnoreFolder(name, config)) {
        skipped.push({ relativePath: `${relativePath}/`, reason: "ignored folder" });
      } else {
        await walkFolder(childUri, relativePath, config, files, skipped);
      }
      continue;
    }

    if (type === vscode.FileType.File) {
      await includeFileIfReadable(childUri, name, relativePath, config, files, skipped);
    }
  }
}

async function includeFileIfReadable(
  uri: vscode.Uri,
  name: string,
  relativePath: string,
  config: BlockCopyConfig,
  files: IncludedFile[],
  skipped: SkippedFile[]
): Promise<void> {
  const ignoreReason = getFileIgnoreReason(name, config);

  if (ignoreReason) {
    skipped.push({ relativePath, reason: ignoreReason });
    return;
  }

  try {
    const stat = await vscode.workspace.fs.stat(uri);
    const maxBytes = config.maxFileSizeKB * 1024;

    if (stat.size > maxBytes) {
      skipped.push({ relativePath, reason: "file too large" });
      return;
    }

    const bytes = await vscode.workspace.fs.readFile(uri);
    const content = decodeUtf8(bytes);

    if (content === undefined || appearsBinary(content)) {
      skipped.push({ relativePath, reason: "binary file" });
      return;
    }

    files.push({ uri, relativePath, content });
  } catch {
    skipped.push({ relativePath, reason: "file not readable" });
  }
}

export function getRootName(rootUri: vscode.Uri): string {
  return getName(rootUri);
}
